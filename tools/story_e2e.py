"""End-to-end check for the interactive stories (real Chromium). Same usage as mirror_e2e.py."""
import asyncio,os,re,sys
from playwright.async_api import async_playwright
URL=os.environ.get('UNS_URL','http://localhost:8765/index.html'); ok=0
def check(c,m):
    global ok
    if not c: print('FAIL',m); sys.exit(1)
    ok+=1
async def ev(pg,js): return await pg.evaluate(js)
async def fresh(pg,age,lang):
    if not await ev(pg, "typeof ST !== 'undefined'"):
        await pg.goto(URL)
    await ev(pg,f"ST.ab='{age}';ST.lang='{lang}';go('story')")
async def main():
    async with async_playwright() as p:
        kw={'args':['--no-sandbox']}
        if os.environ.get('PW_CHROME'): kw['executable_path']=os.environ['PW_CHROME']
        b=await p.chromium.launch(**kw)
        options={'ignore_https_errors':URL.startswith('https:')}
        for (W,H,tag) in [(390,844,'mobile'),(1100,800,'desktop')]:
            pg=await b.new_page(**options,viewport={'width':W,'height':H},reduced_motion='reduce'); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            # structure: every target exists, every story has 3+ endings, all endings reachable, no dead ends
            await fresh(pg,'9-10','en')
            res=await ev(pg,"""STX.map(s=>{const ids=Object.keys(s.n),bad=[],seen=new Set(['s']),q=['s'];
              for(const k of ids){const n=s.n[k];if(!n.a||!n.a[0]||!n.a[1])bad.push(k+':text');if(!n.e&&!(n.ch&&n.ch.length>=2))bad.push(k+':choices');(n.ch||[]).forEach(c=>{if(!s.n[c[2]])bad.push(k+'->'+c[2]);if(!c[0]||!c[1]||!c[3])bad.push(k+':choice text')})}
              while(q.length){const k=q.pop();(s.n[k].ch||[]).forEach(c=>{if(s.n[c[2]]&&!seen.has(c[2])){seen.add(c[2]);q.push(c[2])}})}
              for(const k of ids){const n=s.n[k];if(n.m&&!(n.m.n>=1&&n.m.t[0]&&n.m.t[1]))bad.push(k+':mini');if(n.th&&!(n.th[0]&&n.th[1]))bad.push(k+':thought')}
              const ends=ids.filter(k=>s.n[k].e);for(const k of ends){const lesson=s.n[k].e.lesson;if(!lesson||!lesson[0]||!lesson[1])bad.push(k+':lesson')}
              return{id:s.id,bad,ends:ends.length,unreach:ends.filter(k=>!seen.has(k)).length,ages:s.ages.join()}})""")
            check(len(res)==9,'9 stories')
            for r in res: check(not r['bad'] and r['ends']>=3 and r['unreach']==0,f'story {r}')
            check(sorted(r['ages'] for r in res)==['11-12']*3+['7-8']*3+['9-10']*3,'three stories per age band')
            # Play each choice and backtrack through the visible controls, checking the picture at both ends.
            scene_art=await ev(pg,"""async () => {
              const results=[];
              for(const story of STX){
                styStart(story.id);
                const edges=new Set();
                async function visit(key){
                  const img=document.querySelector('.sty-read-art');
                  try {await img.decode();} catch {throw Error(story.id+'/'+key+' illustration did not load');}
                  const path=new URL(img.currentSrc).pathname;
                  const opening=['nour-star','jad-poster'].includes(story.id)?'/opening':'';
                  const expected='/story-art/'+story.id+(key==='s'?opening:'/'+key)+'.webp';
                  if(!img.naturalWidth || !path.endsWith(expected))throw Error(story.id+'/'+key+' shows the wrong image');
                  const spots=STY_STAR_SPOTS[story.id]?.[key];
                  const valid=([x,y,edge])=>x>0&&x<100&&y>0&&y<100&&['n','s','e','w'].includes(edge);
                  if(spots?.length!==3||!spots.every(valid)||new Set(spots.map(([x,y])=>[x,y].join())).size!==3)
                    throw Error(story.id+'/'+key+' needs three different hiding places');
                  const [x,y,edge]=spots[ST.syHide],picture=img.parentElement;
                  const spotKey=[picture.style.getPropertyValue('--star-x'),picture.style.getPropertyValue('--star-y'),picture.dataset.peek].join();
                  if(spotKey!==[x+'%',y+'%',edge].join())throw Error(story.id+'/'+key+' shows the wrong hiding place');
                  const node=story.n[key];
                  if(node.e && document.querySelector('.sty-lesson p')?.textContent!==node.e.lesson[styI()])throw Error(story.id+'/'+key+' lesson does not match the ending');
                  const choices=node.ch||[];
                  for(const [index,choice] of choices.entries()){
                    const link=key+'/'+choice[2];
                    if(edges.has(link))continue;
                    edges.add(link);
                    document.querySelector('[data-mk="sch:'+index+'"]').click();
                    await visit(choice[2]);
                    document.querySelector('.sty-page-back').click();
                    const back=document.querySelector('.sty-read-art');
                    await back.decode();
                    if(ST.sn!==key || new URL(back.currentSrc).pathname!==path)throw Error('Previous scene image did not return');
                  }
                }
                await visit('s');
                results.push({id:story.id,edges:edges.size,total:Object.values(story.n).reduce((sum,node)=>sum+(node.ch||[]).length,0)});
              }
              return results;
            }""")
            for story in scene_art:
                check(story['edges']==story['total'],f"{story['id']} every choice loads its illustration and restores the previous one")
            async def play(pg):
                guard=0
                while not await pg.locator('.sty-end').count() and guard<40:
                    guard+=1
                    if await pg.locator('.sty-ch').count(): await pg.locator('.sty-ch').first.click()
                    else: check(False,'stuck: neither choices nor ending')
            for age in ['7-8','9-10','11-12']:
                for lang in ['ar','en']:
                    T=f'{tag}/{age}/{lang}'; await fresh(pg,age,lang)
                    check(await ev(pg,"document.documentElement.dir")==('rtl' if lang=='ar' else 'ltr'),T+' dir')
                    check(await pg.locator('.sty-cov').count()==3,T+' defaults to three books for the selected age')
                    await pg.click('[data-mk="stage:all"]')
                    check(await pg.locator('.sty-cov').count()==9,T+' all nine stories can be browsed')
                    check(await pg.locator('.sty-covs:not(.sty-more) .sty-cov').count()==3,T+' three picked for the age')
                    mine=await ev(pg,"STX.filter(x=>x.ages.includes(ageNow())).map(x=>x.id)")
                    first=await ev(pg,"[...document.querySelectorAll('.sty-covs:not(.sty-more) .sty-cov')].map(b=>b.dataset.mk.slice(3))"); check(sorted(first)==sorted(mine),T+' picks match age')
                    for st in [story['id'] for story in res]:
                        await fresh(pg,age,lang); await pg.click('[data-mk="stage:all"]'); await pg.click(f'[data-mk="sc:{st}"]'); check(await ev(pg,"ST.sid")==st,T+' start '+st)
                        # tap the character: reaction + effect
                        await pg.click('[data-mk="sty:act"]'); check(await pg.locator('.sty-rx').count()==1,T+' character reacts'); check(await pg.locator('.sty-pf').count()>0,T+' particles')
                        txt=await ev(pg,"document.querySelector('#app').innerText"); check(not re.search(r'\bsty_[a-z]+\b|\bmm_[a-z0-9_]+\b|undefined',txt),T+' raw key/undefined')
                        # play one full path by clicking the first choice each time
                        await play(pg)
                        check(await pg.locator('.sty-end').count()==1,T+f' {st} reaches an ending'); check(await ev(pg,"D.sdone")==1,'journey flag')
                        check(('💭' in await ev(pg,"document.querySelector('#app').innerText"))==(next(story['ages'] for story in res if story['id']==st)!='7-8'),T+' reflection only for 9-12')
                        check(await ev(pg,"(styFound(ST.sid)||[]).length")>=1,T+' ending remembered')
                    # overflow + touch targets on picker, scene and ending
                    for view in ['picker','scene','end']:
                        await fresh(pg,age,lang)
                        if view!='picker': await pg.click('[data-mk="sc:'+({'7-8':'nour-star','9-10':'yazan-card','11-12':'salma-space'}[age])+'"]')
                        if view=='end': await play(pg)
                        w=await ev(pg,"[document.documentElement.scrollWidth,innerWidth]"); check(w[0]<=w[1]+1,f'{T} {view} overflow {w}')
                        bad=await ev(pg,"[...document.querySelectorAll('#app button')].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<44||b.getBoundingClientRect().width<44)).map(b=>b.textContent.trim().slice(0,10))"); check(not bad,f'{T} {view} small targets {bad}')
                    check(not errs,T+f' errors {errs}')
            # previous / list / restart / found counter
            await fresh(pg,'9-10','en'); await pg.click('[data-mk="sc:yazan-card"]'); await pg.locator('.sty-ch').first.click(); await pg.get_by_role('button',name='Previous page').click(); check(await ev(pg,"ST.sn")=='s','previous page')
            await pg.locator('.sty-ch').first.click(); await pg.locator('.sty-ch').first.click(); await pg.click('text=Another path'); check(await ev(pg,"ST.sn")=='s' and await ev(pg,"ST.syp.length")==0,'restart')
            await pg.locator('.sty-read-top').get_by_text('All stories').click(); check(await pg.locator('.sty-cov').count()==3,'back to the selected shelf'); check(await pg.locator('[data-mk="sc:yazan-card"] .sty-bd span.on').count()>=1,'found ending shown on the cover')
            await pg.click('[data-mk="stage:11-12"]')
            check(await pg.locator('.sty-shelf h2').first.inner_text()=='Ages 11–12','age selection changes the first shelf')
            check(await pg.locator('.sty-cov').count()==3,'age filter only displays its own shelf')
            check(await ev(pg,'ageNow()')=='9-10','browsing a shelf does not change the profile age')
            await pg.locator('.sty-book-cover img').first.evaluate('(img) => img.decode()')
            check(await pg.locator('.sty-book-cover img').first.evaluate('(img) => img.naturalWidth')==508,'the first illustrated book cover loads')
            # The star is optional, disappears after its flight, and stays collected on backtracking.
            await fresh(pg,'7-8','en'); await pg.click('[data-mk="sc:sami-pillow"]')
            check(await pg.locator('.sty-ch').count()==2,'choices are available before the star is found')
            star=pg.locator('[data-mk="sty:act"]')
            await star.press('Enter')
            check(await star.evaluate('(button) => button.disabled'),'the same star cannot be activated twice')
            await star.wait_for(state='hidden', timeout=2500)
            check(await pg.locator('.sty-scene-clue').inner_text()=='You found Uns’s star!','the star disappears and leaves a confirmation')
            await pg.locator('.sty-ch').first.click()
            check(await pg.locator('[data-mk="sty:act"]').is_visible(),'the next scene has its own star')
            await pg.locator('.sty-page-back').click()
            check(await pg.locator('[data-mk="sty:act"]').count()==0,'backtracking does not restore a collected star')
            await pg.locator('.sty-ch').first.click()
            await pg.locator('.sty-ch').first.click()
            await pg.get_by_text('Another path', exact=False).click()
            check(await pg.locator('[data-mk="sty:act"]').is_visible(),'restarting restores the star')
            await fresh(pg,'11-12','ar'); await pg.click('[data-mk="sc:salma-space"]'); check(await pg.locator('.sty-thb').count()==1,'thought button'); await pg.click('.sty-thb'); check(await pg.locator('.sty-th').count()==1,'thought shown'); await pg.click('.sty-thb'); check(await pg.locator('.sty-th').count()==0,'thought hidden')
            await fresh(pg,'7-8','en'); check(await pg.locator('.sty-thb').count()==0 and await pg.locator('.sty-cov.sug').count()==0,'no thoughts/suggestion by default')
            for feel in ['lonely','tired','scared','worried','angry']:
                await pg.wait_for_function("!hsup")
                await ev(pg,"ST.ab='9-10';ST.lang='en';go('feel')")
                await pg.wait_for_function("ST.view==='feel'&&location.hash==='#feel'&&!hsup")
                await ev(pg,f"ST.f=['{feel}'];ST.w=['story'];ST.step=4;R()")
                await pg.click('[data-mk="t:story"]')
                check(await ev(pg,"ST.view")=='story' and await pg.locator('.sty-cov.sug').count()==1,'mirror suggests a story for '+feel)
                got=await ev(pg,"document.querySelector('.sty-cov.sug').dataset.mk.slice(3)"); check(await pg.evaluate('([id,feel])=>styFind(id).fe.includes(feel)',[got,feel]),f'suggestion {got} fits {feel}')
            await ev(pg,"D.sty={cloud:['e1']};ST.ab='9-10';ST.sid='';go('story')"); await pg.click('[data-mk="sc:yazan-card"]'); await play(pg); await ev(pg,"go('jour')")
            journey=await pg.locator('#app').inner_text()
            check('Yazan’s Question Card' in journey and 'The Sad Little Cloud' in journey,'journey shows both new and previously discovered stories')
            check(await ev(pg,"styJourney().length")==2,'journey lists both discovered endings')
            # reduced motion
            await fresh(pg,'7-8','en'); await pg.click('#rm'); await pg.click('[data-mk="sc:nour-star"]'); await pg.click('[data-mk="sty:act"]'); check(not await pg.locator('[data-mk="sty:act"]').is_visible(),'in-app reduce motion hides the star immediately')
            await pg.close()
            pg=await b.new_page(**options,viewport={'width':W,'height':H},reduced_motion='reduce'); await fresh(pg,'7-8','en'); await pg.click('[data-mk="sc:nour-star"]')
            await pg.click('[data-mk="sty:act"]'); check(not await pg.locator('[data-mk="sty:act"]').is_visible(),'OS reduce motion hides the star immediately'); await pg.close()
            # The physical cover opens before the reader, and the old artwork flips over the new one.
            pg=await b.new_page(**options,viewport={'width':W,'height':H},reduced_motion='no-preference')
            await fresh(pg,'7-8','ar')
            await pg.click('[data-mk="sc:nour-star"]')
            check(await pg.locator('.sty-opening .sty-book-hinge').evaluate('(el) => getComputedStyle(el).animationName')=='uns-book-open','the cover rotates on its spine')
            await pg.locator('.sty-reader').wait_for()
            await pg.locator('.sty-read-art').evaluate('(img) => img.decode()')
            cover_path=await pg.locator('.sty-read-art').get_attribute('src')
            check(await pg.locator('.sty-star-shelter').get_attribute('src')==cover_path,'the star is tucked behind the art in its scene')
            await pg.click('[data-mk="sch:1"]')
            await pg.locator('.sty-turning .sty-page-leaf').wait_for()
            check(await pg.locator('.sty-page-art').get_attribute('src')==cover_path,'the turning leaf shows the outgoing illustration')
            check((await pg.locator('.sty-read-art').get_attribute('src')).endswith('/point.webp'),'the new scene is under the leaf')
            check(await pg.locator('.sty-page-leaf .sty-prose').count()==1,'the page turn includes the outgoing text and choices')
            await pg.locator('.sty-page-layer').wait_for(state='detached')
            await pg.close()
            # keyboard
            pg=await b.new_page(**options,viewport={'width':W,'height':H}); await fresh(pg,'9-10','en'); await pg.focus('[data-mk="sc:leila-colors"]'); await pg.keyboard.press('Enter')
            await pg.focus('[data-mk="sch:1"]'); await pg.keyboard.press('Enter'); check(await ev(pg,"ST.sn")=='change','keyboard play'); await pg.close()
        pg=await b.new_page(**options,reduced_motion='reduce')
        async def hiding_place():
            art=pg.locator('.sty-picture')
            return (await art.get_attribute('style'),await art.get_attribute('data-peek'))
        for age,story in [('7-8','nour-star'),('9-10','rana-letter'),('11-12','jad-poster')]:
            await fresh(pg,age,'en')
            cover=pg.locator(f'[data-mk="sc:{story}"]')
            spot_history=[]
            branch_history=[]
            for visit in range(4):
                if visit==2:
                    await pg.reload()
                    await fresh(pg,age,'en')
                await cover.click()
                spot_history.append(await hiding_place())
                await pg.locator('[data-mk="sch:1"]').click()
                branch_history.append(await hiding_place())
                await pg.locator('.sty-page-back').click()
                check(await hiding_place()==spot_history[-1],story+' keeps the same hiding place during a reading')
                await pg.get_by_role('button',name='All stories').click()
            for history in (spot_history,branch_history):
                check(len(set(history[:3]))==3 and history[0]==history[3],story+' cycles three hiding places, including after reload')
        await pg.close()
        await b.close()
    print('ALL STORY E2E CHECKS PASSED:',ok)
asyncio.run(main())
