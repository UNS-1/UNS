"""Exercise the public practice flight, controls and five-stop Star Rocket trip."""
import os
from playwright.sync_api import expect, sync_playwright

url=os.environ.get('UNS_URL','http://127.0.0.1:3010/#star')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']

with sync_playwright() as p:
    browser=p.chromium.launch(**launch)
    for width in (320,390,1180):
        page=browser.new_page(viewport={'width':width,'height':850},has_touch=width==390,
                              ignore_https_errors=url.startswith('https:'))
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.locator('.sp-world')).to_have_count(5)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.wait_for_function("document.querySelector('.sp-hero-ship').naturalWidth===240")
        assert page.evaluate("!dtUnlocked() && (spGo(),G.sp.st==='ready')")
        page.locator('.sp-hero .sp-go').click()
        canvas=page.locator('#spc')
        expect(canvas).to_be_visible()
        assert page.evaluate("G.sp.practice && spNeeded(G.sp)===12")
        expect(page.locator('.sp-b')).to_have_count(2)
        position=canvas.bounding_box()
        coords={'x':position['width']*.1,'y':position['height']*.7}
        if width==390:
            canvas.tap(position=coords)
        else:
            canvas.click(position=coords)
        assert page.evaluate('G.sp.lane')==0
        canvas.press('ArrowRight')
        assert page.evaluate('G.sp.lane')==1
        page.locator('.sp-b').last.click()
        assert page.evaluate('G.sp.lane')==2
        page.locator('#sp-calm').click()
        expect(page.locator('#sp-calm')).to_have_attribute('aria-pressed','true')
        assert page.evaluate('spSpeed(G.sp)<230')
        page.locator('#sp-pause').click()
        expect(page.locator('.sp-pause-sheet')).to_be_visible()
        assert page.evaluate('G.sp.pause')
        page.locator('#sp-resume').click()
        expect(page.locator('.sp-pause-sheet')).to_be_hidden()
        page.evaluate("""()=>{
          const g=G.sp;g.got=spNeeded(g)-1;g.next=99;g.x=SP_LX[g.lane];
          g.items=[{k:'s',l:g.lane,x:g.x,y:SP_PY},{k:'s',l:g.lane,x:g.x,y:100}];
          spStep(g,.016);
          if(!g.boss||g.items.length)throw Error('Encounter must start with a clean board');
          g.boss.got=g.boss.hp-1;
          g.items=[{k:'l',l:g.lane,x:g.x,y:SP_PY}];
        }""")
        expect(page.locator('#sp-complete')).to_be_visible()
        assert page.evaluate('!revq().length && !Object.keys(stkLoad()).length')
        if width==390:
            page.evaluate("D.dt.d=D.dt.ids.slice();R()")
            page.locator('.sp-done .sp-go').click()
            assert page.evaluate('!G.sp.practice')
            for index in range(5):
                page.evaluate("""i=>{
                  const g=G.sp;
                  if(g.p!==i)throw Error('Unexpected destination');
                  g.got=SP_NEED-1;g.next=99;g.x=SP_LX[g.lane];
                  g.items=[{k:'s',l:g.lane,x:g.x,y:SP_PY}];
                  spStep(g,.016);
                  g.boss.got=g.boss.hp-1;
                  g.items=[{k:'l',l:g.lane,x:g.x,y:SP_PY}];
                }""",index)
                if index<4:
                    expect(page.locator('.sp-world.is-visited')).to_have_count(index+1)
            expect(page.locator('#sp-complete')).to_be_visible()
            expect(page.locator('.sp-world.is-visited')).to_have_count(5)
            expect(page.locator('.rev-modal')).to_be_visible()
            assert page.evaluate('G.sp.stk===1 && Object.keys(stkLoad()).length===1')
            page.locator('.rev-modal button').click()
            expect(page.locator('.rev-modal')).to_have_count(0)
        page.locator('#lg').click()
        expect(page.locator('#sp-title')).to_have_text('Uns Among the Stars')
        assert not errors,errors
        print(f'{width}px: public practice, direct lane selection, arrow controls, pause, gentle flight and celebration passed.')
    print('Unlocked trip visits all five illustrated destinations and awards its sticker once.')
