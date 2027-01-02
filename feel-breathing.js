const FEEL_LUNGS_GUIDE = {
 kind:'lungs',rounds:3,
 ar:{title:'كيف تتنفّس رئتاي؟',inhale:['شهيق','خذ نَفَسًا لطيفًا من أنفك.'],exhale:['زفير','أخرج الهواء برفق، بالقدر الذي يريحك.']},
 en:{title:'How Do My Lungs Breathe?',inhale:['Breathe in','Take a gentle breath through your nose.'],exhale:['Breathe out','Let the air out gently, as far as feels comfortable.']}
};
const FEEL_BREATH_GUIDES = {
 '7-8': {
  kind:'uns',rounds:2,
  ar:{title:'تنفّس مع أُنس',inhale:['شهيق','خذ نَفَسًا لطيفًا مع أُنس.'],exhale:['زفير','أخرِج الهواء برفق مثل أُنس.']},
  en:{title:'Breathe with Uns',inhale:['Breathe in','Take a gentle breath with Uns.'],exhale:['Breathe out','Let the air out gently, like Uns.']}
 },
 '9-10':FEEL_LUNGS_GUIDE,
 '11-12':FEEL_LUNGS_GUIDE
};
const FEEL_BREATH_COUNTDOWN=3;
const FEEL_BREATH_BREAK_MS=2000;
const FEEL_BREATH_STEP_MS=4000;
const FEEL_BREATH_PHASES=['inhale','hold','exhale'];
const feelBreathGuide=()=>FEEL_BREATH_GUIDES[mmAge()]||FEEL_LUNGS_GUIDE;

const FEEL_BREATH_COPY = {
 ar: {
  back:'رجوع إلى مشاعري',start:'ابدأ التمرين',pause:'خذ استراحة',resume:'ابدأ من جديد',replay:'مرّة أخرى',end:'إنهاء',
  steps:'مراحل التنفّس',labels:['شهيق','حبس لطيف','زفير'],
  ready:['تنفّس ٤–٤–٤','خُذ شهيق ٤ عدّات وزفير ٤ عدّات. بينهما وقفة لطيفة لـ٤ عدّات إذا كانت مريحة. خُذ استراحة وتنفس طبيعيًا بأي لحظة. إذا التنفّس صعب، اطلب مساعدة فورًا.'],
  countdown:['استعدّ','تنفّس براحتك. عند انتهاء العدّ يبدأ الشهيق.'],
  hold:['حبس لطيف','توقّف لحظةً إذا كان ذلك مريحًا. إذا احتجت الهواء، تنفّس طبيعيًا.'],
  between:['استراحة قصيرة','تنفّس براحتك إلى أن يبدأ الشهيق التالي.'],
  paused:['استراحة','تنفّس طبيعيًا الآن. إذا عدت للتمرين، تبدأ من شهيق جديد.'],
  done:['انتهى التمرين','تنفّس براحتك. يمكنك الرجوع إلى مشاعري أو تكرار التمرين.'],
  tiredButton:'أنا تعبان',urgentButton:'صعب أتنفّس',progress:'عدد الأنفاس المكتملة',
  tired:['خُذ استراحة','أوقفنا التمرين. ارتح وتنفس بشكل طبيعي.'],
  urgent:['صعب أتنفّس','نادِ على الممرّض أو شخص كبير قريب منك هسّا. لا تستنّى الرد على البلاغ.']
 },
 en: {
  back:'Back to My Feelings',start:'Start exercise',pause:'Take a break',resume:'Start a new breath',replay:'Try again',end:'Finish',
  steps:'Breathing steps',labels:['Breathe in','Gentle hold','Breathe out'],
  ready:['4–4–4 breathing','Breathe in for four counts, pause gently for four if it feels comfortable, then breathe out for four. You can take a break and breathe normally anytime. If it’s hard to breathe, get help now.'],
  countdown:['Get ready','Breathe normally. Breathe in when the countdown ends.'],
  hold:['Gentle hold','Pause briefly if it feels comfortable. If you need air, breathe normally.'],
  between:['Short break','Breathe at your own pace until the next breath.'],
  paused:['Take a break','Breathe normally now. If you go back to the exercise, start with a new breath.'],
  done:['Exercise finished','Breathe at your own pace. You can go back to My Feelings or try again.'],
  tiredButton:'I feel tired',urgentButton:'It’s hard to breathe',progress:'Breaths completed',
  tired:['Take a break','The exercise has stopped. Rest and breathe normally.'],
  urgent:['It’s hard to breathe','Call a nurse or a nearby adult now. Don’t wait for a reply.']
 }
};

