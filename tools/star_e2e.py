"""Check accessible flight and the Expert-only sticker collection."""
import os
from playwright.sync_api import expect,sync_playwright

URL=os.environ.get('UNS_URL','http://127.0.0.1:3010/#star')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']


def advance(page):
    page.evaluate("""()=>{
      const g=G.sp;g.got=spNeeded(g)-1;g.next=99;g.x=SP_LX[g.lane];
      g.items=[{k:'s',l:g.lane,x:g.x,y:SP_PY}];
      spStep(g,.014);
      if(!g.boss||g.items.length)throw Error('Expected a clean encounter');
      g.boss.got=g.boss.hp-1;
      g.items=[{k:'l',l:g.lane,x:g.x,y:SP_PY}];
    }""")


with sync_playwright() as p:
    browser=p.chromium.launch(**launch)
    for width in (320,390,1180):
        page=browser.new_page(viewport={'width':width,'height':850},has_touch=width==390,
                              ignore_https_errors=URL.startswith('https:'))
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(URL)
        levels=page.locator('[data-sp-level]')
        expect(levels).to_have_count(4)
        expect(page.locator('.sp-world')).to_have_count(5)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.wait_for_function("document.querySelector('.sp-hero-ship').naturalWidth===240")
        assert page.evaluate("!dtUnlocked() && (spGo(),G.sp.st==='ready')")
        page.locator('.sp-launch .sp-go').click()
        canvas=page.locator('#spc')
        expect(canvas).to_be_visible()
        assert page.evaluate('G.sp.practice&&spNeeded(G.sp)===12')
        canvas.press('ArrowLeft')
        assert page.evaluate('G.sp.lane')==0
        position=canvas.bounding_box()
        coords={'x':position['width']*.9,'y':position['height']*.7}
        if width==390:
            canvas.tap(position=coords)
        else:
            canvas.click(position=coords)
        assert page.evaluate('G.sp.lane')==2
        before=page.evaluate('spSpeed(G.sp)')
        page.locator('#sp-calm').click()
        assert page.evaluate('spSpeed(G.sp)')<before
        page.locator('#sp-pause').click()
        expect(page.locator('.sp-pause-sheet')).to_be_visible()
        page.locator('#sp-resume').click()
        advance(page)
        expect(page.locator('#sp-complete')).to_be_visible()
        expect(page.locator('.rev-modal, .sp-expert-prizes')).to_have_count(0)
        assert page.evaluate('Object.keys(stkLoad()).length')==0
        if width==390:
            page.locator('.game-jour').click()
            expect(page.locator('[data-rarity="space"] .stk-mystery')).to_have_count(5)
            expect(page.locator('[data-rarity="space"] img')).to_have_count(0)
            page.evaluate("D.dt.d=D.dt.ids.slice();go('star')")
            speed_goal=page.evaluate("""SP_LEVELS.map((level,i)=>{
              const g={...spNew(),difficulty:i};
              return [spSpeed(g),spNeeded(g),spNeeded({...g,p:4})];
            })""")
            assert all(s0<s1 for (s0,_,_),(s1,_,_) in zip(speed_goal,speed_goal[1:]))
            assert all(g0<g1 for (_,g0,_),(_,g1,_) in zip(speed_goal,speed_goal[1:]))
            assert all(first<last for _,first,last in speed_goal)
            assert page.evaluate("""()=>{
              const novice=spNew(),expert=spNew();
              expert.difficulty=3;novice.got=expert.got=10;
              spBump(novice,spLevel(novice));spBump(expert,spLevel(expert));
              return novice.got===10&&expert.got===7&&SP_LEVELS.every((item,i)=>!i||item.warning<SP_LEVELS[i-1].warning);
            }""")
            for journey,level in enumerate([0,1,2,3,3,3,3,3,3]):
                before=max(0,min(5,journey-3))
                after=max(0,min(5,journey-2))
                levels.nth(level).click()
                expect(levels.nth(level)).to_have_attribute('aria-pressed','true')
                page.locator('.sp-done .sp-go').click()
                assert page.evaluate('G.sp.difficulty')==level
                for stage in range(5):
                    assert page.evaluate('SP_STICKERS.filter(id=>stkLoad()[id]).length')==before
                    advance(page)
                    expect(page.locator('.sp-world.is-visited')).to_have_count(stage+1)
                    expect(page.locator('.rev-modal')).to_have_count(0)
                    if stage<4:
                        expect(page.locator('.sp-expert-prizes')).to_have_count(0)
                expect(page.locator('#sp-complete')).to_be_visible()
                panel=page.locator('.sp-expert-prizes')
                assert page.evaluate('SP_STICKERS.filter(id=>stkLoad()[id]).length')==after
                if journey<3:
                    expect(panel).to_have_count(0)
                    expect(levels.nth(level+1)).to_have_attribute('aria-pressed','true')
                elif journey<8:
                    expect(panel.locator('img')).to_have_count(1)
                    expect(panel.locator('img')).to_have_attribute('src',f'sticker-art/sp{after}.webp')
                else:
                    expect(panel).to_be_visible()
                    expect(panel.locator('img')).to_have_count(0)
            assert page.evaluate('SP_STICKERS.every(id=>stkLoad()[id]===1)')
            page.locator('.sp-expert-prizes button').click()
            expect(page.locator('[data-rarity="space"] .is-owned')).to_have_count(5)
            page.reload()
            expect(page.locator('[data-rarity="space"] .is-owned')).to_have_count(5)
            page.locator('.game-nav button').last.click()
            expect(levels).to_have_count(4)
        page.locator('#lg').click()
        expect(page.locator('#sp-title')).to_have_text('Uns Among the Stars')
        assert not errors,errors
        print(f'{width}px: flight controls, difficulty selector and no training rewards passed.')
    print('No mid-flight reward popups. Five Expert trips awarded one different sticker each; a sixth awarded no duplicate.')
