(async()=>{
const $=id=>document.getElementById(id), form=document.querySelector('form'),main=document.querySelector('main');
const temp=new Map();
const transient={getItem:k=>temp.get(k)??null,setItem:(k,v)=>temp.set(k,v),removeItem:k=>temp.delete(k)};
sessionStorage.removeItem('uns-owner-inbox');
const storageFor=k=>k.endsWith('-code-verifier')?localStorage:transient;
const storage={getItem:k=>storageFor(k).getItem(k),setItem:(k,v)=>storageFor(k).setItem(k,v),removeItem:k=>storageFor(k).removeItem(k)};
const db=supabase.createClient(UNS_MAIL_CONFIG.url,UNS_MAIL_CONFIG.key,{auth:{storageKey:'uns-owner-inbox',storage,flowType:'pkce',detectSessionInUrl:false}});
let owner=false;
async function api(task,args={}){
 const {data,error}=await db.rpc('uns_mail_roster',{task,...args});if(error)throw error;return data
}
function clearCode(){$('issuedCode').textContent='';$('issuedName').textContent='';$('issued').hidden=true}
$('dismissCode').onclick=clearCode;
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('issuedCode').textContent);$('teamStatus').textContent='تم النسخ'}catch{$('teamStatus').textContent='حدّد الرمز وانسخه يدويًا'}};
function showTeam(members){
 $('identity').textContent=owner?' · shahd · مالكة ومسؤولة':' · عضو للقراءة فقط';
 $('people').replaceChildren();$('management').hidden=!owner;
 $('policy').textContent='الدعوة صالحة ٢٤ ساعة. راجعي الحساب المرتبط قبل الموافقة. الأعضاء يقرؤون الرسائل الخاصة والعامة دون صلاحيات الإدارة.';
 for(const m of [{name:'shahd',status:'owner'},...members]){
  const line=el('div',$('people'),'');line.className='line member';
  el('b',line,m.name).dir='auto';
  el('span',line,({owner:'المالكة · Admin',active:'عضو',pending:'بانتظار الموافقة',invited:'دُعي للفريق',expired:'انتهت الدعوة'})[m.status]);
  if(!owner||m.status==='owner')continue;
  if(m.email)el('bdi',line,m.email);
  for(const op of m.status==='pending'?['approve','remove']:['remove']){
   const btn=el('button',line,op==='approve'?'موافقة':'إزالة');
   btn.onclick=async()=>{
    if(!confirm((op==='approve'?'السماح بقراءة رسائل أُنس للحساب ':'إيقاف وصول هذا العضو فورًا · ')+(m.email||m.name)+'؟'))return;
    btn.disabled=true;
    try{
     if(!(await api(op,{target:m.id})).ok)throw Error();
     clearCode();await reloadTeam();$('teamStatus').textContent=op==='approve'?'تم تفعيل العضو':'تمت إزالة العضو'
    }catch{$('teamStatus').textContent='تعذّر تحديث العضوية. حاول مجددًا.';btn.disabled=false}
   }
  }
 }
}
async function reloadTeam(){showTeam((await api('list')).members)}
$('addMember').onclick=async()=>{
 const name=$('newName').value.trim().toLowerCase();
 const status=$('teamStatus');status.textContent='';
 if(!owner||!name.match(/^[a-z0-9ء-ي][a-z0-9ء-ي_. -]{1,30}$/)||name==='shahd'){status.textContent='اختر اسمًا مختلفًا من حرفين على الأقل';return}
 $('addMember').disabled=true;
 try{
 let result;
 result=await api('add',{handle_in:name});
 if(!result.code){status.textContent='الاسم غير متاح. اختر اسمًا آخر.';return}
 $('newName').value='';$('issued').hidden=false;$('issuedName').textContent=result.name;$('issuedCode').textContent=result.code;
 await reloadTeam()
 }catch{status.textContent='تعذّر إتمام الطلب. حدّث القائمة.'}finally{$('addMember').disabled=false}
};