let feelBreathSession=null;
function feelBreathCopy(){
 const lang=ST.lang==='ar'?'ar':'en';
 return {...FEEL_BREATH_COPY[lang],...(feelBreathSession?.guide||feelBreathGuide())[lang]};
}
function feelBreathOpen(){
 if(feelBreathSession)return;
 const trigger=document.activeElement?.dataset.mk;
 feelBreathSession={phase:'ready',count:FEEL_BREATH_COUNTDOWN,round:0,
  start:performance.now(),notice:ST.f.includes('tired')?'tired':'',paused:false,timer:0,
  trigger,guide:feelBreathGuide(),olderLungs:mmAge()==='11-12'};
 mmStop();
 R();
 const title=document.getElementById('feel-breath-title');
 title?.focus({preventScroll:true});
 title?.closest('.feel-breathe')?.scrollIntoView({block:'start'});
}
function feelBreathLeave(){
 if(!feelBreathSession)return;
 clearTimeout(feelBreathSession.timer);
 feelBreathSession=null;
}
function feelBreathClose(){
 const trigger=feelBreathSession?.trigger;
 feelBreathLeave();
 R();
 if(trigger)[...document.querySelectorAll('[data-mk]')].find(el=>el.dataset.mk===trigger)?.focus();
}
function feelBreathPhase(session,phase){
 session.phase=phase;
 session.start=performance.now();
 session.paused=false;
 feelBreathMount();
 feelBreathSchedule(session);
}
function feelBreathStop(reason){
 const session=feelBreathSession;
 if(!session)return;
 if(reason==='urgent'&&!session.alert)session.alert=UNSBreathAlert.start();
 session.notice=reason;
 feelBreathPhase(session,'ready');
 document.querySelector('[data-breath-stop-message]')?.focus();
}
function feelBreathDuration(session){
 if(session.phase==='between')return FEEL_BREATH_BREAK_MS;
 if(session.phase==='countdown')return 1000;
 return FEEL_BREATH_PHASES.includes(session.phase)?FEEL_BREATH_STEP_MS:0;
}
function feelBreathAdvance(session){
 if(session.phase==='countdown'){
  session.count--;
  feelBreathPhase(session,session.count?'countdown':'inhale');
 }else if(session.phase==='between'){
  feelBreathPhase(session,'inhale');
 }else if(session.phase==='inhale'){
  feelBreathPhase(session,'hold');
 }else if(session.phase==='hold'){
  feelBreathPhase(session,'exhale');
 }else if(session.phase==='exhale'){
  session.round++;
  feelBreathPhase(session,session.round===session.guide.rounds?'done':'between');
 }
}
function feelBreathSchedule(session){
 clearTimeout(session.timer);
 const duration=feelBreathDuration(session);
 if(!duration||session.paused)return;
 const elapsed=Math.max(0,performance.now()-session.start);
 const ticking=FEEL_BREATH_PHASES.includes(session.phase);
 const remaining=Math.max(0,duration-elapsed);
 const next=ticking?Math.min(remaining,1000-elapsed%1000):remaining;
 session.timer=setTimeout(()=>{
  if(feelBreathSession!==session||session.paused)return;
  if(performance.now()-session.start>=duration)feelBreathAdvance(session);
  else{
   feelBreathMount();
   feelBreathSchedule(session);
  }
 },Math.ceil(next));
}
function feelBreathPause(session){
 if(!feelBreathDuration(session)||session.paused)return;
 clearTimeout(session.timer);
 session.paused=true;
 feelBreathMount();
}
function feelBreathToggle(){
 const session=feelBreathSession;
 if(!session||session.notice==='urgent')return;
 if(session.paused||session.phase==='ready'||session.phase==='done'){
  if(!session.paused)session.round=0;
  session.notice='';
  session.count=FEEL_BREATH_COUNTDOWN;
  feelBreathPhase(session,'countdown');
 }else{
  feelBreathPause(session);
 }
}
function feelBreathAction(session,copy){
 if(session.paused)return copy.resume;
 if(session.phase==='done')return copy.replay;
 return session.phase==='ready'?copy.start:copy.pause;
}
function feelBreathMount(){
 const panel=document.querySelector('.feel-breathe');
 const session=feelBreathSession;
 if(!panel||!session)return;
 const copy=feelBreathCopy();
 const duration=feelBreathDuration(session);
 const elapsed=Math.max(0,performance.now()-session.start);
 const active=FEEL_BREATH_PHASES.includes(session.phase)&&!session.paused;
 const stopped=session.notice==='urgent'||session.notice==='tired';
 if(panel.dataset.phase!==session.phase||!panel.style.getPropertyValue('--breath-time')){
  panel.style.setProperty('--breath-delay',`-${duration?elapsed:0}ms`);
  panel.style.setProperty('--breath-time',`${duration}ms`);
  panel.dataset.phase=session.phase;
 }
 panel.dataset.paused=String(session.paused);
 panel.dataset.reduced=String(ST.rm);
 const [phase,detail]=copy[session.notice||(session.paused?'paused':session.phase)];
 const status=panel.querySelector('[data-breath-phase-word]');
 if(status.textContent!==phase)status.textContent=phase;
 panel.querySelector('[data-breath-phase-detail]').textContent=stopped?'':detail;
 const message=panel.querySelector('[data-breath-stop-message]');
 message.hidden=!stopped;
 message.dataset.urgent=String(session.notice==='urgent');
 if(message.textContent!==(stopped?detail:''))message.textContent=stopped?detail:'';
 const delivery=panel.querySelector('[data-breath-delivery]');
 delivery.hidden=session.notice!=='urgent';
 if(!delivery.hidden&&delivery.lastStatus!==session.alert?.status){
  UNSBreathAlert.renderChild(delivery,session.alert);
  delivery.lastStatus=session.alert?.status;
 }
 const format=new Intl.NumberFormat(ST.lang==='ar'?'ar-JO':'en');
 const countdown=panel.querySelector('[data-breath-countdown]');
 countdown.hidden=session.phase!=='countdown'||session.paused;
 if(!countdown.hidden)countdown.textContent=format.format(session.count);
 const count=panel.querySelector('[data-breath-count]');
 count.hidden=!active;
 if(!count.hidden)count.textContent=`${format.format(Math.min(4,Math.floor(elapsed/1000)+1))} / ${format.format(4)}`;
 for(const step of panel.querySelectorAll('[data-breath-step]')){
  if(active&&step.dataset.breathStep===session.phase)step.setAttribute('aria-current','step');
  else step.removeAttribute('aria-current');
 }
 panel.querySelector('[data-breath-safety]').hidden=session.notice==='urgent';
 const toggle=panel.querySelector('[data-breath-toggle]');
 toggle.hidden=session.notice==='urgent';
 toggle.textContent=feelBreathAction(session,copy);
 const progress=panel.querySelector('.feel-breath-progress');
 progress.setAttribute('aria-valuenow',session.round);
 for(const [index,mark] of [...progress.children].entries()){
  mark.dataset.state=index<session.round?'complete':index===session.round&&active?'current':'waiting';
 }
}

