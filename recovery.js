(async()=>{
const el=id=>document.getElementById(id), q=new URLSearchParams(location.search), code=q.get('code'), flow=q.get('sb_flow_id');
const validFlow=/^[a-f0-9]{32}$/i.test(flow||''), failed=q.has('error')||location.hash.includes('error=');
const pending='uns-recovery-sent',key='uns-reset-v1', verifier=key+'-code-verifier';
const clean=()=>history.replaceState(null,'',location.pathname);
const copy={
 emailLabel:['بريد الحساب الإلكتروني','Account email'],send:['أرسل رابط الاستعادة','Send reset link'],again:['طلب رابط جديد','Request a new link'],
 useCode:['وصلني رمز رقمي في الإيميل','My email contains a numeric code'],codeLabel:['رمز الرسالة','Email code'],check:['تحقّق من الرمز','Verify email code'],
 factorLabel:['رمز تطبيق المصادقة','Authenticator app code'],validate:['تأكيد هويتي','Verify my identity'],
 newLabel:['كلمة مرور جديدة (١٢ خانة على الأقل)','New password (at least 12 characters)'],confirmLabel:['تأكيد كلمة المرور','Confirm password'],submitPw:['احفظ كلمة المرور','Save password'],
 teamTitle:['تدخل بمعرّف فريق أُنس؟','Using an UNS team ID?'],teamHelp:['رابط البريد يخصّ الحسابات المسجّلة بإيميل. إذا كنت داخل صندوق الفريق، اختر «تغيير كلمة سري». إذا نسيتها، تواصل مع مسؤول الفريق للتحقق من هويتك.','Email recovery is for email accounts. In the team inbox, use Change my password. If locked out, contact the team administrator for identity verification.'],other:['صندوق فريق أُنس','UNS team inbox']
};
function render(){
 const en=document.documentElement.lang==='en';
 for(const [id,pair] of Object.entries(copy))el(id).textContent=pair[+en];
 document.title=(en?'Account recovery | UNS':'استعادة الحساب | أُنس');
}
document.addEventListener('uns-language',render);
function state(view,title,info,retry=false){
 for(const id of ['request','save','mfa'])el(id).hidden=id!==view;
 el('again').hidden=!retry;el('alternative').hidden=view!=='waiting';el('team').hidden=view!=='request';
 Object.assign(copy,{title,info,err:['','']});render();
}
function start(){
 clean();state('request',['استعادة كلمة المرور','Reset your password'],['أدخل البريد اللي سجّلت فيه. افتح رابط الرسالة على نفس الجهاز وفي نفس المتصفّح.','Enter your registered email. Open the link on this device in this browser.']);
}
el('again').onclick=start;
const unavailable=()=>state('', ['تعذّر فتح الاستعادة','Recovery unavailable'],['افتح الصفحة في المتصفح العادي، واسمح بتخزين بيانات الموقع وتأكد من الاتصال.','Use a regular browser, allow site storage and check your connection.']);
try{localStorage.setItem(key+'-test','1');localStorage.removeItem(key+'-test')}catch{return unavailable()}
const needsOriginalBrowser=code&&!failed&&!localStorage.getItem(validFlow?key+'-flow-'+flow+'-code-verifier':verifier);
if(!needsOriginalBrowser)clean();
const config=window.UNS_MAIL_CONFIG, memory=new Map();
if(!config||!window.supabase)return unavailable();
const auth=supabase.createClient(config.url,config.key,{auth:{storageKey:key,flowType:'pkce',detectSessionInUrl:false,autoRefreshToken:false,
 storage:{getItem:k=>k.endsWith('-code-verifier')?localStorage.getItem(k):memory.get(k)??null,
 setItem:(k,v)=>{if(k.endsWith('-code-verifier'))localStorage.setItem(k,v);else memory.set(k,v)},
 removeItem:k=>{memory.delete(k);localStorage.removeItem(k)}}}}).auth;
let factorId,busy=false,timer;
const email=()=>el('email').value.trim(), digits=id=>el(id).value.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
function waiting(){
 clearTimeout(timer);
 state('waiting',['افتح بريدك الإلكتروني','Check your email'],['إذا كان البريد مسجّلًا، افتح أحدث رسالة واضغط Reset password مرة واحدة هنا في نفس المتصفّح. إذا ما لقيتها، تفقّد البريد غير المرغوب فيه.','If registered, open the latest message and select Reset password once in this browser. Check your spam folder too.']);
 el('alternative').hidden=!email();
 timer=setTimeout(()=>{if(el('save').hidden&&el('mfa').hidden&&el('request').hidden)el('again').hidden=false},Math.max(0,60000-(Date.now()-Number(localStorage.getItem(pending)))));
}
async function run(fn){
 if(busy)return;busy=true;copy.err=['',''];render();
 const buttons=document.querySelectorAll('article button');buttons.forEach(b=>b.disabled=true);
 try{await fn()}catch(e){
 if(e.code==='over_email_send_rate_limit'||(e.status===429&&!el('request').hidden)){
 state('',['تعذّر إرسال رسالة أخرى','Email limit reached'],['بلغت خدمة البريد حدّ الإرسال. استخدم أحدث رابط غير مفتوح، أو انتظر حتى ساعة قبل طلب رابط جديد.','Use the most recent unopened link or wait up to an hour before requesting another.'],true);return}
 copy.err=e.status===429?['انتظر قليلًا قبل المحاولة مجددًا.','Please wait before trying again.']:
 e.code==='email_address_not_authorized'?['خدمة الإرسال لا تدعم هذا العنوان حاليًا. تواصل مع إدارة أُنس.','Email delivery is unavailable for this address. Contact UNS.']:
 ['weak_password','same_password'].includes(e.code)?['اختر كلمة مرور أقوى ومختلفة.','Choose a stronger, different password.']:
 e.code==='mismatch'?['كلمتا المرور مختلفتان.','Passwords do not match.']:
 !el('mfa').hidden||!el('alternative').hidden?['تعذّر تأكيد الرمز. تأكد من الأرقام والاتصال.','Code verification failed. Check your code and connection.']:
 ['تعذّر إتمام الطلب. تحقّق من اتصالك وحاول مرة ثانية.','Check your connection and try again.'];render();
 }finally{buttons.forEach(b=>b.disabled=false);busy=false}
}
function submit(id,fn){el(id).onsubmit=e=>{e.preventDefault();run(fn)}}
function password(){state('save',['اختر كلمة مرور جديدة','Choose a new password'],['استخدم كلمة مرور خاصة بأُنس ولا تشاركها مع أحد.','Use a unique password and keep it private.']);el('pw').focus()}
async function enter(result){
 if(result.error||!result.data?.session)throw result.error||Error();
 clearTimeout(timer);localStorage.removeItem(pending);el('otp').value='';
 const factors=result.data.session.user?.factors?.filter(f=>f.status==='verified')||[];
 const factor=factors.find(f=>f.factor_type==='totp');
 if(factor&&result.data.session.access_token){
 factorId=factor.id;state('mfa',['التحقّق بخطوتين','Two-step verification'],['أدخل الأرقام الستة من تطبيق المصادقة المرتبط بحسابك.','Enter six digits from your linked authenticator app.']);return}
 password();
}
submit('request',async()=>{
 const prev=localStorage.getItem(verifier);
 try{const {error}=await auth.resetPasswordForEmail(email(),{redirectTo:'https://uns-1.github.io/UNS/recovery.html'});if(error)throw error}
 catch(e){if(prev&&!localStorage.getItem(verifier))localStorage.setItem(verifier,prev);throw e}
 localStorage.setItem(pending,String(Date.now()));waiting();
});
submit('verify',async()=>{
 const token=digits('otp');if(!/^\d{6,10}$/.test(token))throw Error();
 await enter(await auth.verifyOtp({email:email(),token,type:'recovery'}));
});
submit('mfa',async()=>{
 const code=digits('factor');if(!/^\d{6}$/.test(code))throw Error();
 const {error}=await auth.mfa.challengeAndVerify({factorId,code});if(error)throw error;
 el('factor').value='';password();
});
submit('save',async()=>{
 if(el('pw').value!==el('confirmPw').value)throw {code:'mismatch'};
 const {error}=await auth.updateUser({password:el('pw').value});if(error)throw error;
 el('save').reset();state('done',['تم تغيير كلمة المرور','Password changed'],['يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.','You can now sign in with your new password.']);
 el('back').removeAttribute('data-go-back');copy.back=['تسجيل الدخول','Sign in'];render();
 await auth.signOut({scope:'local'}).catch(()=>{});memory.clear();
});
window.addEventListener('storage',e=>{
 if(e.key===pending&&e.newValue===null&&el('request').hidden&&el('save').hidden&&el('mfa').hidden){
 clearTimeout(timer);state('',['تابع في تبويب الرسالة','Continue in the other tab'],['افتح التبويب الذي فتحته من الإيميل لإكمال الاستعادة.','Continue in the tab opened from your email.'],true);
 }
});
const expired=()=>state('',['لم يكتمل التحقّق من الرابط','Link verification failed'],['افتح أحدث رابط مرّة واحدة في المتصفّح الأصلي. إذا انتهت صلاحيته أو استُخدم، اطلب رابطًا جديدًا.','Open the latest link once in the original browser. Request a new link if expired or used.'],true);
if(needsOriginalBrowser){
 state('',['افتح الرابط في المتصفّح الأصلي','Open in the original browser'],['من تطبيق البريد، اختر «فتح في المتصفّح» وحدّد المتصفّح اللي طلبت منه الرابط. لا تشاركه مع أحد.','In your mail app, open this link in the browser where you requested it. Keep it private.'],true);
}else if(failed)expired();
else if(code){
 state('',['نتحقّق من الرابط','Checking your link'],['اترك الصفحة مفتوحة للحظات…','Keep this page open…']);
 try{await enter(await auth.exchangeCodeForSession(code,validFlow?{flowId:flow}:undefined))}catch{expired()}
}else if(Date.now()-Number(localStorage.getItem(pending))<60000)waiting();
else start();
})().catch(()=>{document.getElementById('err').textContent='تعذّر فتح الاستعادة. أعد تحميل الصفحة. / Please reload the page.'});