const topics={idea:'فكرة',issue:'مشكلة',thanks:'كلمة شكر','':'رأي'},moods={love:'حبيتها',ok:'منيحة',hard:'واجهت صعوبة','':'بدون تقييم'};
let rows=[],only=false,active=false,busy=false,epoch=0;
const date=r=>new Date(r.created_at).toLocaleString('ar-JO',{dateStyle:'medium',timeStyle:'short'});
const filtered=()=>rows.filter(r=>(!only||!r.opened)&&($('kind').value==='all'||($('kind').value==='pending'&&r.review==='pending')||(r.sharing?$('kind').value==='public':$('kind').value==='private'||r.topic===$('kind').value))&&r.message.toLowerCase().includes($('search').value.trim().toLowerCase()));
function el(tag,parent,t){const n=document.createElement(tag);n.textContent=t;parent.append(n);return n}
function draw(){
 const n=rows.filter(r=>r.review==='pending').length;
 $('pending').hidden=!n;$('pending').textContent='بانتظار موافقة الفريق · '+n;
 $('pending').onclick=()=>{$('kind').value='pending';only=false;$('search').value='';draw()};
 $('notice').textContent=rows.length+' رسالة  ·  '+rows.filter(r=>!r.opened).length+' غير مقروءة';
 $('stats').replaceChildren();$('chart').replaceChildren();
 const rated=rows.filter(r=>r.mood).length;
 for(const [k,c] of [['love','#247266'],['ok','#8563a6'],['hard','#b3503d']]){
 const count=rows.filter(r=>r.mood===k).length;
 el('span',$('chart'),'').style.cssText='background:'+c+';flex:'+count;
 el('b',$('stats'),moods[k]+' · '+count+(rated?' ('+Math.round(count*100/rated)+'٪)':'')).style.color=c}
 el('small',$('stats'),'من '+rated+' تقييم');
 const results=filtered();$('list').replaceChildren();$('empty').hidden=!!results.length;$('export').disabled=!results.length;
 $('title').textContent=rows.length?'ما في رسائل مطابقة':'لسّه ما وصلتك رسائل';
 $('new').textContent=only?'عرض الجميع':'غير المقروءة فقط';
 for(const r of results){
 const a=el('article',$('list'),''),line=el('div',a,'');line.className='line';
 el('b',line,(r.opened?'':'✦ جديدة · ')+(r.sharing?'المجتمع':'خاص · '+topics[r.topic]+' · '+moods[r.mood]));el('time',line,date(r));
 el('p',a,r.message||'تقييم بدون تعليق').dir='auto';
 if(!owner)continue;
 if(r.sharing){
 const held=r.review==='pending';
 if(held||r.review==='declined'){a.className='held';el('strong',a,held?'بانتظار موافقة الفريق · مخفي عن المجتمع':'مرفوض · مخفي عن المجتمع')}
 function action(label,published,review){
 const button=el('button',a,label);
 button.onclick=async()=>{
 a.querySelectorAll('button').forEach(b=>b.disabled=true);
 const patch={published,review:review||'clear',opened:true};
 {const {error}=await db.from('uns_feedback').update(patch).eq('id',r.id).eq('review',r.review).select('id').single();if(error){$('warn').textContent='تعذّر تحديث البطاقة. حدّث الصندوق.';a.querySelectorAll('button').forEach(b=>b.disabled=false);return}}
 Object.assign(r,patch);draw()
 }}
 if(held){action('موافقة ونشر',true,'approved');action('رفض',false,'declined')}
 else if(r.review!=='declined')action(r.published?'إخفاء من المجتمع':'إعادة النشر للمجتمع',!r.published,r.review)
 }
 const mark=el('button',a,r.opened?'اجعلها غير مقروءة':'تمّت القراءة');
 mark.onclick=async()=>{mark.disabled=true;const opened=!r.opened;
 {const {error}=await db.from('uns_feedback').update({opened}).eq('id',r.id).select('id').single();if(error){$('warn').textContent='تعذّر تغيير الحالة. حدّث الصندوق.';mark.disabled=false;return}}
 r.opened=opened;draw()}
 }}
