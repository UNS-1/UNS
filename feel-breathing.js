const FEEL_LUNGS_GUIDE = {
 kind:'lungs',autoStart:true,rounds:3,ms:{inhale:2800,exhale:3000},
 ar:{title:'كيف تتنفّس رئتاي؟',inhale:['شهيق · تتّسع الرئتان','خذ نَفَسًا لطيفًا من أنفك.'],exhale:['زفير · تصغر الرئتان','أخرج الهواء برفق، بالقدر الذي يريحك.']},
 en:{title:'How Do My Lungs Breathe?',inhale:['Breathe in · Lungs expand','Take a gentle breath through your nose.'],exhale:['Breathe out · Lungs settle','Gently let the air out as far as feels comfortable.']}
};
const FEEL_BREATH_GUIDES = {
 '7-8': {
  kind:'uns',rounds:2,ms:{inhale:2500,exhale:3200},
  ar:{title:'تنفّس مع أُنس',ready:['هل أنت مستعد؟','يكبر أُنس مع الشهيق، ثم يصغر وهو ينفخ الهواء.'],inhale:['شهيق','خذ نَفَسًا من أنفك مع أُنس.'],exhale:['زفير','أخرِج الهواء من فمك مثل أُنس.']},
  en:{title:'Breathe with Uns',ready:['Ready?','Uns grows as he breathes in, then shrinks as he blows the air out.'],inhale:['Breathe in','Breathe in through your nose with Uns.'],exhale:['Breathe out','Let the air out through your mouth like Uns.']}
 },
 '9-10':FEEL_LUNGS_GUIDE,
 '11-12':FEEL_LUNGS_GUIDE
};
const FEEL_BREATH_COUNTDOWN=3;
const FEEL_BREATH_BREAK_MS=2000;
const feelBreathGuide = () => FEEL_BREATH_GUIDES[mmAge()]||FEEL_BREATH_GUIDES['9-10'];

const FEEL_BREATH_COPY = {
 ar: {
  back:'رجوع إلى مشاعري', start:'ابدأ التنفّس', pause:'إيقاف مؤقت', resume:'متابعة', replay:'مرّة أخرى', end:'إنهاء',
  labels:['شهيق','زفير'], steps:'مراحل التنفّس', countdown:['استعدّ','عند انتهاء العدّ يبدأ الشهيق.'], between:['استراحة قصيرة','تنفّس براحتك إلى أن يبدأ الشهيق التالي.'], paused:['استراحة','خذ وقتك. تابع عندما تكون مستعدًا.'],
  done:['انتهى التمرين','يمكنك الرجوع إلى مشاعري أو تكرار التمرين.'], progress:'عدد الأنفاس المكتملة'
 },
 en: {
  back:'Back to My Feelings', start:'Start breathing', pause:'Pause', resume:'Resume', replay:'Try again', end:'Finish',
  labels:['Breathe in','Breathe out'], steps:'Breathing steps', countdown:['Get ready','Breathe in when the countdown ends.'], between:['Short break','Breathe at your own pace until the next breath.'], paused:['Pause','Take your time. Continue when you are ready.'],
  done:['Exercise finished','You can go back to My Feelings or try again.'], progress:'Breaths completed'
 }
};

let feelBreathSession = null;
function feelBreathCopy(){
 const lang=ST.lang==='ar'?'ar':'en';
 return {...FEEL_BREATH_COPY[lang],...(feelBreathSession?.guide||feelBreathGuide())[lang]};
}

function feelBreathOpen() {
 if(feelBreathSession) return;
 const trigger=document.activeElement?.dataset.mk;
 const guide=feelBreathGuide();
 feelBreathSession={phase:guide.autoStart?'countdown':'ready',count:FEEL_BREATH_COUNTDOWN,round:0,start:performance.now(),elapsed:0,paused:false,timer:0,trigger,guide,olderLungs:mmAge()==='11-12'};
 mmStop();
 R();
 feelBreathSchedule(feelBreathSession);
 const title=document.getElementById('feel-breath-title');
 title?.focus({preventScroll:true});
 title?.closest('.feel-breathe')?.scrollIntoView({block:'start'});
}

function feelBreathLeave() {
 if(!feelBreathSession)return;
 clearTimeout(feelBreathSession.timer);
 feelBreathSession=null;
}

function feelBreathClose() {
 const trigger=feelBreathSession?.trigger;
 feelBreathLeave();
 R();
 if(trigger)[...document.querySelectorAll('[data-mk]')].find(el=>el.dataset.mk===trigger)?.focus();
}

function feelBreathPhase(session,phase) {
 session.phase=phase;
 session.start=performance.now();
 session.elapsed=0;
 session.paused=false;
 feelBreathMount();
 feelBreathSchedule(session);
}

function feelBreathDuration(session){
 if(session.phase==='between')return FEEL_BREATH_BREAK_MS;
 return session.phase==='countdown'?1000:session.guide.ms[session.phase];
}

