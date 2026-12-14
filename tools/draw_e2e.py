"""Exercise drawing tools, palette groups, history and journey export."""
import os
from playwright.sync_api import expect,sync_playwright

URL=os.environ.get('UNS_URL','http://127.0.0.1:3010/#draw')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']

with sync_playwright() as p:
    browser=p.chromium.launch(**launch)
    for width in (320,390,1180):
        page=browser.new_page(viewport={'width':width,'height':880},has_touch=width==390,
                              ignore_https_errors=URL.startswith('https:'))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL)
        canvas=page.locator('#cv')
        expect(page.locator('[data-ds-tool] img')).to_have_count(7)
        assert all(not text.strip() for text in page.locator('[data-ds-tool]').all_text_contents())
        page.wait_for_function("[...document.querySelectorAll('[data-ds-tool] img')].every(img=>img.naturalWidth===96)")
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.wait_for_function("document.querySelector('.ds-hero img').naturalWidth>0")
        schemes=page.evaluate("""()=>Object.keys(DRAW_TOOLS).filter(tool=>tool!=='eraser')
            .map(tool => new Set(DRAW_TONES.flatMap((_,tone)=>DRAW_HUES.map((_,i)=>drawColor(tool,tone,i)))).size)""")
        assert schemes==[72]*6,schemes
        def paint_point(x_percent,y_percent):
            bounds=canvas.bounding_box()
            target={'x':bounds['width']*x_percent,'y':bounds['height']*y_percent}
            if width==390: canvas.tap(position=target)
            else: canvas.click(position=target)
        def pixel(x,y):
            return canvas.evaluate('(cv,[x,y])=>[...cv.getContext("2d").getImageData(x,y,1,1).data]',[x,y])
        wheel=page.locator('#ds-wheel')
        expect(wheel).to_have_attribute('role','slider')
        pos=wheel.bounding_box()
        wheel.tap(position={'x':pos['width']*.88,'y':pos['height']*.5}) if width==390 else wheel.click(position={'x':pos['width']*.88,'y':pos['height']*.5})
        expect(wheel).to_have_attribute('aria-valuenow','4')
        wheel.scroll_into_view_if_needed()
        pos=wheel.bounding_box()
        x,y,r=pos['x']+pos['width']/2,pos['y']+pos['height']/2,pos['width']*.39
        if width==390:
            cdp=page.context.new_cdp_session(page)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y-r}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+r*.7,'y':y-r*.7}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+r,'y':y}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            page.mouse.move(x,y-r)
            page.mouse.down()
            page.mouse.move(x+r*.7,y-r*.7)
            page.mouse.move(x+r,y)
            page.mouse.up()
        assert abs(page.evaluate('drawChoice(drawState().tool).rotation'))>55
        for index,tool in enumerate(('pencil','marker','water','crayon','neon','stamp')):
            page.locator(f'[data-ds-tool="{tool}"]').click()
            expect(page.locator('[data-ds-tone]')).to_have_count(6)
            assert all(not text.strip() for text in page.locator('[data-ds-tone]').all_text_contents())
            page.locator('[data-ds-tone="3"]').click()
            wheel.press('Home')
            for step in range(index):
                wheel.press('ArrowRight')
            expect(wheel).to_have_attribute('aria-valuenow',str(index+1))
            page.locator('.ds-size input').fill('40')
            paint_point(.20+index*.12,.50)
        assert page.evaluate('G.studio.position')==6
        color=pixel(249,260)
        assert color[:3]!=[255,255,255],color
        page.locator('[data-ds-tool="eraser"]').click()
        expect(wheel).to_have_count(0)
        paint_point(.32,.50)
        assert pixel(249,260)==[255,255,255,255]
        page.locator('#ds-undo').click()
        assert pixel(249,260)==color
        page.locator('#ds-redo').click()
        assert pixel(249,260)==[255,255,255,255]
        page.locator('#ds-undo').click()
        page.locator('#ds-clear').click()
        expect(page.locator('#ds-save')).to_be_disabled()
        page.locator('#ds-undo').click()
        assert pixel(249,260)==color
        page.evaluate("go('happy');go('draw')")
        assert pixel(249,260)==color
        page.locator('[data-ds-tool="marker"]').click()
        page.locator('.ds-custom input').fill('#22aa79')
        canvas.press('Enter')
        canvas.press('ArrowRight')
        canvas.press('Enter')
        expect(page.locator('#ds-save')).to_be_enabled()
        page.locator('#ds-save').click()
        expect(page.locator('.stk-album')).to_be_visible()
        assert page.evaluate("D.art.length===1 && D.art[0].startsWith('data:image/png')")
        assert not errors,errors
        print(f'{width}px: illustrated tools, a rotating color wheel, six brush effects, eraser, keyboard, undo/redo and PNG saved to My Journey.')
