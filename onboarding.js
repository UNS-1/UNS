const ONB_STEPS=[
 ['كيف تحب أن نناديك؟','What should we call you?'],
 ['كم عمرك؟','How old are you?'],
 ['اختر لون عالمك','Pick your world’s colors']
];
const ONB_ACTIVITIES={
 draw:['الرسم','Drawing','happy'],
 story:['القصص','Stories','wish'],
 music:['الموسيقى','Music','feel'],
 puzzle:['البازل','Puzzles','daily'],
 fam:['وقت مع أحبّتي','Time together','people']
};
function beginOnboarding(landingFriend){
 const friend=COMP_TYPES.includes(landingFriend)?welcomeComp(landingFriend):compOf();
 ST.onboarding={step:0,name:ST.nick,age:ST.ab,comp:cleanComp(friend),theme:ST.theme,activities:[...ST.fa],favorites:false};
}
function onbMove(change){
 const draft=ST.onboarding;
 const next=draft.step+change;
 if(next<0){go('landing');return}
 if(next>=ONB_STEPS.length){onbFinish();return}
 draft.step=next;
 R();
 document.getElementById('onb-title')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function onbFinish(){
 if(ST.view!=='onb'||!ST.onboarding)return;
 const draft=ST.onboarding;
 const previousKey=psKey();
 if(!(PS.link&&PS.role==='child'))ST.nick=draft.name.trim().slice(0,20);
 if(!PS.link&&previousKey!==psKey())psLoad();
 if(draft.age&&!(PS.link&&PS.role==='child')){
  ST.ab=draft.age;
  ST.sz=AGEP[draft.age].brush;
  PS.legacy=false;
 }
 ST.fa=[...draft.activities];
 PS.p.comp=cleanComp(draft.comp);
 ST.lpf=draft.comp.t;
 psSave();
 ST.welcomeLook=null;
 ST.onboarding=null;
 go('home');
 document.getElementById('garden-title')?.focus({preventScroll:true});
}
function onbSelect(key,value){
 const draft=ST.onboarding;
 if(ST.view!=='onb'||!draft)return;
 if(key==='age'&&AGES.includes(value)&&!(PS.link&&PS.role==='child'))draft.age=value;
 if(key==='theme'){
  setTh(value);
  return;
 }
 if(key==='activity'&&Object.hasOwn(ONB_ACTIVITIES,value))tg(draft.activities,value);
 R();
 document.getElementById('onb-'+key+'-'+value)?.focus({preventScroll:true});

}
function onbBounce(){
 if(ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 document.querySelector('.onb-buddy img')?.animate([
  {transform:'translateY(0) rotate(0)'},
  {transform:'translateY(-13%) rotate(-5deg)',offset:.27},
  {transform:'translateY(0) rotate(2deg)',offset:.55},
  {transform:'translateY(-7%) rotate(3deg)',offset:.74},
  {transform:'translateY(0) rotate(0)'}
 ],{duration:550,easing:'ease-in-out'});
}
function onbName(draft){
 const x=studioWords,readonly=PS.link&&PS.role==='child';
 return `<label for="onb-name" class="onb-sr">${x('الاسم الذي تحب أن نناديك به','The name you like to go by')}</label>
  <input id="onb-name" name="nickname" type="text" maxlength="20" dir="auto" autocomplete="off"
   value="${esc(draft.name)}" placeholder="${x('مثلًا نور','For example, Robin')}" aria-describedby="onb-name-hint"
   ${readonly?'readonly':''} oninput="ST.onboarding.name=this.value">
  <p class="onb-note" id="onb-name-hint">${x('يكفي اسم صغير أو لقب تحبّه.','A first name or nickname is enough.')}</p>`;
}
function onbAges(draft){
 return `<div class="onb-ages" role="group" aria-label="${t('pz_age')}">${AGES.map((age,i)=>`<button type="button" id="onb-age-${age}" aria-pressed="${draft.age===age}"
  ${PS.link&&PS.role==='child'?'disabled':''} onclick="onbSelect('age','${age}')">
  <img src="kid-settings-art/age-${i+1}.webp" width="150" height="115" alt=""><strong><bdi dir="ltr">${age.replace('-','–')}</bdi> ${studioWords(i===2?'سنة':'سنوات','years')}</strong></button>`).join('')}</div>`;
}
function onbColors(draft){
 const x=studioWords;
 return `<div class="onb-themes" role="group" aria-label="${x('ألوان عالمي','World colors')}">${TH.map(([key,,[light,dark]])=>`
  <button type="button" id="onb-theme-${key}" aria-pressed="${draft.theme===key}" onclick="onbSelect('theme','${key}')">
   <i style="--onb-theme-light:${light};--onb-theme-dark:${dark}" aria-hidden="true"></i><strong>${t('th_'+key)}</strong>
  </button>`).join('')}</div>
  <details class="onb-optional" ${draft.favorites?'open':''}>
   <summary onclick="ST.onboarding.favorites=!this.parentElement.open">${x('نشاطات أحبّها','Activities I like')}</summary>
   <div class="onb-favorites" role="group" aria-label="${x('نشاطات أحبّها','Activities I like')}">${Object.entries(ONB_ACTIVITIES).map(([key,[ar,en,image]])=>`
    <button type="button" id="onb-activity-${key}" aria-pressed="${draft.activities.includes(key)}" onclick="onbSelect('activity','${key}')">
     <img src="home-garden-art/${image}.webp" width="65" height="52" alt="">${x(ar,en)}</button>`).join('')}</div>
  </details>`;
}
function onbView(){
 const x=studioWords;
 if(!ST.onboarding)beginOnboarding();
 const draft=ST.onboarding,step=draft.step;
 draft.theme=ST.theme;
 const colors=TH.find(([key])=>key===draft.theme)?.[2]||TH[0][2];
 const render=[onbName,onbAges,onbColors][step];
 return `<section class="welcome-onboarding" style="--onb-wash:${colors[0]};--onb-accent:${colors[1]}" aria-labelledby="onb-title">
  <div class="onb-stage">
   <span class="onb-scene buddy-world" data-buddy="${draft.comp.t}" aria-hidden="true"></span>
   <button class="onb-buddy" type="button" onclick="onbBounce()" aria-label="${x('حرّك رفيقك','Make your buddy hop')}">
    ${studioImage(draft.comp,'onb-model',240)}
   </button>
  </div>
  <div class="onb-panel">
   <div class="onb-steps" role="progressbar" aria-valuemin="1" aria-valuemax="${ONB_STEPS.length}" aria-valuenow="${step+1}"
    aria-label="${x('خطوات البداية','Getting started steps')}">${ONB_STEPS.map((_,i)=>`<i data-step="${i===step?'current':i<step?'done':'next'}" aria-hidden="true"></i>`).join('')}</div>
   <form class="onb-form" onsubmit="onbMove(1);return false">
    <h1 id="onb-title" tabindex="-1">${studioLabel(ONB_STEPS[step])}</h1>
    ${render(draft)}
    <div class="onb-buttons">
     <button type="submit" class="onb-primary">${step===ONB_STEPS.length-1?x('ادخل عالمي','Enter my world'):x('التالي','Next')}</button>
     ${siteBack('onbMove(-1)','','onb-back')}
     ${step<ONB_STEPS.length-1?`<button type="button" class="onb-skip" onclick="onbFinish()">${x('ابدأ الآن','Start now')}</button>`:''}
    </div>
   </form>
  </div>
 </section>`;
}