function feelBreathAdvance(session) {
 if(session.phase==='countdown'){
  session.count--;
  feelBreathPhase(session,session.count?'countdown':'inhale');
 }else if(session.phase==='between'){
  feelBreathPhase(session,'inhale');
 }else if(session.phase==='inhale'){
  feelBreathPhase(session,'exhale');
 }else if(session.phase==='exhale'){
  session.round++;
  feelBreathPhase(session,session.round===session.guide.rounds?'done':'between');
 }
}

function feelBreathSchedule(session) {
 clearTimeout(session.timer);
 const duration=feelBreathDuration(session);
 if(!duration||session.paused)return;
 const remaining=Math.max(0,duration-(performance.now()-session.start));
 session.timer=setTimeout(()=>{
  if(feelBreathSession===session&&!session.paused)feelBreathAdvance(session);
 },remaining);
}

function feelBreathPause(session) {
 if(!feelBreathDuration(session)||session.paused)return;
 clearTimeout(session.timer);
 session.elapsed=performance.now()-session.start;
 session.paused=true;
 feelBreathMount();
}

function feelBreathToggle() {
 const session=feelBreathSession;
 if(!session)return;
 if(session.paused){
  session.start=performance.now()-session.elapsed;
  session.paused=false;
  feelBreathMount();
  feelBreathSchedule(session);
 }else if(session.phase==='ready'||session.phase==='done'){
  session.round=0;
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

function feelBreathMount() {
 const panel=document.querySelector('.feel-breathe');
 const session=feelBreathSession;
 if(!panel||!session)return;
 const copy=feelBreathCopy();
 const duration=feelBreathDuration(session);
 const active=session.phase==='inhale'||session.phase==='exhale';
 if(panel.dataset.phase!==session.phase||!panel.style.getPropertyValue('--breath-time')){
  const elapsed=duration?(session.paused?session.elapsed:performance.now()-session.start):0;
  panel.style.setProperty('--breath-delay',`-${Math.max(0,elapsed)}ms`);
  panel.style.setProperty('--breath-time',`${duration||0}ms`);
  panel.dataset.phase=session.phase;
 }
 panel.dataset.paused=String(session.paused);
 panel.dataset.reduced=String(ST.rm);
 const [phase,detail]=copy[session.paused?'paused':session.phase];
 const status=panel.querySelector('[data-breath-phase-word]');
 if(status.textContent!==phase)status.textContent=phase;
 panel.querySelector('[data-breath-phase-detail]').textContent=detail;
 const countdown=panel.querySelector('[data-breath-countdown]');
 countdown.hidden=session.phase!=='countdown';
 if(session.phase==='countdown'){
  const number=new Intl.NumberFormat(ST.lang==='ar'?'ar-JO':'en').format(session.count);
  if(countdown.textContent!==number)countdown.textContent=number;
 }
 for(const step of panel.querySelectorAll('[data-breath-step]')){
  if(step.dataset.breathStep===session.phase&&!session.paused)step.setAttribute('aria-current','step');
  else step.removeAttribute('aria-current');
 }
 panel.querySelector('[data-breath-toggle]').textContent=feelBreathAction(session,copy);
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

function feelBreathView() {
 const copy=feelBreathCopy();
 const guide=feelBreathSession.guide;
 const status=`<h2 class="feel-breath-stage-label" data-breath-phase-word role="status" aria-live="polite" aria-atomic="true"></h2>
  <strong class="feel-breath-countdown" data-breath-countdown role="status" aria-live="polite" aria-atomic="true" hidden></strong>`;
 return `<section class="feel-mirror feel-breathe" data-breath-kind="${guide.kind}" aria-labelledby="feel-breath-title">
  <div class="feel-breath-top">
   <button type="button" onclick="feelBreathClose()">${copy.back}</button>
   <h1 id="feel-breath-title" tabindex="-1">${copy.title}</h1>
  </div>
  <div class="feel-breath-layout">
   ${feelBreathScene(guide.kind,status,feelBreathSession.olderLungs)}
   <div class="feel-breath-panel">
    <div class="feel-breath-prompt"><p data-breath-phase-detail></p></div>
    <ol class="feel-breath-steps" aria-label="${copy.steps}">
     <li data-breath-step="inhale"><span aria-hidden="true">${guide.kind==='lungs'?'↓':'↑'}</span>${copy.labels[0]}</li>
     <li data-breath-step="exhale"><span aria-hidden="true">${guide.kind==='lungs'?'↑':'↓'}</span>${copy.labels[1]}</li>
    </ol>
    <div class="feel-breath-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${guide.rounds}" aria-label="${copy.progress}">
     ${'<span></span>'.repeat(guide.rounds)}
    </div>
    <div class="feel-breath-actions">
     <button type="button" class="feel-breath-start" data-breath-toggle onclick="feelBreathToggle()"></button>
     <button type="button" onclick="feelBreathClose()">${copy.end}</button>
    </div>
   </div>
  </div>
 </section>`;
}

document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&feelBreathSession)feelBreathPause(feelBreathSession);
});
