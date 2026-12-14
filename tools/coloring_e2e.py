"""Exercise the illustrated coloring album in Chromium."""
import os
from statistics import median
from playwright.sync_api import sync_playwright, expect

url=os.environ.get('UNS_URL','http://localhost:3005/#album')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']


def ready(page):
    canvas=page.locator('#paint-canvas')
    expect(canvas).to_have_attribute('aria-busy','false')
    assert canvas.evaluate('canvas=>canvas.paint.regionCount>=4')
    return canvas


def primary_region(canvas):
    return canvas.evaluate("""canvas=>{
      const {centers,labels}=canvas.paint,counts=Array(centers.length).fill(0);
      for (const id of labels) if(id) counts[id]++;
      const id=counts.indexOf(Math.max(...counts));
      return centers[id];
    }""")


def pixel(canvas, point):
    return canvas.evaluate("(canvas,[x,y])=>Array.from(canvas.getContext('2d').getImageData(x,y,1,1).data)",point)


with sync_playwright() as p:
    browser=p.chromium.launch(**launch)
    for width in (320,390,1200):
        page=browser.new_page(viewport={'width':width,'height':850},has_touch=width==390)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(url)
        expect(page.locator('.paint-cover')).to_have_count(9)
        expect(page.locator('.paint-cover').first).to_have_attribute('data-paint-cover','sailboat')
        expect(page.locator('[data-paint-filter="0"]')).to_have_attribute('aria-pressed','true')
        page.locator('[data-paint-filter="1"]').click()
        expect(page.locator('.paint-cover')).to_have_count(8)
        expect(page.locator('[data-paint-filter="1"]')).to_be_focused()
        expect(page.locator('[data-paint-filter="1"]')).to_have_attribute('aria-pressed','true')
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.locator('[data-paint-cover="race-car"]').click()
        canvas=ready(page)
        expect(page.locator('#paint-finish')).to_be_disabled()
        original=primary_region(canvas)
        prior=pixel(canvas,original)
        page.locator('[data-paint-color="6"]').click()
        area=canvas.bounding_box()
        position={'x':original[0]*area['width']/400,'y':original[1]*area['height']/400}
        if width==390:
            canvas.tap(position=position)
        else:
            canvas.click(position=position)
        filled=pixel(canvas,original)
        assert filled != prior and filled[2]>filled[0],(prior,filled)
        expect(page.locator('#paint-save')).to_be_enabled()
        swatches=page.locator('[data-paint-color]')
        available=set()
        for tone in page.locator('[data-paint-tone]').all():
            tone.click()
            expect(tone).to_have_attribute('aria-pressed','true')
            expect(swatches).to_have_count(12)
            available.update(swatches.evaluate_all('buttons=>buttons.map(b=>b.dataset.paintColor)'))
        assert len(available)==48
        assert pixel(canvas,original)==filled
        page.locator('.paint-custom input').fill('#282c43')
        if width==390:
            canvas.tap(position=position)
        else:
            canvas.click(position=position)
        assert max(pixel(canvas,original)[:3])<=67
        page.locator('#paint-undo').click()
        assert pixel(canvas,original)==filled
        page.locator('#paint-undo').click()
        assert pixel(canvas,original)==prior
        expect(page.locator('#paint-save')).to_be_disabled()
        canvas.press('Home')
        expect(page.locator('.paint-cursor')).to_be_visible()
        canvas.press('Enter')
        expect(page.locator('#paint-save')).to_be_enabled()
        page.locator('.paint-header .paint-secondary').click()
        expect(page.locator('[data-paint-filter="1"]')).to_have_attribute('aria-pressed','true')
        expect(page.locator('[data-paint-cover="race-car"]')).to_be_focused()
        page.locator('[data-paint-cover="race-car"]').click()
        ready(page)
        expect(page.locator('#paint-save')).to_be_enabled()
        page.locator('#paint-finish').click()
        expect(page.locator('#paint-complete')).to_be_visible()
        expect(page.locator('#paint-save')).to_be_hidden()
        expect(page.locator('.paint-party .pz-celebration-star svg')).to_be_visible()
        expect(page.locator('.paint-party .pz-celebration-star')).to_have_css('animation-name','pz-cheer-hop')
        expect(page.locator('.paint-party .pz-burst')).to_have_count(3)
        page.locator('#paint-celebration-save').click()
        assert page.evaluate('ST.view==="jour" && D.art.length===1')
        page.evaluate("go('puzzle')")
        page.locator('#pz-drawing').select_option(index=1)
        expect(page.locator('.pz-feature image')).to_have_attribute('href',page.evaluate('D.art[0]'))
        page.locator('.pz-primary').click()
        expect(page.locator('.pz-piece').first).to_be_visible()
        assert not errors,errors
        print(width,'palette, region fill, undo, keyboard, manual celebration, and saving to my drawings passed')

    page=browser.new_page(viewport={'width':390,'height':850})
    page.goto(url)
    tested=set()
    region_medians=[]
    for level,count in enumerate((9,8,8)):
        page.locator(f'[data-paint-filter="{level}"]').click()
        expect(page.locator('.paint-cover')).to_have_count(count)
        ids=page.locator('.paint-cover').evaluate_all('buttons=>buttons.map(b=>b.dataset.paintCover)')
        sizes=[]
        for id in ids:
            assert id not in tested,id
            tested.add(id)
            page.locator(f'[data-paint-cover="{id}"]').click()
            canvas=ready(page)
            sizes.append(canvas.evaluate('canvas=>canvas.paint.regionCount'))
            part=primary_region(canvas)
            original=pixel(canvas,part)
            canvas.evaluate("""(canvas,[x,y])=>paintRegion(canvas,canvas.paint.labels[y*400+x])""",part)
            assert pixel(canvas,part)!=original,id
            page.locator('.paint-header .paint-secondary').click()
        region_medians.append(median(sizes))
    assert len(tested)==25
    assert region_medians[0]<region_medians[1]<region_medians[2],region_medians
    print('Three age tiers have progressively more colorable regions:',region_medians)
    page.locator('[data-paint-filter="1"]').click()
    page.locator('[data-paint-cover="race-car"]').click()
    canvas=ready(page)
    page.emulate_media(reduced_motion='reduce')
    canvas.evaluate('canvas=>canvas.paint.centers.forEach((point,id)=>{if(point)paintRegion(canvas,id)})')
    expect(page.locator('#paint-complete')).to_be_visible()
    expect(page.locator('.paint-party .pz-celebration-star')).to_have_css('animation-name','none')
    page.locator('#paint-undo').click()
    expect(page.locator('#paint-complete')).to_have_count(0)
    expect(page.locator('#paint-finish')).to_be_enabled()
    print('Filling every region automatically celebrates, and undo returns to editing.')
    page.evaluate("go('match')")
    expect(page.locator('.bb-ask .mm-hear')).to_have_count(0)
    expect(page.locator('.bb-spot-focus')).to_be_visible()
    print('All 25 images paint successfully; the matching guide remains available without Listen.')

    page=browser.new_page(viewport={'width':390,'height':850},has_touch=True)
    page.goto(url)
    page.locator('[data-paint-cover="sailboat"]').tap()
    canvas=ready(page)
    mode=page.locator('#paint-number-mode')
    mode.tap()
    canvas=ready(page)
    expect(mode).to_have_attribute('aria-pressed','true')
    expect(page.locator('[data-paint-number]')).to_have_count(6)
    overlay=page.locator('#paint-guide')
    expect(overlay).to_be_visible()
    expect(overlay).to_have_css('background-color','rgba(0, 0, 0, 0)')
    assert overlay.bounding_box()==canvas.bounding_box()
    region,point,number=canvas.evaluate("""canvas=>{
      const point=canvas.paint.centers[2];
      return [2,point,canvas.paint.numbers[2]];
    }""")
    area=canvas.bounding_box()
    position={'x':point[0]*area['width']/400,'y':point[1]*area['height']/400}
    original=pixel(canvas,point)
    assert number!=1
    canvas.tap(position=position)
    expect(page.locator('#paint-message')).not_to_be_empty()
    assert pixel(canvas,point)==original
    page.locator(f'[data-paint-number="{number}"]').tap()
    canvas.tap(position=position)
    expect(page.locator('#paint-autosave')).not_to_be_empty()
    colored=pixel(canvas,point)
    assert colored!=original
    page.locator('.paint-header .paint-secondary').tap()
    expect(page.locator('[data-paint-cover="sailboat"] small')).to_be_visible()
    expect(page.locator('.paint-resume')).to_be_visible()
    page.reload()
    page.locator('.paint-resume').tap()
    canvas=ready(page)
    expect(mode).to_have_attribute('aria-pressed','true')
    expect(page.locator(f'[data-paint-number="{number}"]')).to_have_attribute('aria-pressed','true')
    assert pixel(canvas,point)==colored
    assert canvas.evaluate('(canvas,id)=>canvas.paint.numbers[id]',region)==number
    assert page.evaluate("""()=>{
      const layer=document.querySelector('#paint-guide').getContext('2d');
      const drawing=paintDrawing('sailboat');
      return drawing.fills.size===1&&layer.getImageData(0,0,400,400).data.some((value,i)=>i%4===3&&value>0);
    }""")
    mode.tap()
    canvas=ready(page)
    expect(mode).to_have_attribute('aria-pressed','false')
    expect(page.locator('#paint-guide')).to_have_count(0)
    expect(page.locator('[data-paint-color]')).to_have_count(12)
    assert pixel(canvas,point)==colored
    page.locator('#paint-undo').tap()
    assert pixel(canvas,point)==original
    page.goto(url)
    expect(page.locator('.paint-resume')).to_have_count(0)
    page.locator('[data-paint-cover="sailboat"]').tap()
    assert pixel(ready(page),point)==original
    print('Numbered colors, matching guidance, reload recovery, mode switching, and persisted undo passed.')
