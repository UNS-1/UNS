(async()=>{
const el=id=>document.getElementById(id),query=new URLSearchParams(location.search);
const code=query.get('code'),failed=query.has('error')||location.hash.includes('error=');
const verifierKey='uns-reset-v1-code-verifier';
const flow=query.get('sb_flow_id');
const validFlow=flow&&/^[a-f0-9]{32}$/.test(flow);
const pendingKey='uns-recovery-sent';
const clean=()=>history.replaceState(null,'',location.pathname);
const again=el('again');
function notice(title,info){
 el('request').hidden=true;el('title').textContent=title;el('info').textContent=info;
 again.hidden=false;
}
function requestForm(){
 clean();again.hidden=true;el('request').hidden=false;el('err').textContent='';
 el('title').textContent='استعادة حسابك';
 el('info').textContent='أدخل إيميل حساب أُنس. بعد وصول الرسالة، افتح الرابط في نفس المتصفح وعلى نفس الجهاز.';
}
again.onclick=requestForm;
try{localStorage.getItem(verifierKey);sessionStorage.getItem(pendingKey)}catch{
 el('info').textContent='فعّل تخزين بيانات الموقع وافتح الصفحة في المتصفح العادي قبل طلب الاستعادة.';return
}
const missing=code&&!failed&&!localStorage.getItem(validFlow?'uns-reset-v1-flow-'+flow+'-code-verifier':verifierKey);
if(missing){
 // Keep only the short-lived PKCE callback for "Open in browser" in mail apps.
 const url=new URL(location.pathname,location.origin);url.searchParams.set('code',code);
 if(validFlow)url.searchParams.set('sb_flow_id',flow);
 history.replaceState(null,'',url.href);
 notice('افتح الرابط في المتصفح الأصلي','هذا المتصفح لا يحتوي على طلب الاستعادة. إذا كنت داخل تطبيق البريد، اختر «فتح في المتصفح» الآن واختر المتصفح الذي طلبت منه الرسالة على نفس الجهاز. لا ترسل الرابط لأحد.');
 return;
}
clean();
if(query.has('team'))sessionStorage.setItem('uns-recovery-target','inbox');
else if(!code&&!failed)sessionStorage.removeItem('uns-recovery-target');
if(sessionStorage.getItem('uns-recovery-target')==='inbox'){
 el('other').href='app.html';el('other').textContent='حسابات الأهل والتمريض';el('back').href='inbox.html';el('back').textContent='العودة لصندوق الفريق';
}
const config=window.UNS_MAIL_CONFIG;
if(!config||!window.supabase){el('err').textContent='تعذّر تحميل خدمة الحسابات. أعد فتح الصفحة.';el('request').hidden=el('alternative').hidden=true;return}
const memory=new Map();const db=supabase.createClient(config.url,config.key,{auth:{
 storageKey:'uns-reset-v1',flowType:'pkce',detectSessionInUrl:false,autoRefreshToken:false,
 storage:{getItem:k=>k.endsWith('-code-verifier')?localStorage.getItem(k):memory.get(k)??null,
 setItem:(k,v)=>{if(k.endsWith('-code-verifier'))localStorage.setItem(k,v);else memory.set(k,v)},
 removeItem:k=>{memory.delete(k);localStorage.removeItem(k)}}
}});
const email=()=>el('email').value.trim();
let busy=false;
async function run(fn){
 if(busy)return;busy=true;el('err').textContent='';
 const buttons=document.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{await fn()}catch(e){
 if(e.code==='over_email_send_rate_limit'||(e.status===429&&!el('request').hidden)){
  notice('تعذّر إرسال رسالة أخرى','بلغت خدمة البريد حدّ الإرسال. إذا وصلك رابط جديد ولم تفتحه، استخدمه في نفس المتصفح. وإلا انتظر حتى ساعة قبل إعادة الطلب.');
  return;
 }
 el('err').textContent=e.status===429?'محاولات كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى.':e.code==='email_address_not_authorized'?'خدمة البريد الحالية لا تدعم إرسال الرسالة لهذا العنوان. تواصل مع فريق أُنس.':

 ['weak_password','same_password'].includes(e.code)?'اختر كلمة مرور أقوى ومختلفة.':
 e.code==='insufficient_aal'?'يلزم التحقّق بخطوتين. تواصل مع مسؤول الحسابات.':
 e.message==='link'?'تعذّر التحقق من الرابط. افتح أحدث رابط في المتصفح الذي طلبته منه، أو اطلب رسالة جديدة.':
 e.code==='otp_expired'?'انتهت صلاحية الرمز أو أنه غير صحيح.':'تعذّر إتمام الطلب. تحقّق من الاتصال وحاول مجددًا.';
 }finally{buttons.forEach(b=>b.disabled=false);busy=false}
}
function enter(result){
 if(result.error||!result.data?.session){if(result.error?.code==='otp_expired')throw result.error;throw Error('link')}
 again.hidden=true;localStorage.removeItem(pendingKey);el('request').hidden=el('alternative').hidden=true;el('otp').value='';
 el('title').textContent='اختر كلمة مرور جديدة';el('info').textContent='استخدم كلمة مرور خاصة بأُنس ولا تشاركها مع أحد.';
 el('save').hidden=false;el('pw').focus();
}
function submit(id,fn){el(id).onsubmit=e=>{e.preventDefault();run(fn)}}
submit('request',async()=>{
 const key='uns-reset-v1-code-verifier',previous=localStorage.getItem(key);
 try{
 const {error}=await db.auth.resetPasswordForEmail(email(),{redirectTo:'https://uns-1.github.io/UNS/recovery.html'});
 if(error)throw error;
 }catch(err){if(previous&&!localStorage.getItem(key))localStorage.setItem(key,previous);throw err}
 localStorage.setItem(pendingKey,String(Date.now()));waiting();
});
function waiting(){
 notice('افتح بريدك الإلكتروني','إذا كان الإيميل مسجّلًا، ستصلك رسالة بعنوان Reset your password. افتح البريد في تبويب آخر بنفس المتصفح، ثم اضغط Reset password مرة واحدة. لا تشارك الرابط.');
 const wait=60000-(Date.now()-Number(localStorage.getItem(pendingKey)));
 if(wait>0){again.hidden=true;setTimeout(()=>{if(el('save').hidden&&el('request').hidden)again.hidden=false},Math.min(wait,60000))}
}
submit('verify',async()=>{
 if(!el('email').reportValidity())return;
 const token=el('otp').value.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
 if(!/^\d{6,10}$/.test(token)){el('err').textContent='أدخل أرقام الرمز المؤقت فقط.';return}
 enter(await db.auth.verifyOtp({email:email(),token,type:'recovery'}));
});
submit('save',async()=>{
 if(el('pw').value!==el('confirmPw').value){el('err').textContent='كلمتا المرور مختلفتان.';return}
 const {error}=await db.auth.updateUser({password:el('pw').value});
 if(error)throw error;
 el('save').reset();el('save').hidden=true;
 el('title').textContent='تم تغيير كلمة المرور';el('info').textContent='ارجع لتسجيل الدخول بكلمة المرور الجديدة.';
 sessionStorage.removeItem('uns-recovery-target');await db.auth.signOut({scope:'local'});
});
if(failed){
 notice('رابط الاستعادة غير صالح','قد يكون الرابط انتهى أو فُتح من قبل. اطلب رسالة جديدة بعد انتهاء مهلة الإرسال.');
}else if(code){
 el('title').textContent='نتحقّق من الرابط';el('info').textContent='اترك الصفحة مفتوحة للحظات…';
 await run(async()=>enter(await db.auth.exchangeCodeForSession(code,validFlow?{flowId:flow}:undefined)));
 if(el('save').hidden)notice('لم تكتمل الاستعادة','لم تتغيّر كلمة المرور.');
}else if(Date.now()-Number(localStorage.getItem(pendingKey))<60000)waiting();
else requestForm();
})();
