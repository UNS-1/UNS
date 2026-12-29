const GA=(()=>{
 const x=(a,b)=>studioWords(a,b), el=id=>document.getElementById(id);
 const errors={
 invalid:['الكود غير صالح أو انتهى أو استُخدم. اطلبوا كودًا جديدًا من فريق الرعاية.','Invalid, expired or used code. Request a new one from the care team.'],
 closed:['انتهت صلاحية الدخول. تواصلوا مع فريق الرعاية.','Access ended. Contact the care team.'],
 slow:['محاولات كثيرة. انتظروا دقيقة.','Too many attempts. Wait a minute.'],
 duplicate:['هذا الاسم موجود. اختاروا استبدال الكود أو اسمًا مختلفًا.','Label in use. Replace the code or choose a different label.'],
 staff:['انتهت معاينة الكادر. أعيدوا فتحها.','Staff preview expired. Reopen it.'],
 network:['تعذّر التحقق من الاتصال. حاولوا مجددًا.','Connection failed. Please retry.'],
 pass:['تعذّر استخدام مفتاح الدخول. افتحوا الموقع في المتصفح مباشرة أو استخدموا كودًا جديدًا.','Passkey unavailable. Open directly in your browser or use a fresh code.']
 };
 async function api(op,data={}){
  const r=await fetch(UNS_CONFIG.url+'/functions/v1/uns-guardian',{method:'POST',headers:{apikey:UNS_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify({op,...data}),cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw 'network';
  const res=await r.json();
  if(res.error)throw res.error;
  return res;
 }
 function fail(e){if(el('ga-error'))el('ga-error').textContent=x(...(errors[e]||errors.network))}
 function gate(){
  if(window.guardianMode)return '<p role="status">'+x('نتحقق من صلاحية الدخول…','Checking access…')+'</p>';
  return `<section class="family-garden ga-entry">
   <div class="family-cover"><div>${siteBack('welcomeFirst()')}<h1 id="work-title">${gardenAreaLabels().care}</h1>
   <p>${x('كل ما يساعدكم على مرافقة طفلكم في يومه، في مكان واحد.','Everything you need to be part of your child’s day, in one place.')}</p>${guideCard('family')}</div>
   <img src="family-art/window.webp" width="900" height="600" alt=""></div>
   <section class="ga-access family-sheet">
   <details ${window.guardianCode||location.search.includes('ended=1')?'open':''}><summary>${x('فتح ملف طفلي','Open my child’s file')}</summary>
   <form class="ga-form" onsubmit="GA.enter(this);return false">

    <label for="fcode">${x('كود ولي الأمر من فريق الرعاية','Your personal code from the care team')}</label>
    <div class="ga-input"><input id="fcode" value="${window.guardianCode||''}" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required maxlength="18"><button type="button" onclick="pasteTo('fcode',this)">${t('paste')}</button></div>
    <label class="ga-consent"><input type="checkbox" required>${x('هذا الكود مخصّص لي وأوافق على الحفاظ على خصوصية ملف طفلي.','This code is mine and I agree to keep my child’s file private.')}</label>
    <button class="family-primary" type="submit">${x('افتح ملف طفلي','Open my child’s file')}</button>
    ${window.PublicKeyCredential?`<button type="button" onclick="GA.pass('login',this)">${x('الدخول بمفتاح محفوظ','Use a saved passkey')}</button>`:''}
    <p id="ga-error" role="alert">${location.search.includes('ended=1')?x(...errors.closed):''}</p>
    <details><summary>${x('أين أجد الكود؟','Where do I get a code?')}</summary><p>${x('اطلبوا كودًا خاصًا من الكادر الصحي. استخدموه خلال ١٥ دقيقة ولمرة واحدة. لا تشاركوه مع أحد.','Ask staff for your own code. Use it once within 15 minutes. Keep it private.')}</p></details>
   </form></details></section>
   <nav class="ga-links"><button type="button" onclick="familyDemoSignIn()">${x('جرّب اللوحة','Try the dashboard')}</button>
    <button type="button" onclick="go('handbook')">${x('كيف أساند طفلي؟','How can I support my child?')}</button></nav></section>`;
 }
 function open(r){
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
   if(r.saved){saved=true;R()}else open(r)
  }catch(e){fail(e==='closed'?e:'pass')}finally{b.disabled=false}
 }
 function sessionPanel(){
  return `<div class="ga-session"><p>${x('جلسة لمدة ٣٠ دقيقة · تبقى الأنشطة على هذا الجهاز خلال الجلسة فقط','30-minute session · Activities stay on this device for this session only')}</p>
  ${saved?x('مفتاح الدخول محفوظ ✓','Passkey saved ✓'):`<p>${x('للعودة من دون كود جديد، احفظوا مفتاح دخول على جهازكم الشخصي فقط.','Save a passkey on a personal device to return without a new code.')}</p><button onclick="GA.pass('save',this)">${x('حفظ مفتاح الدخول','Save passkey')}</button>`}
  <p id="ga-error" role="alert"></p></div>`;
 }
 async function logout(ended=false){
  if(closing)return;
  closing=true;
  const k=key();sessionStorage.removeItem('ga-session');
  document.body.replaceChildren();
  if(k)fetch(UNS_CONFIG.url+'/functions/v1/uns-guardian',{method:'POST',headers:{apikey:UNS_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify({op:'logout',key:k}),keepalive:true}).catch(()=>{});
  location.replace((ended?'?ended=1':'?v=family38')+'#care');
 }
 async function check(){
  if(closing)return;
  try{
   const r=await api('check',{key:key()||''});
   if(closing)return;
   if(!r.child||!r.name)throw Error();
   if(!GA.child){
    GA.child=r.child;saved=r.saved;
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
 return {gate,enter,pass,check,logout,sessionPanel};
})();
