const GA=(()=>{
 const x=(a,b)=>studioWords(a,b), el=id=>document.getElementById(id);
 const errors={
 invalid:['الكود غير صالح أو انتهى أو استُخدم. اطلبوا كودًا جديدًا من فريق الرعاية.','Invalid, expired or used code. Request a new one from the care team.'],
 closed:['انتهت صلاحية الدخول. تواصلوا مع فريق الرعاية.','Access ended. Contact the care team.'],
 slow:['محاولات كثيرة. انتظروا دقيقة.','Too many attempts. Wait a minute.'],
 duplicate:['هذا الاسم موجود. اختاروا استبدال الكود أو اسمًا مختلفًا.','Label in use. Replace the code or choose a different label.'],
 staff:['انتهت معاينة الكادر. أعيدوا فتحها.','Staff preview expired. Reopen it.'],
 network:['تعذّر التحقق من الاتصال. حاولوا مجددًا.','Connection failed. Please retry.'],
 pass:['لم يكتمل التحقق من الجهاز. حاولوا مرة أخرى أو اطلبوا كودًا جديدًا من فريق الرعاية.','Device verification did not finish. Try again or request a new code from the care team.']
 };
 async function api(op,data={}){
  if(op==='redeem'&&data.code.startsWith('DEMO')&&data.consent)return Trial39.redeem(data.code);
  if(op==='check'&&data.key?.startsWith('trial-'))return Trial39.check(data.key);
  const r=await fetch(UNS_CONFIG.url+'/functions/v1/uns-guardian',{method:'POST',headers:{apikey:UNS_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify({op,...data}),cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw 'network';
  const res=await r.json();
  if(res.error)throw res.error;
  return res;
 }
 function fail(e){if(el('ga-error'))el('ga-error').textContent=x(...(errors[e]||errors.network))}
 let autoPrompted=false;
 function gate(){
  if(window.guardianMode)return '<p role="status">'+x('نتحقق من صلاحية الدخول…','Checking access…')+'</p>';
  if(!autoPrompted&&(window.guardianCode||new URLSearchParams(location.search).get('ended')==='1')){
   setTimeout(()=>{
    if(autoPrompted||!el('ga-login'))return;
    autoPrompted=true;
    prompt();
   },0);
  }
  return `<section class="family-garden ga-entry" aria-labelledby="work-title">
   <div class="parents-intro">
    <div class="parents-copy">
     ${siteBack('welcomeFirst()')}
     <h1 id="work-title">${gardenAreaLabels().care}</h1>
     <p>${x('تابعوا يوم طفلكم، واختاروا معًا أنشطة تناسب طاقته.','Follow your child’s day and choose activities together at their pace.')}</p>
     ${guideCard('family')}
     <div class="parents-actions">
      <button type="button" class="family-primary" aria-haspopup="dialog" aria-controls="ga-login" onclick="GA.prompt()">
       <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/></svg>
       ${x('فتح ملف طفلي','Open my child’s file')}</button>
      <button type="button" onclick="familyDemoSignIn()">${x('جرّب اللوحة','Try the dashboard')}</button>
     </div>
    </div>
    <img class="parents-illustration" src="family-art/window.webp" width="1050" height="700" alt="" fetchpriority="high">
   </div>
   <nav class="parents-guides" aria-label="${x('أدلّة الأهل','Parent guides')}">
    ${familyGroupCard(FAMILY_GROUPS[3])}
   </nav>
   <dialog id="ga-login" aria-labelledby="ga-login-heading">
    <div class="parents-heading"><h2 id="ga-login-heading">${x('فتح ملف طفلي','Open my child’s file')}</h2>
    <button type="button" aria-label="${x('إغلاق','Close')}" onclick="this.closest('dialog').close()">×</button></div>
    <form class="ga-form" onsubmit="GA.enter(this);return false">
    <label for="fcode">${x('كود ولي الأمر من فريق الرعاية','Your personal code from the care team')}</label>
    <div class="ga-input"><input id="fcode" value="${window.guardianCode||''}" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required maxlength="18"><button type="button" onclick="pasteTo('fcode',this)">${t('paste')}</button></div>
    <label class="ga-consent"><input type="checkbox" required>${x('هذا الكود مخصّص لي وأوافق على الحفاظ على خصوصية ملف طفلي.','This code is mine and I agree to keep my child’s file private.')}</label>
    <button class="family-primary" type="submit">${x('افتح ملف طفلي','Open my child’s file')}</button>
    ${window.PublicKeyCredential&&Trial39.hasKey()&&!window.guardianCode?`<button type="button" onclick="GA.pass('login',this)">${x('الدخول ببصمة الجهاز أو رمز قفله','Use device unlock')}</button>`:''}
    <p id="ga-error" role="alert">${location.search.includes('ended=1')?x(...errors.closed):''}</p>
    <details><summary>${x('أين أجد الكود؟','Where do I get a code?')}</summary><p>${x('اطلبوا كودًا خاصًا من الكادر الصحي. استخدموه خلال ١٥ دقيقة ولمرة واحدة. لا تشاركوه مع أحد.','Ask staff for your own code. Use it once within 15 minutes. Keep it private.')}</p></details>
    </form>
   </dialog>
  </section>`;
 }
 function prompt(){
  const dialog=el('ga-login');
  if(!dialog||dialog.open)return;
  autoPrompted=true;
  dialog.addEventListener('close',()=>{
   window.guardianCode=null;
   dialog.querySelector('form')?.reset();
   const field=dialog.querySelector('#fcode');
   if(field){field.defaultValue='';field.value=''}
   const url=new URL(location.href);
   if(url.searchParams.get('ended')==='1'){
    url.searchParams.delete('ended');
    history.replaceState(history.state,'',url);
   }
  },{once:true});
  dialog.showModal();
 }
 function open(r){
  if(!r.key)throw 'invalid';
  sessionStorage.setItem('ga-session',r.key);
  location.replace('?linked=1#care');
 }
 async function enter(form){
  const b=form.querySelector('[type=submit]');b.disabled=true;
  try{open(await api('redeem',{code:el('fcode').value.toUpperCase().replace(/[-\s]/g,''),consent:form.querySelector('input[type=checkbox]').checked}))}
  catch(e){fail(e);b.disabled=false}
 }
 const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const key=()=>sessionStorage.getItem('ga-session');
 let saved=false,closing=false;
 async function pass(op,b){
  b.disabled=true;
  try{
   const {options,ticket}=await api(op,{key:key()||''}), pk=options.publicKey;
   pk.challenge=decode(pk.challenge);
   if(pk.user)pk.user.id=decode(pk.user.id);
   const c=await navigator.credentials[op==='save'?'create':'get']({publicKey:pk});
   const response={id:c.id,rawId:encode(c.rawId),type:c.type,response:{}};
   for(const field of ['clientDataJSON','attestationObject','authenticatorData','signature','userHandle'])if(c.response[field])response.response[field]=encode(c.response[field]);
   const r=await api(op+'Finish',{key:key()||'',ticket,response});
   Trial39.remember();if(r.saved){saved=true;R()}else open(r)
  }catch(e){if(op==='save'&&el('ga-error'))el('ga-error').textContent=x('لم يتم تفعيل الدخول بالجهاز. جلستكم الحالية ما زالت مفتوحة.','Device unlock was not enabled. Your session is still open.');else fail(e==='closed'?e:'pass')}finally{b.disabled=false}
 }
 function sessionPanel(){
  if(key()?.startsWith('trial-'))return '<p>'+x('هذه تجربة بملف خيالي.','This is a fictional sample file.')+'</p>';
  return `<div class="ga-session"><button type="button" onclick="go('home')">${x('فتح مساحة الطفل','Open child space')}</button><p>${x('جلسة لمدة ٣٠ دقيقة · البلاغات المرسلة للكادر تُحفظ في الملف بموافقة ولي الأمر','30-minute session · Reports shared with staff are saved with guardian consent')}</p>
  ${!window.PublicKeyCredential?'':saved?x('تم تفعيل الدخول بقفل الجهاز ✓','Device unlock enabled ✓'):`<p>${x('اختياري على جهازكم الشخصي فقط. فعّلوا الدخول بالبصمة أو رمز قفل الجهاز للعودة من دون كود جديد.','Save a passkey on a personal device to return without a new code.')}</p><button onclick="GA.pass('save',this)">${x('تفعيل الدخول بقفل الجهاز','Enable device unlock')}</button>`}
  <p id="ga-error" role="alert"></p></div>`;
 }
 async function logout(ended=false){
  if(closing)return;
  closing=true;
  const k=key();sessionStorage.removeItem('ga-session');
  document.body.replaceChildren();
  if(k?.startsWith('trial-')){try{Trial39.exit(k)}catch{}}else if(k)fetch(UNS_CONFIG.url+'/functions/v1/uns-guardian',{method:'POST',headers:{apikey:UNS_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify({op:'logout',key:k}),keepalive:true}).catch(()=>{});
  location.replace((ended?'?ended=1':'?v=family38')+'#care');
 }
 async function check(){
  if(closing)return;
  try{
   const r=await api('check',{key:key()||''});
   if(closing)return;
   if(!r.child||!r.name)throw Error();
   if(!GA.child){
    GA.child=r.child;saved=r.saved;if(saved)Trial39.remember();
    const p={id:r.child,name:r.name,nurseName:r.nurse,ab:r.band,used:1,compType:'fox',reports:[],wishes:[],notes:[]};
    D.pts.push(p);
    ST.cpt=p.id;ST.cok=1;ST.ct='start';ST.nick=p.name;ST.ab=p.ab;
    R();
    setInterval(()=>{if(!document.hidden)check()},5000);
    addEventListener('pagehide',()=>document.body.style.visibility='hidden');
    addEventListener('pageshow',e=>{if(e.persisted)check()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)document.body.style.visibility='hidden';else check()});
   }
   if(!document.hidden)document.body.style.visibility='';
  }catch(e){logout(true)}
 }
 return {gate,prompt,enter,pass,check,logout,sessionPanel};
})();
