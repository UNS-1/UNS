(async()=>{
const el=id=>document.getElementById(id),query=new URLSearchParams(location.search);
const code=query.get('code'),failed=query.has('error')||location.hash.includes('error=');
history.replaceState(null,'',location.pathname);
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
 el('err').textContent=e.code==='email_address_not_authorized'?'خدمة البريد الحالية لا تدعم إرسال الرسالة لهذا العنوان. تواصل مع فريق أُنس.':
 e.code==='over_email_send_rate_limit'?'وصل الموقع إلى حد إرسال الرسائل. انتظر حتى ساعة قبل طلب رسالة أخرى.':e.status===429?'محاولات كثيرة. انتظر قبل طلب رسالة أخرى.':
 ['weak_password','same_password'].includes(e.code)?'اختر كلمة مرور أقوى ومختلفة.':
 e.code==='insufficient_aal'?'يلزم التحقّق بخطوتين. تواصل مع مسؤول الحسابات.':
 e.message==='link'?'تعذّر التحقق من الرابط. افتح أحدث رابط في المتصفح الذي طلبته منه، أو اطلب رسالة جديدة.':
 e.code==='otp_expired'?'انتهت صلاحية الرمز أو أنه غير صحيح.':'تعذّر إتمام الطلب. تحقّق من الاتصال وحاول مجددًا.';
 }finally{buttons.forEach(b=>b.disabled=false);busy=false}
}
function enter(result){
 if(result.error||!result.data?.session){if(result.error?.code==='otp_expired')throw result.error;throw Error('link')}
 el('request').hidden=el('alternative').hidden=true;el('otp').value='';
 el('title').textContent='اختر كلمة مرور جديدة';el('info').textContent='استخدم كلمة مرور خاصة بأُنس ولا تشاركها مع أحد.';
 el('save').hidden=false;el('pw').focus();
}
function submit(id,fn){el(id).onsubmit=e=>{e.preventDefault();run(fn)}}
submit('request',async()=>{
 const key='uns-reset-v1-code-verifier',previous=localStorage.getItem(key);
 try{
 const {error}=await db.auth.resetPasswordForEmail(email(),{redirectTo:'https://uns-1.github.io/UNS/recovery.html'});
 if(error)throw error;
 }catch(err){if(previous)localStorage.setItem(key,previous);throw err}
 el('info').textContent='إذا كان الحساب مسجّلًا، افتح أحدث رسالة. إذا كنت تستخدم Gmail، اختر فتح الرابط في المتصفح الذي طلبته منه. لا تفتح الرابط في نافذة خاصة.';
 const send=el('request').querySelector('button');send.hidden=true;
 setTimeout(()=>{send.hidden=false;send.textContent='إعادة إرسال الرسالة'},60000);
});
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
if(code||failed)await run(async()=>{if(!code||failed)throw Error('link');enter(await db.auth.exchangeCodeForSession(code))});
})();
