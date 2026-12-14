"""Exercise the puzzle UI in Chromium. Set UNS_URL to the puzzle route and PW_CHROME to a local Chromium if needed."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.environ.get('UNS_URL','http://localhost:8765/index.html#puzzle')
with sync_playwright() as p:
    launch={'args':['--no-sandbox']}
    if os.environ.get('PW_CHROME'):
        launch['executable_path']=os.environ['PW_CHROME']
    browser=p.chromium.launch(**launch)
    for width in (320,390,1200):
        page=browser.new_page(viewport={'width':width,'height':860})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        expect(page.locator('#pz-count option')).to_have_count(13)
        assert page.locator('#pz-count option').first.inner_text()=='٢'
        assert page.locator('#pz-count option').last.inner_text()=='٤٩'
        expect(page.locator('.pz-scenes img')).to_have_count(10)
        expect(page.locator('#pz-drawing')).to_have_count(0)
        gallery=page.locator('.pz-scenes img')
        first_group={image.get_attribute('src') for image in gallery.all()}
        for image in gallery.all():
            image.evaluate('img=>img.decode()')
        page.locator('#pz-gallery-page-1').click()
        expect(page.locator('#pz-gallery-page-1')).to_have_attribute('aria-pressed','true')
        expect(gallery).to_have_count(10)
        assert first_group.isdisjoint(image.get_attribute('src') for image in gallery.all())
        for image in gallery.all():
            image.evaluate('img=>img.decode()')
        page.locator('#pz-pic-sky-balloons').click()
        expect(page.locator('#pz-pic-sky-balloons')).to_have_attribute('aria-pressed','true')
        expect(page.locator('.pz-feature image')).to_have_attribute('href','puzzle-art/sky-balloons.webp')
        if width<691:
            assert page.locator('#pz-scenes').evaluate('el=>Math.abs(el.scrollLeft)>0')
        assert page.evaluate('innerWidth===document.documentElement.scrollWidth')
        page.locator('#pz-count').select_option('5')
        page.locator('.pz-primary').click()
        expect(page.locator('.pz-slot')).to_have_count(9)
        expect(page.locator('.pz-celebration')).to_have_count(0)
        expect(page.locator('.pz-pieces button')).to_have_count(6)
        expect(page.locator('.pz-board use').first).to_be_visible()
        assert page.evaluate("document.querySelector('.pz-pieces svg use').getBBox().width > 0")
        first=page.locator('.pz-piece').first
        if width<691:
            assert first.bounding_box()['height']>=82
        id=int(first.get_attribute('data-pz-piece'))
        first.click()
        wrong=page.locator(f'[data-pz-slot="{(id+1)%9}"]')
        wrong.click()
        expect(page.locator('#pz-status')).to_contain_text('جرّب')
        expect(first).to_have_attribute('aria-pressed','true')
        page.locator('.pz-tools button').last.click()
        slot=page.locator(f'[data-pz-slot="{id}"]')
        expect(slot).to_have_attribute('data-guide','')
        slot.press('Enter')
        expect(page.locator(f'[data-pz-slot="{id}"]')).to_be_disabled()
        first=page.locator('.pz-piece').first
        id=int(first.get_attribute('data-pz-piece'))
        first.scroll_into_view_if_needed()
        slot=page.locator(f'[data-pz-slot="{id}"]')
        a,t=first.bounding_box(),slot.bounding_box()
        page.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2)
        page.mouse.down()
        page.mouse.move(t['x']+t['width']/2,t['y']+t['height']/2,steps=9)
        expect(page.locator('.pz-ghost')).to_be_visible()
        expect(slot).to_have_attribute('data-drop','')
        page.mouse.up()
        expect(page.locator(f'[data-pz-slot="{id}"]')).to_be_disabled()
        expect(page.locator('.pz-ghost')).to_have_count(0)
        page.locator('#pz-ghost-toggle').click()
        expect(page.locator('#pz-ghost-toggle')).to_have_attribute('aria-pressed','true')
        while page.locator('.pz-piece').count():
            first=page.locator('.pz-piece').first
            id=int(first.get_attribute('data-pz-piece'))
            first.click()
            page.locator(f'[data-pz-slot="{id}"]').click()
        celebration=page.locator('.pz-celebration')
        expect(celebration.locator('#pz-status')).to_contain_text('اكتملت')
        expect(celebration.locator('.pz-burst')).to_have_count(3)
        expect(celebration.locator('.pz-celebration-star svg')).to_be_visible()
        star=celebration.locator('.pz-celebration-star')
        expect(star).to_have_css('animation-name','pz-cheer-hop')
        expect(star).to_have_css('animation-iteration-count','infinite')
        assert star.evaluate('''element=>{
            const animation=element.getAnimations()[0];
            animation.currentTime=4000;
            return animation.playState==='running';
        }''')
        expect(page.locator('#pzb svg use')).to_have_attribute('href','#pz-picture')
        page.evaluate('R()')
        expect(star).to_have_css('animation-name','pz-cheer-hop')
        page.locator('.pz-primary').click()
        expect(page.locator('.pz-slot')).to_have_count(9)
        expect(celebration).to_have_count(0)
        page.locator('.pz-back').click()
        page.locator('#pz-count').select_option('12')
        page.locator('.pz-primary').click()
        expect(page.locator('.pz-slot')).to_have_count(49)
        before=page.locator('.pz-piece').first.get_attribute('data-pz-piece')
        page.locator('[data-pz-page="1"]').click()
        assert before!=page.locator('.pz-piece').first.get_attribute('data-pz-piece')
        assert page.evaluate('innerWidth===document.documentElement.scrollWidth')
        assert not errors,errors
        print(width,'images, piece clipping, touch-style selection, keyboard fit, pointer drag, completion, restart, and 49-piece tray passed')
    mobile=browser.new_page(viewport={'width':390,'height':770},has_touch=True,is_mobile=True,device_scale_factor=1)
    mobile.goto(url)
    mobile.locator('.pz-primary').tap()
    piece=mobile.locator('.pz-piece').first
    id=int(piece.get_attribute('data-pz-piece'))
    piece.tap()
    mobile.locator(f'[data-pz-slot="{id}"]').tap()
    expect(mobile.locator(f'[data-pz-slot="{id}"]')).to_be_disabled()
    piece=mobile.locator('.pz-piece').first
    id=int(piece.get_attribute('data-pz-piece'))
    slot=mobile.locator(f'[data-pz-slot="{id}"]')
    start=piece.bounding_box()
    target=slot.bounding_box()
    x,y=start['x']+start['width']/2,start['y']+start['height']/2
    tx,ty=target['x']+target['width']/2,target['y']+target['height']/2
    cdp=mobile.context.new_cdp_session(mobile)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for step in range(1,9):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(tx-x)*step/8,'y':y+(ty-y)*step/8}]})
    expect(mobile.locator('.pz-ghost')).to_be_visible()
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    expect(slot).to_be_disabled()
    print('Phone touch placement and drag-and-drop passed')
    drawing=browser.new_page()
    drawing.goto(url.split('#')[0]+'#draw')
    drawing.evaluate('saveArt()')
    drawing.evaluate("go('puzzle')")
    expect(drawing.locator('#pz-drawing option')).to_have_count(2)
    drawing.locator('#pz-drawing').select_option(index=1)
    assert drawing.locator('.pz-feature image').get_attribute('href').startswith('data:image/png')
    print('Personal drawings remain selectable after replacing the preset gallery')

    quiet=browser.new_page(reduced_motion='reduce')
    quiet.goto(url)
    quiet.locator('#pz-count').select_option('0')
    quiet.locator('.pz-primary').click()
    while quiet.locator('.pz-piece').count():
        piece=quiet.locator('.pz-piece').first
        id=int(piece.get_attribute('data-pz-piece'))
        piece.click()
        quiet.locator(f'[data-pz-slot="{id}"]').click()
    expect(quiet.locator('.pz-celebration-star svg')).to_be_visible()
    expect(quiet.locator('.pz-celebration-star')).to_have_css('animation-name','none')
    expect(quiet.locator('.pz-burst').first).to_have_css('animation-name','none')
    print('Reduced-motion completion keeps the celebration visible without animation')
