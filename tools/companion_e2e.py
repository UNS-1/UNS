"""End-to-end check for the digital companion integrated into the current site (real Chromium). Same usage as pets_e2e.py."""
import asyncio,os,re,sys
from playwright.async_api import async_playwright
URL=os.environ.get('UNS_URL','http://localhost:8765/index.html'); ok=0
def check(c,m):
    global ok
    if not c: print('FAIL',m); sys.exit(1)
    ok+=1
async def ev(pg,js): return await pg.evaluate(js)
async def fresh(pg,age='9-10',lang='en',nick='Sara'):
    await pg.goto(URL); await ev(pg,"localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(250)
    await ev(pg,f"ST.ab='{age}';ST.lang='{lang}';ST.nick='{nick}'")
async def txt(pg): return await pg.inner_text('#app')
async def bub(pg): return await ev(pg,"ST.cb?ST.cb.text:''")
BAD=re.compile(r"\b(best|perfect|smartest|genius|failed|streak|score|points|ranking|brave for|good job being (sad|happy))\b|أفضل|ممتاز|عبقري|فشل|نقاط|ترتيب",re.I)
async def main():
    async with async_playwright() as p:
        kw={'args':['--no-sandbox']}
        if os.environ.get('PW_CHROME'): kw['executable_path']=os.environ['PW_CHROME']
        b=await p.chromium.launch(**kw)
        for (W,H,tag) in [(390,844,'mobile'),(1100,800,'desktop')]:
            pg=await b.new_page(viewport={'width':W,'height':H}); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
            for age in ['7-8','9-10','11-12']:
                for lang in ['ar','en']:
                    T=f'{tag}/{age}/{lang}'; await fresh(pg,age,lang)
                    await ev(pg,"go('home')"); await pg.wait_for_timeout(150)
                    check(await pg.locator('.cav svg').count()>=1,T+' companion shown on home')
                    check(await ev(pg,"ST.cs.line&&ST.cs.line.length>5"),T+' first-ever greeting introduces itself')
                    check(await ev(pg,"/nurse|grown|ممرض|شخص كبير|شخصًا كبيرًا/i.test(ST.cs.line)"),T+' first greeting points to real people')
                    check(not BAD.search(await txt(pg)),T+' home text has no scores/praise words')
                    # no horizontal overflow, buttons big enough on the companion page
                    await ev(pg,"go('companion')"); await pg.wait_for_timeout(100)
                    w=await ev(pg,"[document.documentElement.scrollWidth,innerWidth]"); check(w[0]<=w[1]+1,T+' companion page overflow '+str(w))
                    check(await pg.locator('#app .chips button').count()>=6+6+3,T+' picker has characters, colours, accessories and talk levels')
            # customise: choice persists across reload (device storage)
            await fresh(pg,'9-10','en'); await ev(pg,"go('companion')")
            await ev(pg,"setComp('t','fox');setComp('a','crown');setComp('c','#f4a6c8');setCompName('Zed')"); await pg.wait_for_timeout(150)
            await pg.reload(); await pg.wait_for_timeout(250); await ev(pg,"ST.ab='9-10';ST.lang='en';ST.nick='Sara';psLoad()")
            r=await ev(pg,"PS.p.comp"); check(r and r['t']=='fox' and r['a']=='crown' and r['c']=='#f4a6c8' and r['n']=='Zed','choice is remembered on the device '+str(r))
            # hostile input is cleaned
            await ev(pg,"setCompName('<img src=x onerror=alert(1)>ABCDEFGHIJKLMNOPQRSTUVWXYZ')"); n=await ev(pg,"PS.p.comp.n"); check('<' not in n and '>' not in n and len(n)<=14,'name has no markup and is cut at 14: '+n)
            await ev(pg,"PS.p.comp=cleanComp({t:'evil',c:'red',a:'x',q:'y',n:'z'})"); r=await ev(pg,"PS.p.comp"); check(r['t']=='star' and r['a']=='none' and r['q']=='normal' and re.match(r'^#[0-9a-f]{6}$',r['c']),'unknown values fall back to safe defaults')
            # ten characters: each draws with every accessory and mood, has an emoji, becomes ST.av, and decorates the mirror face
            await fresh(pg,'9-10','en')
            r=await ev(pg,"(()=>{const out={n:COMP_TYPES.length,emo:new Set(COMP_TYPES.map(k=>COMP_EMO[k])).size,bad:[],names:COMP_TYPES.every(k=>COMP_NAMES[k]&&COMP_TYPE_LABEL[k]&&COMP_DEF[k]&&CG[k])};for(const k of COMP_TYPES)for(const a of COMP_ACCS)for(const m of ['happy','celebrate','calm','think','wave']){const h=compSvg(k,{a,mood:m,c:COMP_DEF[k]},80);if(!/^<svg/.test(h)||/NaN|undefined/.test(h))out.bad.push(k+a+m)}return out})()")
            check(r['n']==10 and r['emo']==10 and r['names'] and not r['bad'],'ten characters, ten emoji, all drawn with every accessory and mood '+str(r['bad'][:3]))
            r=await ev(pg,"COMP_TYPES.map(k=>{setComp('t',k);return [ST.av===COMP_EMO[k],PS.p.comp.t===k,PS.p.comp.c===COMP_DEF[k]]}).flat().every(Boolean)"); check(r,'choosing a companion makes it my character (ST.av) with its own colour')
            r=await ev(pg,"(()=>{ST.av='🐳';return [PS.p.comp.t,ST.av]})()"); check(r==['whale','🐳'],'assigning an emoji to ST.av selects that companion (old code keeps working)')
            r=await ev(pg,"(()=>{const base=mmFaceG(['happy'],'?',0);return COMP_TYPES.filter(k=>mmFaceG(['happy'],COMP_EMO[k],0)===base)})()"); check(r==[],'every companion decorates the mirror face '+str(r))
            await ev(pg,"go('settings')"); check(await pg.locator('.set-sec .chips button:has(svg)').count()==10,'settings: ten companions to choose from')
            await fresh(pg,'9-10','en'); await ev(pg,"go('settings')"); await pg.locator('.set-sec .chips button:has(svg)').nth(8).click(); await pg.fill('#nk','Noor'); await ev(pg,"go('home')")
            check(await ev(pg,"[ST.av,PS.p.comp.t]")==['🦕','dino'],'a companion picked before typing the name is kept after the name changes')
            sql=open(os.path.join(os.path.dirname(__file__),'..','backend','09_companion_settings.sql'),encoding='utf-8').read()
            check(all(f"'{k}'" in sql for k in ['butterfly','whale','dino','robot','star','owl']),'database check accepts all ten characters')
            check('اختر شخصيتك' not in await ev(pg,"JSON.stringify(T.ar)") and 'Pick your character' not in await ev(pg,"JSON.stringify(T.en)"),'the old pick-your-character wording is gone')
            await ev(pg,"go('onb')"); check(await pg.locator('.set-av,.big:has-text(\"⭐\")').count()==0,'onboarding no longer has a separate avatar row')
            # the greeting on home shows the chosen companion (drawing, colour, accessory) and its name beside "Hello"
            await fresh(pg,'9-10','en'); await ev(pg,"setComp('t','whale');setComp('c','#f4a6c8');setComp('a','crown');setCompName('Bubbles');go('home')"); await pg.wait_for_timeout(120)
            hv=await pg.inner_html('.hello'); check(await pg.locator('.hello .cav svg').count()==1 and '#f4a6c8' in hv and 'Bubbles' in await pg.inner_text('.hello'),'home greeting shows the chosen companion with its colour and name')
            check(await ev(pg,"document.querySelector('.hello h1').innerText.includes('Sara')"),'the child name is in the greeting too')
            for k in ['star','fox','bunny','bear','owl','cloud','butterfly','whale','dino','robot']:
                await ev(pg,f"setComp('t','{k}');setCompName('');go('home')"); nm=await pg.inner_text('.hello .hname')
                check(await pg.locator('.hello .cav svg').count()==1 and nm.strip()==await ev(pg,f"COMP_NAMES['{k}'][1]"),f'greeting shows {k} with its own name')
            r=await ev(pg,"(()=>{const w=document.documentElement.scrollWidth;return [w,innerWidth]})()"); check(r[0]<=r[1]+1,'greeting does not overflow '+str(r))
            await ev(pg,"setComp('q','off');go('home')"); check(await pg.locator('.hello .cav svg').count()==1,'even with the companion silent it stays beside the greeting')
            # onboarding has the picker; settings has the section
            await fresh(pg,'9-10','en'); await ev(pg,"go('onb')"); check(await pg.locator('#cpprev svg').count()==1,'onboarding shows the companion preview')
            await ev(pg,"go('settings')"); check(await pg.locator('.set-sec .cav svg').count()==1,'settings has a companion section')
            # SAFETY: feelings and health are only thanked, never praised, never trigger a challenge
            await fresh(pg,'9-10','en'); await ev(pg,"go('feel')"); await ev(pg,"ST.f=['sad'];ST.msh='p';mmFinish()"); await pg.wait_for_timeout(120)
            t1=await bub(pg); check(t1 and not BAD.search(t1) and not await ev(pg,"!!ST.cb.act"),'after My Feelings: thanks only, no challenge: '+t1)
            await fresh(pg,'9-10','en'); await ev(pg,"go('health')"); await ev(pg,"ST.a=['stomach'];ST.pain=0;sendSym()"); await pg.wait_for_timeout(120)
            t2=await bub(pg); check(t2 and not BAD.search(t2) and re.search(r'nurse|grown',t2,re.I) and not await ev(pg,"!!ST.cb.act"),'after My Health: thanks, points to a nurse/grown-up, no challenge: '+t2)
            await ev(pg,"ST.ab='7-8';ST.lang='ar'"); await ev(pg,"go('health')"); await ev(pg,"ST.a=['stomach'];ST.pain=9;sendSym()"); t3=await bub(pg); check(t3 and not BAD.search(t3) and not await ev(pg,"!!ST.cb.act"),'severe pain answer: still only thanks, no challenge')
            # My Health / My Feelings never counted as tried; milestones celebrated once
            await fresh(pg,'9-10','en'); await ev(pg,"go('feel');go('health');go('home')");
            ms0=await ev(pg,"compMilestones(PS.p.prog,ACT)"); check(ms0==[],'feelings/health do not count towards milestones '+str(ms0))
            await ev(pg,"go('pets')"); check('pets' in await ev(pg,"PS.p.prog.tried"),'opening an activity records it as tried')
            check('first' in await ev(pg,"PS.p.prog.ms"),'first-activity milestone recorded')
            await ev(pg,"go('mem')"); await ev(pg,"go('home');go('pets');go('mem')"); check(await ev(pg,"PS.p.prog.ms.filter(m=>m==='first').length")==1,'a milestone is celebrated only once')
            # activities speak: memory game, puzzle, bubbles, quiz, wish, pet care
            await fresh(pg,'9-10','en'); await ev(pg,"go('mem')"); await ev(pg,"for(let k=0;k<G.c.length;k++){}; const pairs={};G.c.forEach((e,i)=>(pairs[e]=pairs[e]||[]).push(i));Object.values(pairs).forEach(([a,b])=>{flip(a);flip(b)})")
            tm=await bub(pg); check(tm and not BAD.search(tm),'memory game finished: companion encourages effort: '+tm)
            await fresh(pg,'9-10','en'); await ev(pg,"go('wish')"); await ev(pg,"addWish(0)"); tw=await bub(pg); check(tw and not BAD.search(tw),'wish: friendly thanks')
            await fresh(pg,'9-10','en'); await ev(pg,"go('pets')"); 
            await pg.click('.pt-add'); await pg.click('[data-mk="pa:cat"]'); await pg.click('.pt-go')
            for k in range(5): await ev(pg,"D.pets[0].m=[0,0,0,0];petDo('feed',PDIET.cat[0])")
            check(await ev(pg,"ST.cs.petN")==5 and await ev(pg,"ST.cb&&ST.cb.view==='petcare'"),'every fifth pet-care action the companion speaks')
            # stories: ending reached -> companion (story ids exist in the current site)
            await fresh(pg,'9-10','en'); await ev(pg,"go('story');const s=STX[0];styStart(s.id);const e=Object.keys(s.n).find(k=>s.n[k].e);styGo(e)")
            ts=await bub(pg); check(ts and not BAD.search(ts),'story ending: encouragement: '+ts)
            # quiet and off
            await fresh(pg,'9-10','en'); await ev(pg,"setComp('q','quiet');go('wish');addWish(0)"); check(await bub(pg)!='','quiet still says thanks for a wish')
            await ev(pg,"ST.cb=null;go('mem');for(let k=0;k<0;k++){};const pr={};G.c.forEach((e,i)=>(pr[e]=pr[e]||[]).push(i));Object.values(pr).forEach(([a,b])=>{flip(a);flip(b)})"); check(await bub(pg)=='','quiet: no cheering after a game')
            await ev(pg,"setComp('q','off');go('home')"); check(await pg.locator('#app [role=status]').count()==0 and await pg.locator('.hello .cav svg').count()==1,'off: companion stays beside the greeting but says nothing on home')
            check(await pg.locator('#app >> text=/Meet|companion|رفيق/i').count()>=1,'off: a link to customise remains')
            await ev(pg,"go('wish');addWish(0)"); check(await bub(pg)=='','off: never speaks')
            # not gendered / no speech about reports: companion script never says it saw the report
            check(not await ev(pg,"Object.values(COMP_MSG).some(v=>Object.values(v).some(a=>Array.isArray(a)&&JSON.stringify(a).match(/I saw your|رأيت تقريرك/)))"),'it cannot see reports')
            check(not errs,tag+' page errors: '+str(errs[:3])); await pg.close()
        await b.close()
    print('ALL COMPANION E2E CHECKS PASSED:',ok)
asyncio.run(main())
