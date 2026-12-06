"""End-to-end check for My Pets (real Chromium). Same usage as mirror_e2e.py."""
import asyncio,os,re,sys,json
from playwright.async_api import async_playwright
URL=os.environ.get('UNS_URL','http://localhost:8765/index.html'); ok=0
TYPES=['cat','dog','rabbit','hamster','parrot','turtle','duck','hedgehog']
def check(c,m):
    global ok
    if not c: print('FAIL',m); sys.exit(1)
    ok+=1
async def ev(pg,js): return await pg.evaluate(js)
async def fresh(pg,age='9-10',lang='en',nick='Sara'):
    await pg.goto(URL); await ev(pg,"localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(250)
    await ev(pg,f"ST.ab='{age}';ST.lang='{lang}';ST.nick='{nick}'")
async def layout(pg,T):
    w=await ev(pg,"[document.documentElement.scrollWidth,innerWidth]"); check(w[0]<=w[1]+1,f'{T} overflow {w}')
    bad=await ev(pg,"[...document.querySelectorAll('#app button')].filter(b=>b.getBoundingClientRect().height>0&&(b.getBoundingClientRect().height<44||b.getBoundingClientRect().width<44)).map(b=>b.textContent.trim().slice(0,10))"); check(not bad,f'{T} small targets {bad}')
async def adopt(pg,ty,col=0,name=None):
    await ev(pg,"go('pets')"); await pg.click('.pt-add'); await pg.click(f'[data-mk="pa:{ty}"]'); await pg.click(f'.pt-col >> nth={col}')
    if name: await pg.fill('#pnm',name)
    await pg.click('.pt-go')
async def foods(pg): return await ev(pg,"[...document.querySelectorAll('.pt-body2 .hl-card')].map(b=>b.getAttribute('onclick').match(/'feed','(\\w+)'/)[1])")
async def main():
    async with async_playwright() as p:
        kw={'args':['--no-sandbox']}
        if os.environ.get('PW_CHROME'): kw['executable_path']=os.environ['PW_CHROME']
        b=await p.chromium.launch(**kw)
        for (W,H,tag) in [(390,844,'mobile'),(1100,800,'desktop')]:
            pg=await b.new_page(viewport={'width':W,'height':H}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            for age in ['7-8','9-10','11-12']:
                for lang in ['ar','en']:
                    T=f'{tag}/{age}/{lang}'; await fresh(pg,age,lang)
                    await ev(pg,"go('pets')"); check(await pg.locator('.pt-add').count()==1 and await pg.locator('.pts .card.c3').count()==1,T+' empty list: adopt card and the never-hungry note'); await layout(pg,T+' list')
                    await pg.click('.pt-add'); check(await pg.locator('.pt-pick .pt-card').count()==8,T+' eight animals to adopt'); check(await pg.locator('.pt-go').count()==1,T+' adopt button once an animal is chosen'); await layout(pg,T+' adopt')
                    svgs=set(); 
                    for ty in TYPES:
                        await pg.click(f'[data-mk="pa:{ty}"]'); check(await pg.locator(f'[data-mk="pa:{ty}"][aria-pressed="true"]').count()==1,T+' selected '+ty)
                        cols=[]
                        for c in range(3): await pg.click(f'.pt-col >> nth={c}'); cols.append(await ev(pg,f"document.querySelector('[data-mk=\"pa:{ty}\"] svg').outerHTML")); 
                        check(len(set(cols))==3,T+f' {ty} has three different colours'); svgs.add(cols[0])
                    check(len(svgs)==8,T+' eight different animals drawn')
                    await pg.click('.pt-name button'); check(len(await ev(pg,"document.querySelector('#pnm').value"))>1,T+' the dice suggests a name')
                    await pg.fill('#pnm','ريمو'); await pg.click('.pt-go'); check(await ev(pg,"ST.view")=='petcare' and await ev(pg,"D.pets.length")==1 and await ev(pg,"D.pets[0].name")=='ريمو' and await ev(pg,"D.pets[0].c")==2 and await ev(pg,"D.pets[0].b")==0,T+' adopted with the chosen colour and name')
                    check(await pg.locator('.pt-stage svg.pt-svg').count()==1 and await pg.locator('.pt-tab').count()==6 and await pg.locator('.pt-tab .pt-pips').count()==4 and await pg.locator('.pt-need').count()==0,T+' stage, six tabs, pips on the four need tabs, no duplicate row'); await layout(pg,T+' care')
                    txt=await ev(pg,"document.querySelector('#app').innerText"); bad=re.findall(r'\b[a-z]{1,4}_[a-z0-9_]+\b|undefined',txt); check(not bad,T+f' raw keys {bad}')
                    check(not errs,T+f' errors {errs}')
            # the desktop/mobile specifics: sticky stage on small screens
            await fresh(pg,'9-10','en'); await adopt(pg,'cat',0,'Lulu'); 
            if tag=='mobile':
                await ev(pg,"ST.pt='dress';R()"); await ev(pg,"scrollTo(0,900)"); await pg.wait_for_timeout(150); top=await ev(pg,"Math.round(document.querySelector('.pt-stage').getBoundingClientRect().top)"); check(abs(top)<=2,tag+f' the pet stays visible while scrolling ({top})'); await ev(pg,"scrollTo(0,0)")
            # diet: the foods match the animal
            DIET={'cat':(['fish','chicken'],['carrot','bone','seeds','apple']),'dog':(['chicken','bone','rice'],['carrot','seeds','fish']),'rabbit':(['carrot','greens','apple'],['fish','chicken','bone']),'hamster':(['seeds','carrot'],['fish','chicken','bone']),'parrot':(['seeds','apple','banana'],['fish','chicken','bone']),'turtle':(['greens','strawberry'],['chicken','bone','fish','seeds'])}
            for ty,(yes,no) in DIET.items():
                await fresh(pg,'9-10','en'); await adopt(pg,ty,0,'Pet'); f=await foods(pg); check(all(x in f for x in yes) and not any(x in f for x in no) and 'water' in f,f'{tag} {ty} sees fitting foods only {f}')
            # care logic on a cat: favourite food gives two hearts, other gives one, full says so and changes nothing, bond grows, level-up celebrates
            await fresh(pg,'9-10','en'); await adopt(pg,'cat',0,'Lulu'); check(await ev(pg,"D.pets[0].m")==[2,2,2,2],'starts at two hearts')
            await ev(pg,"petDo('feed','fish')"); check(await ev(pg,"D.pets[0].m[0]")==4 and await ev(pg,"D.pets[0].b")==2,'favourite food: +2 hearts and +2 bond'); check(await pg.locator('.pt-food').count()==1 and await pg.locator('.pt-chew').count()==1,'eating animation: food flies in, the pet chews')
            await ev(pg,"petDo('feed','chicken')"); check(await ev(pg,"D.pets[0].m[0]")==4 and await ev(pg,"D.pets[0].b")==2,'when full nothing changes'); check('full' in (await ev(pg,"document.querySelector('.pt-bub').innerText")),'the pet says it is full and suggests something else')
            await ev(pg,"D.pets[0].m=[2,2,2,2];petDo('feed','cookie')"); check(await ev(pg,"D.pets[0].m[0]")==3 and await ev(pg,"D.pets[0].b")==3,'other food: +1 heart')
            await ev(pg,"D.pets[0].b=7;D.pets[0].m=[1,1,1,1];petDo('play',0)"); check(await ev(pg,"petLvl(D.pets[0])")==2 and 'trick' in (await ev(pg,"document.querySelector('.pt-bub').innerText")) and await pg.locator('.pt-heart').count()>0,'friendship level-up is celebrated')
            await pg.wait_for_timeout(2500); check(await ev(pg,"ST.pfx")is None and await pg.locator('.pt-food,.pt-ball,.pt-heart,.pt-sud').count()==0,'animations end by themselves')
            # needs: the lowest is highlighted and tapping a meter opens its tab; tabs work; each action shows its own animation
            await ev(pg,"D.pets[0].m=[4,1,3,4];R()"); check(await pg.locator('.pt-tab.want').count()==1 and 'want' in (await pg.locator('.pt-tab').nth(1).get_attribute('class')),'the neediest tab is highlighted'); await pg.locator('.pt-tab').nth(1).click(); check(await ev(pg,"ST.pt")=='play','tapping a tab opens it')
            for tab,k,sel in [('play',0,'.pt-ball'),('bath',0,'.pt-sud'),('sleep',0,'.pt-z')]:
                await pg.click(f'.pt-tab >> nth={["feed","play","bath","sleep","dress","home"].index(tab)}'); check(await pg.locator('.pt-body2 .hl-card').count()>=2,f'{tab} offers choices'); await ev(pg,"D.pets[0].m=[0,0,0,0]"); await pg.locator('.pt-body2 .hl-card').first.click(); check(await pg.locator(sel).count()>=1,f'{tab} animation shown'); check(await ev(pg,"D.pets[0].m.reduce((a,b)=>a+b)")==1,f'{tab} adds exactly one heart')
            # tapping the pet: hearts and a trick; parrot greets by name
            await ev(pg,"D.pets[0].b=40;ST.pfx=null;R()"); await pg.click('.pt-pet'); check(await pg.locator('.pt-heart').count()>0 and await ev(pg,"ST.pfx&&ST.pfx.trick")is not None,'tapping the pet shows hearts and a trick')
            await fresh(pg,'9-10','en','Omar'); await adopt(pg,'parrot',1,'Kiki'); await pg.click('.pt-pet'); check('Omar' in await ev(pg,"document.querySelector('.pt-bub').innerText"),'the parrot greets the child by name')
            # clothes sit on the right spot and can be removed; backgrounds change the scene
            await fresh(pg,'9-10','en'); await adopt(pg,'dog',2,'Rex'); await pg.click('.pt-tab >> nth=4'); n0=await pg.locator('.pt-stage .pt-cloth').count(); await pg.locator('.pt-body2 .hl-card').first.click(); check(await pg.locator('.pt-stage .pt-cloth').count()>n0 and len(await ev(pg,"Object.keys(D.pets[0].cl)"))==1,'clothes appear on the animal')
            await pg.locator('.pt-body2 .hl-card:has-text("Take off")').first.click() if await pg.locator('.pt-body2 .hl-card:has-text("Take off")').count() else await pg.locator('.pt-body2 button:has(.hl-ic:text("✖"))').first.click(); check(len(await ev(pg,"Object.keys(D.pets[0].cl)"))==0,'clothes come off')
            # every garment is drawn (not an emoji) on every animal, with unique SVG ids and no console errors
            await fresh(pg,'9-10','en'); await adopt(pg,'cat',0,'Kit')
            tot=await ev(pg,"Object.keys(CLO).reduce((n,s)=>n+CLO[s].length,0)"); check(tot==25,'25 garments: 10 head, 4 face, 5 neck, 6 body')
            for ty in TYPES:
                r=await ev(pg,f"(()=>{{const out=[];for(const s in CLO)for(const q of CLO[s]){{const p={{type:'{ty}',c:0,cl:{{[s]:q[0]}}}};const h=petSvg(p,'happy',{{w:150}});const d=document.createElement('div');d.innerHTML=h;out.push([s+q[0],d.querySelectorAll('.pt-cloth').length,d.querySelectorAll('text').length&&s!=='body'?1:0])}}return out}})()")
                bad=[x for x in r if x[1]<1]; check(not bad,f'{ty}: every garment draws a .pt-cloth '+str(bad[:3]))
                check(not [x for x in r if x[2]],f'{ty}: no emoji text used for head/face/neck garments')
            r=await ev(pg,"(()=>{const p={type:'dog',c:1,cl:{head:'👑',face:'🕶️',neck:'🧣',body:'🧥'}};const d=document.createElement('div');d.innerHTML=petSvg(p,'happy',{w:150});return d.querySelectorAll('.pt-cloth').length})()"); check(r==4,'four slots at once on one animal')
            r=await ev(pg,"(()=>{const d=document.createElement('div');d.innerHTML=['cat','dog','duck'].map(t=>petSvg({type:t,c:0,cl:{body:'🧥',head:'👑'}},'happy',{w:100})).join('');const ids=[...d.querySelectorAll('[id]')].map(e=>e.id);return [ids.length,new Set(ids).size]})()"); check(r[0]==r[1] and r[0]>=6,'SVG ids are unique when many animals share a page '+str(r))
            await ev(pg,"D.pets[0].cl={head:'🎩',neck:'🔔',body:'🦸'};R()"); await pg.click('.pt-tab >> nth=4'); check(await pg.locator('.pt-item svg.pt-cic').count()==25,'every garment card shows its own drawing'); await layout(pg,tag+' dress tab')
            await fresh(pg,'9-10','en'); await adopt(pg,'dog',2,'Rex')
            before=await ev(pg,"document.querySelector('.pt-stage .sty-bg').innerHTML.length"); await pg.click('.pt-tab >> nth=5'); await pg.locator('.pt-body2 .hl-card').nth(1).click(); check(await ev(pg,"D.pets[0].bg")!='garden',"home tab changes the scene")
            # saved per child, restored after reload with colour and bond
            await ev(pg,"D.pets[0].b=12;savePets()"); await pg.reload(); await pg.wait_for_timeout(300); await ev(pg,"ST.nick='Sara';ST.lang='en'"); await ev(pg,"loadPets();go('pets')"); check(await ev(pg,"D.pets.length")==1 and await ev(pg,"D.pets[0].c")==2 and await ev(pg,"D.pets[0].b")==12,'the pet is remembered with colour and friendship')
            # at most six pets
            await fresh(pg,'9-10','en')
            for k in range(6): await adopt(pg,TYPES[k],k%3,f'P{k}')
            await ev(pg,"go('pets')"); check(await pg.locator('.pt-add').count()==0 and await pg.locator('.pt-card').count()==6,'six pets at most'); await layout(pg,tag+' six pets')
            # hostile saved data is cleaned (colour, bond, name)
            await fresh(pg,'9-10','en','Evil'); await ev(pg,"localStorage.setItem('uns_pets_evil',JSON.stringify([{type:'cat',name:'<img src=x onerror=alert(1)>',m:[9,-3,'x',2],c:99,b:-5,cl:{head:'<script>',face:'🕶️'},bg:'evil'},{type:'dragon'}]));loadPets();go('pets')"); check(await ev(pg,"D.pets.length")==1 and await ev(pg,"D.pets[0].c")==2 and await ev(pg,"D.pets[0].b")==0 and await ev(pg,"JSON.stringify(D.pets[0].m)")=='[4,0,0,2]','stored data is cleaned'); check(await pg.locator('#app img,#app script').count()==0,'a hostile name cannot inject markup')
            await ev(pg,"ST.pi=0;go('petcare')"); check(await pg.locator('.pt-stage .pt-cloth').count()==1,'only the valid clothing item is drawn')
            check(not errs,tag+f' errors {errs}'); await pg.close()
            # reduced motion (in-app and OS) and keyboard
            pg=await b.new_page(viewport={'width':W,'height':H}); await fresh(pg,'9-10','en'); await adopt(pg,'cat',0,'Lulu'); await pg.click('#rm'); check(await ev(pg,"getComputedStyle(document.querySelector('.pt-body')).animationName")=='none','in-app reduce motion stops the pet'); await pg.close()
            pg=await b.new_page(viewport={'width':W,'height':H},reduced_motion='reduce'); await fresh(pg,'9-10','en'); await adopt(pg,'cat',0,'Lulu'); check(await ev(pg,"getComputedStyle(document.querySelector('.pt-body')).animationName")=='none','OS reduce motion stops the pet')
            await pg.focus('.pt-tab >> nth=1'); await pg.keyboard.press('Enter'); check(await ev(pg,"ST.pt")=='play','keyboard opens a tab'); await pg.focus('.pt-body2 .hl-card >> nth=0'); await pg.keyboard.press('Enter'); check(await ev(pg,"D.pets[0].b")==1,'keyboard plays with the pet'); await pg.close()
        await b.close()
    print('ALL PETS E2E CHECKS PASSED:',ok)
asyncio.run(main())
