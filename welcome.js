function gardenPageEnd(){
 const footer=document.getElementById('ft');
 footer.focus({preventScroll:true});
 footer.scrollIntoView({block:'end',behavior:ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function welcomeChoose(type){
 if(!COMP_TYPES.includes(type))return;
 ST.lpf=type;
 R();
 const card=document.getElementById('welcome-buddy-'+type);
 card?.focus({preventScroll:true});
 if(ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 card?.querySelector('img')?.animate([
  {transform:'translateY(0)'},{transform:'translateY(-9px) rotate(-4deg)',offset:.25},
  {transform:'translateY(0)',offset:.55},{transform:'translateY(-4px) rotate(3deg)',offset:.75},
  {transform:'translateY(0)'}
 ],{duration:490,easing:'ease-in-out'});
}
function welcomeGo(){
 lpGo();
 document.getElementById('onb-title')?.focus({preventScroll:true});
}
function welcomeFirst(){
 if(location.hash||location.search)history.pushState(null,'',location.pathname);
 enter('landing');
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
 const selectedName=selected?studioLabel(COMP_NAMES[selected]):'';
 const install=window.PWA?.ev&&!window.PWA.standalone;
 return `<div class="uns-welcome">
  <section class="welcome-hero" aria-labelledby="welcome-title">
   <div class="welcome-lead">
    <h1 id="welcome-title" tabindex="-1">${x('أهلًا بك في عالم أُنس','Welcome to Uns')}</h1>
    <p>${x('مساحة للّعب والتعبير عمّا تشعر به، مع رفيق تختاره بنفسك.','Play and share how you feel, with a buddy you choose.')}</p>
    <button class="welcome-start lp-go" type="button" onclick="welcomeGo()">${x('ابدأ رحلتك','Start your journey')}</button>
   </div>
   <picture class="welcome-art">
    <source media="(max-width:680px)" srcset="welcome-art/${selected?'gateway-blank-mobile':'gateway-mobile'}.webp">
    <img src="welcome-art/${selected?'gateway-blank':'gateway'}.webp" width="1280" height="854" alt="" fetchpriority="high">
   </picture>
   ${selected?`<div class="welcome-hero-buddy" data-buddy="${selected}">${studioImage(compOf().t===selected?compOf():{t:selected,c:COMP_DEF[selected]},'welcome-hero-companion',380)}</div>`:''}
  </section>
  <section class="welcome-friends" aria-labelledby="welcome-friends-title">
   <div class="welcome-section-head"><h2 id="welcome-friends-title">${x('مَن سيُرافقك؟','Who’s coming with you?')}</h2>
    ${selected?`<button type="button" class="welcome-friend-go" onclick="welcomeGo()">${x('ابدأ مع','Start with')} ${esc(selectedName)}</button>`:''}
   </div>
   <div class="welcome-cast" role="group" aria-label="${x('اختر رفيقك','Pick your buddy')}">${COMP_TYPES.map(type=>`
    <button type="button" class="welcome-buddy" id="welcome-buddy-${type}" aria-pressed="${selected===type}" onclick="welcomeChoose('${type}')">
     ${compCardAv(type,108)}<strong>${studioLabel(COMP_NAMES[type])}</strong></button>`).join('')}</div>
  </section>
  <section class="welcome-adults" aria-labelledby="welcome-adults-title">
   <h2 id="welcome-adults-title">${x('للأهل وفريق التمريض','For families and nursing teams')}</h2>
   <div class="welcome-adult-actions">
    <button class="welcome-adult-card" type="button" onclick="welcomeAdult('care')"><img src="work-art/care.webp" width="70" height="64" alt=""><span><strong>${gardenAreaLabels().care}</strong><small>${x('مهام طفلك ونشاطاته','Your child’s tasks and activities')}</small></span></button>
    <button class="welcome-adult-card" type="button" onclick="welcomeAdult('nurse')"><img src="nurse-art/profile.webp" width="70" height="64" alt=""><span><strong>${gardenAreaLabels().nurse}</strong><small>${x('ملفات الأطفال وتقاريرهم','Child files and reports')}</small></span></button>
    ${install?`<button type="button" onclick="PWA.install()">${x('تثبيت أُنس','Install Uns')}</button>`:''}
   </div>
  </section>
 </div>`;
}
