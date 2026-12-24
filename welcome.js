function welcomeComp(type){
 if(ST.welcomeLook?.t===type)return ST.welcomeLook;
 const saved=compOf();
 return cleanComp(saved.t===type?saved:{t:type,c:COMP_DEF[type],a:'none'});
}
function welcomeStyle(kind,i){
 const comp={...welcomeComp(ST.lpf),a:'none'};
 if(kind==='colour')comp.c=studioColors(comp.t)[i][0];
 else if(i)comp.studioOutfit=comp.t+'-'+i;
 else delete comp.studioOutfit;
 ST.welcomeLook=cleanComp(comp);
 R();
 document.getElementById('look-'+kind+i)?.focus({preventScroll:true});
}
function welcomeCloset(comp){
 const x=studioWords,name=studioLabel(COMP_NAMES[comp.t]);
 const outfits=[['بدون لبسة','No outfit'],...STUDIO_WARDROBE[comp.t].outfits];
 return `<h1 id="welcome-title" tabindex="-1">${x('جهّز','Dress up')} ${esc(name)}</h1>
 <div class="look-colours" role="group" aria-label="${x('لون رفيقي','Buddy colour')}">
 ${studioColors(comp.t).map(([c,ar,en],i)=>`<button type="button" id="look-colour${i}" title="${x(ar,en)}" aria-label="${x(ar,en)}" aria-pressed="${studioColorIndex(comp)===i}" onclick="welcomeStyle('colour',${i})" style="--paint:${c}"></button>`).join('')}</div>
 <div class="look-outfits" role="group" aria-label="${x('اختر اللبسة','Choose an outfit')}">
 ${outfits.map((label,i)=>`<button type="button" id="look-outfit${i}" aria-pressed="${studioOutfitIndex(comp)===i}" onclick="welcomeStyle('outfit',${i})"><img width="90" height="90" src="${studioPortrait(comp.t,studioColorIndex(comp),i)}" alt="">${studioLabel(label)}</button>`).join('')}</div>
 <details><summary>${x('اسم رفيقي','Buddy name')}</summary><input dir="auto" maxlength="14" aria-label="${x('اسم رفيقي','Buddy name')}" value="${esc(comp.n||'')}" placeholder="${esc(name)}" oninput="ST.welcomeLook=cleanComp({...welcomeComp(ST.lpf),n:this.value})"></details>
 <button type="button" class="welcome-start lp-go" onclick="welcomeGo()">${x('ابدأ مع','Start with')} ${esc(name)}</button>`;
}
function welcomeChoose(type){
 if(!COMP_TYPES.includes(type))return;
 ST.welcomeLook=welcomeComp(type);
 ST.lpf=type;
 R();
 document.getElementById('welcome-title')?.focus({preventScroll:true});
 document.querySelector('.welcome-hero').scrollIntoView({block:'start'});
 const scene=document.querySelector('.welcome-world-hop');
 if(scene)hopHomeCompanion(scene);
}
function welcomeCanResume(){
 return !!ST.nick&&!!ST.ab&&(!ST.lpf||ST.lpf===compOf().t);
}
function welcomeGo(){
 if(welcomeCanResume()){
  if(ST.lpf){PS.p.comp=welcomeComp(ST.lpf);psSave();ST.welcomeLook=null}
  go('home');
  document.getElementById('garden-title')?.focus({preventScroll:true});
  return;
 }
 lpGo();
 document.getElementById('onb-title')?.focus({preventScroll:true});
}
function welcomeFromLogo(){
 // Reset the welcome screen only. The saved companion belongs to the child.
 ST.lpf=null;
 ST.welcomeLook=null;
 ST.onboardingFriend=null;
 welcomeFirst();
}
function welcomeFirst(){
 ST.tk=null;
 ST.dgTaskId=null;
 go('landing',{clean:true});
 document.getElementById('welcome-title')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function welcomeAdult(area){
 ST.welcomeAdult=area;
 go(area);
}
function welcomeAdultHome(area){
 if(ST.welcomeAdult===area)welcomeFirst();
 else go('home');
}
function welcomeView(){
 const x=studioWords,selected=ST.lpf&&COMP_TYPES.includes(ST.lpf)?ST.lpf:null;
 const install=window.PWA?.ev&&!window.PWA.standalone;
 const selectedComp=selected?welcomeComp(selected):null;
 return `<div class="uns-welcome">
  <section class="welcome-hero${selectedComp?' has-world':''}" aria-labelledby="welcome-title">
   <div class="welcome-lead">
    ${selectedComp?welcomeCloset(selectedComp):`<h1 id="welcome-title" tabindex="-1">${x('أهلًا بك في عالم أُنس','Welcome to Uns')}</h1>
    <p>${x('مساحة للّعب والتعبير عمّا تشعر به، مع رفيق تختاره بنفسك.','Play and share how you feel, with a buddy you choose.')}</p>
    <button class="welcome-start lp-go" type="button" onclick="welcomeGo()">${welcomeCanResume()?x('تابع رحلتك','Continue your journey'):x('ابدأ رحلتك','Start your journey')}</button>`}
   </div>
   ${selectedComp?`<div class="welcome-world-stage">${homeHopButton(selectedComp,{welcome:true})}</div>`:
    `<picture class="welcome-art">
     <source media="(max-width:680px)" srcset="welcome-art/gateway-mobile.webp">
     <img src="welcome-art/gateway.webp" width="1280" height="854" alt="" fetchpriority="high">
    </picture>`}
  </section>
  <section class="welcome-friends" aria-labelledby="welcome-friends-title">
   <div class="welcome-section-head"><h2 id="welcome-friends-title">${x('مَن سيُرافقك؟','Who’s coming with you?')}</h2>
   </div>
   <div class="welcome-cast" role="group" aria-label="${x('اختر رفيقك','Pick your buddy')}">${COMP_TYPES.map(type=>`
    <button type="button" class="welcome-buddy" id="welcome-buddy-${type}" aria-pressed="${selected===type}" onclick="welcomeChoose('${type}')">
     <span class="welcome-card-world buddy-world" data-buddy="${type}">${studioImage({t:type,c:COMP_DEF[type]},'welcome-card-character',108)}</span><strong>${studioLabel(COMP_NAMES[type])}</strong></button>`).join('')}</div>
  </section>
  <section class="welcome-adults" aria-labelledby="welcome-adults-title">
   <h2 id="welcome-adults-title">${x('للأهل وفريق الرعاية الصحية','For families and healthcare teams')}</h2>
   <div class="welcome-adult-actions">
    <button class="welcome-adult-card" type="button" onclick="welcomeAdult('care')"><img src="work-art/care.webp" width="70" height="64" alt=""><span><strong>${gardenAreaLabels().care}</strong><small>${x('مهام طفلك ونشاطاته','Your child’s tasks and activities')}</small></span></button>
    <button class="welcome-adult-card" type="button" onclick="welcomeAdult('nurse')"><img src="nurse-art/profile.webp" width="70" height="64" alt=""><span><strong>${gardenAreaLabels().nurse}</strong><small>${x('ملفات الأطفال وتقاريرهم','Child files and reports')}</small></span></button>
    ${install?`<button type="button" onclick="PWA.install()">${x('تثبيت أُنس','Install Uns')}</button>`:''}
   </div>
  </section>
 </div>`;
}