function feelBreathScene(kind,status,olderLungs) {
 if(kind==='lungs')return `<div class="feel-breath-meadow feel-lungs-scene${olderLungs?' feel-lungs-scene-older':''}">
  ${status}
  <div class="feel-lungs-diagram" aria-hidden="true">
   <div class="feel-lungs-ring"></div>
   <img class="feel-lungs-image" src="feel-art/${olderLungs?'breath-lungs-older':'breath-lungs'}.webp" width="472" height="472" alt="" decoding="async">
   <span class="feel-lungs-air"><span>↓</span><span>↑</span></span>
  </div>
 </div>`;
 return `<div class="feel-breath-meadow">
  ${status}
  <div class="feel-breath-glow" aria-hidden="true"></div>
  <div class="feel-breath-uns" aria-hidden="true">
   <img src="feel-art/uns-breath.webp" width="512" height="512" alt="" decoding="async">
   <span class="feel-breath-mouth"></span>
  </div>
  <span class="feel-breath-wind" aria-hidden="true"></span>
  <span class="feel-breath-seed" aria-hidden="true"></span><span class="feel-breath-seed" aria-hidden="true"></span><span class="feel-breath-seed" aria-hidden="true"></span>
 </div>`;
}

function feelBreathView(){
 const copy=feelBreathCopy();
 const guide=feelBreathSession.guide;
 const icons=guide.kind==='lungs'?['↓','·','↑']:['↑','·','↓'];
 const status=`<h2 class="feel-breath-stage-label" data-breath-phase-word role="status" aria-atomic="true"></h2>
  <strong class="feel-breath-countdown" data-breath-countdown aria-hidden="true" hidden></strong>
  <span class="feel-breath-count" data-breath-count dir="ltr" aria-hidden="true" hidden></span>`;
 return `<section class="feel-mirror feel-breathe" data-breath-kind="${guide.kind}" aria-labelledby="feel-breath-title">
  <div class="feel-breath-top">
   ${siteBack('feelBreathClose()',copy.back)}
   <h1 id="feel-breath-title" tabindex="-1">${copy.title}</h1>
  </div>
  <div class="feel-breath-layout">
   ${feelBreathScene(guide.kind,status,feelBreathSession.olderLungs)}
   <div class="feel-breath-panel">
    <div class="feel-breath-prompt"><p data-breath-phase-detail></p>
     <p class="feel-breath-stop-message" data-breath-stop-message tabindex="-1" role="status" hidden></p>
     <div class="breath-delivery" data-breath-delivery aria-live="polite" hidden></div>
    </div>
    <ol class="feel-breath-steps" aria-label="${copy.steps}">
     ${FEEL_BREATH_PHASES.map((phase,i)=>`<li data-breath-step="${phase}"><span aria-hidden="true">${icons[i]}</span>${copy.labels[i]}</li>`).join('')}
    </ol>
    <div class="feel-breath-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${guide.rounds}" aria-label="${copy.progress}">
     ${'<span></span>'.repeat(guide.rounds)}
    </div>
    <div class="feel-breath-actions">
     <button type="button" class="feel-breath-start" data-breath-toggle onclick="feelBreathToggle()"></button>
     <button type="button" onclick="feelBreathClose()">${copy.end}</button>
    </div>
    <div class="feel-breath-actions feel-breath-safety" data-breath-safety>
     <button type="button" onclick="feelBreathStop('tired')">${copy.tiredButton}</button>
     <button type="button" onclick="feelBreathStop('urgent')">${copy.urgentButton}</button>
    </div>
   </div>
  </div>
 </section>`;
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&feelBreathSession)feelBreathPause(feelBreathSession);
});