$('search').oninput=$('kind').onchange=draw;$('new').onclick=()=>{only=!only;draw()};
$('export').onclick=()=>{
 const arr=[['التاريخ','النوع','التقييم','الرسالة','الحالة'],...filtered().map(r=>[date(r),r.sharing?'المجتمع':topics[r.topic],moods[r.mood],r.message,r.opened?'مقروءة':'جديدة'])];
 const csv=arr.map(row=>row.map(v=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='uns-feedback.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
function reset(msg){clearCode();$('roster').open=false;$('people').replaceChildren();$('identity').textContent='';$('management').hidden=true;owner=false;epoch++;active=false;rows=[];draw();main.hidden=$('out').hidden=true;form.hidden=false;$('error').textContent=msg;form.reset();$('search').value='';$('kind').value='all';only=false}
async function refresh(){
 if(busy)return;busy=true;const e=epoch;
 try{
 const access=await api('list');
 if(access.error)throw Error();
 owner=access.owner;
 showTeam(access.members);
 const batch=[];for(let i=0;;i+=250){const q=await db.from('uns_feedback').select('*').order('created_at',{ascending:false}).order('id').range(i,i+249);if(q.error)throw Error();batch.push(...q.data);if(q.data.length<250)break}
 if(e!==epoch)return;
 rows=batch;active=true;$('export').hidden=!owner;$('warn').textContent='';form.hidden=true;main.hidden=$('out').hidden=false;draw();
 }catch{if(e===epoch)reset('تعذّر فتح الصندوق. تأكّد من الاتصال ومن تفعيل عضويتك.')}finally{busy=false}}
$('refresh').onclick=refresh;
const lock=teamLock(db,refresh,()=>active);
$('out').onclick=async()=>{lock.forget();reset('');await db.auth.signOut({scope:'local'});sessionStorage.removeItem('uns-owner-inbox');location.replace('inbox.html')};
const email=$('email'),pw=$('pw'),login=$('login'),forgot=$('forgot');
let changing=false;
function errorMessage(e){
 if(e?.status===429)return 'محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.';
 if(e?.code==='invalid_credentials')return 'البريد وكلمة المرور غير متطابقين. استخدم كلمة مرور أُنس، أو اختر «نسيت كلمة المرور؟».';
 if(e?.code==='email_not_confirmed')return 'أكّد البريد الإلكتروني أولًا.';
 if(e?.code==='weak_password'||e?.code==='same_password')return 'اختر كلمة مرور جديدة وأقوى.';
 if(e?.status>=500)return 'خدمة الحسابات غير متاحة حاليًا. حاول لاحقًا.';
 return 'تعذّر إكمال الطلب. تحقّق من الاتصال وحاول مجددًا.'
}
$('showPw').onclick=()=>{
 const reveal=pw.type==='password';pw.type=reveal?'text':'password';
 $('showPw').textContent=reveal?'إخفاء كلمة المرور':'إظهار كلمة المرور';
 $('showPw').setAttribute('aria-pressed',reveal);
};
forgot.onclick=()=>{location.assign('recovery.html?team')};
form.onsubmit=async e=>{
 e.preventDefault();login.disabled=forgot.disabled=true;$('error').textContent=$('hint').textContent='';
 try{
 const {error}=changing?await db.auth.updateUser({password:pw.value}):await db.auth.signInWithPassword({email:email.value.trim(),password:pw.value});
 if(error)throw error;
 pw.value='';
 if(changing){lock.forget();await db.auth.signOut({scope:'local'});location.replace('inbox.html?saved=1');return}
 if($('joining').open){
 const claim=await api('claim',{handle_in:$('handle').value.trim(),invite:$('invite').value.trim()});
 await db.auth.signOut({scope:'local'});
 $('hint').textContent=claim.ok?'تم إرسال طلب التفعيل. بعد الموافقة سجّل الدخول بحسابك دون إدخال الدعوة مجددًا.':'تحقق من اسم العضو ورمز الدعوة وصلاحيتها، أو سجّل الدخول إذا كنت عضوًا بالفعل.';
 $('joining').open=false;$('invite').value='';return
 }
 await refresh();if(!active)await db.auth.signOut({scope:'local'});else if(owner){lock.forget();lock.opened()}
 }catch(err){$('error').textContent=errorMessage(err)}
 finally{login.disabled=forgot.disabled=false}
};
const params=new URLSearchParams(location.search);
if(params.has('code')||params.has('error')||location.hash.includes('error=')){
 const code=params.get('code');history.replaceState(null,'',location.pathname);
 try{
 if(!code)throw Error();
 const result=await db.auth.exchangeCodeForSession(code);
 if(result.error)throw result.error;
 const access=await db.rpc('uns_inbox_access');
 if(access.error||access.data!==true){await db.auth.signOut({scope:'local'});throw Error()}
 changing=true;form.hidden=false;email.disabled=true;$('emailRow').hidden=forgot.hidden=true;
 $('help').textContent='عيّن كلمة مرور جديدة لحساب أُنس ثم سجّل الدخول بها.';
 $('pwText').textContent='كلمة مرور جديدة، ١٢ حرفًا على الأقل';pw.autocomplete='new-password';pw.minLength=12;login.textContent='حفظ كلمة المرور';
 }catch{reset('تعذّر استخدام الرابط. اطلب رابطًا جديدًا وافتحه بنفس المتصفح بحساب الفريق المعتمد.')}
 return;
}
if(params.get('saved')==='1')$('hint').textContent='تم تحديث كلمة المرور. سجّل الدخول بالكلمة الجديدة.';
if(lock.enabled())lock.show('unlock');else form.hidden=false;
async function verifyMember(){
 if(!active||owner||document.hidden||main.hidden)return;
 const {data,error}=await db.rpc('uns_mail_member');
 if(error||!data){reset('انتهت صلاحية الوصول أو تعذّر التحقق منها.');await db.auth.signOut({scope:'local'})}
}
setInterval(verifyMember,6000);
document.addEventListener('visibilitychange',verifyMember);
setInterval(()=>{if(active&&!document.hidden&&!main.hidden)refresh()},45000);
window.addEventListener('pagehide',()=>{main.hidden=true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
