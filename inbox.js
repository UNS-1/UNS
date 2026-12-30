(async()=>{
const $=id=>document.getElementById(id), form=document.querySelector('form'),main=document.querySelector('main');
const temp=new Map();
const transient={getItem:k=>temp.get(k)??null,setItem:(k,v)=>temp.set(k,v),removeItem:k=>temp.delete(k)};
sessionStorage.removeItem('uns-owner-inbox');
const storageFor=k=>k.endsWith('-code-verifier')?localStorage:transient;
const storage={getItem:k=>storageFor(k).getItem(k),setItem:(k,v)=>storageFor(k).setItem(k,v),removeItem:k=>storageFor(k).removeItem(k)};
const db=supabase.createClient(UNS_MAIL_CONFIG.url,UNS_MAIL_CONFIG.key,{auth:{storageKey:'uns-owner-inbox',storage,flowType:'pkce',detectSessionInUrl:false}});
let owner=false;
const setVideoAccess=teamVideoStats(db);
const accountAdmin=unsInboxAccountAdministration(db);
const previewAnalytics=UNS_MAIL_CONFIG.url==='https://uns-preview.invalid'&&
 (/\.chatgpt\.site$/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname))&&
 new URLSearchParams(location.search).get('previewAnalytics')==='1';
const statsDialog=$('team-stats-dialog'),statsFrame=$('team-stats-frame'),statsButton=$('team-visits');
let statsBusy=false,openedVideoStats=false,openedVisitStats=false;
function closeStats(){if(statsDialog.open)statsDialog.close();statsFrame.removeAttribute('src')}
statsDialog.addEventListener('close',()=>{statsFrame.removeAttribute('src');if(!statsButton.hidden)statsButton.focus()});
$('team-stats-close').onclick=closeStats;
statsButton.onclick=()=>{
 if(!previewAnalytics&&(!active||!owner))return;
 statsFrame.src='analytics.html?embedded=team&v=calendar1';statsDialog.showModal();
};
async function updateStats(){
 if(previewAnalytics||statsBusy||!statsDialog.open||!active||!owner)return;
 const target=statsFrame.contentWindow,e=epoch;
 statsBusy=true;
 try{
  const {data,error}=await db.rpc('uns_team_visit_summary');
  if(!active||!owner||e!==epoch||!statsDialog.open||target!==statsFrame.contentWindow)return;
  const status=error?(error.code==='42501'?'denied':error.code==='PGRST202'?'missing':'err'):'ok';
  target.postMessage({type:'uns-stats-result',status,summary:status==='ok'?data:null},location.origin);
 }catch{
  if(active&&owner&&statsDialog.open&&e===epoch)target.postMessage({type:'uns-stats-result',status:'err'},location.origin);
 }finally{statsBusy=false}
}
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==statsFrame.contentWindow||event.data?.type!=='uns-stats-request')return;
 updateStats();
});
setInterval(()=>{if(!document.hidden)updateStats()},15000);

const strong=p=>p.length>=6&&p.length<=128&&/[A-Za-z\u0600-\u06ff]/.test(p)&&/[0-9]/.test(p);
function passwordIssue(password,confirmation){
 if(password.length<6)return 'الحد الأدنى لكلمة السر ٦ خانات.';
 if(!strong(password))return 'استخدمي حروفًا ورقمًا واحدًا على الأقل من 0 إلى 9.';
 if(password!==confirmation)return 'كلمتا السر غير متطابقتين. أعيدي كتابة التأكيد.';
 return '';
}
async function manage(data){
 const {data:{session}}=await db.auth.getSession();
 if(!session)throw Error('login');
 const response=await fetch(UNS_MAIL_CONFIG.url+'/functions/v1/uns-team-members',{method:'POST',headers:{'Content-Type':'application/json',apikey:UNS_MAIL_CONFIG.key,Authorization:'Bearer '+session.access_token},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw Error('request');
 const result=await response.json();if(!result.ok)throw Error('request');return result;
}
let memberIds=new Map();
let activity=[],mailbox='public';
const actionNames={read:'قرأت',unread:'أعادت لغير المقروء',edit:'عدّلت',review:'راجعت',reply:'ردّت',delete:'حذفت'};
function memberProfile(name){
 const dialog=document.createElement('dialog');
 dialog.dir='rtl';dialog.className='activity-profile';
 dialog.setAttribute('aria-labelledby','activity-title');

 const heading=el('div',dialog,'');heading.className='activity-heading';
 const avatar=el('span',heading,Array.from(name.trim())[0]||'✦');
 avatar.className='activity-avatar';avatar.setAttribute('aria-hidden','true');
 const identity=el('div',heading,'');
 el('h2',identity,name).id='activity-title';
 el('small',identity,'ملف النشاط');
 const close=el('button',heading,'×');
 close.type='button';close.setAttribute('aria-label','إغلاق ملف النشاط');close.onclick=()=>dialog.close();

 const items=activity.filter(item=>item.actor_name===name);
 const metrics=el('dl',dialog,'');metrics.className='activity-metrics';
 for(const [key,label] of Object.entries({read:'قراءة',review:'مراجعة',edit:'تعديل',reply:'ردّ',delete:'حذف'})){
  const count=items.filter(item=>item.action===key).length;
  const metric=el('div',metrics,'');
  el('dt',metric,label);
  el('dd',metric,count.toLocaleString('ar-JO'));
  metric.classList.toggle('has-activity',count>0);
 }

 el('h3',dialog,'آخر الإجراءات');
 if(!items.length){el('p',dialog,'ما في نشاط مسجّل بعد.').className='activity-empty'}
 else{
  const list=el('ol',dialog,'');list.className='activity-log';
  for(const item of items.slice(0,30)){
   const entry=el('li',list,'');
   el('span',entry,actionNames[item.action]+' رسالة');
   el('time',entry,date(item)).dateTime=item.created_at;
  }
  if(items.length>30)el('small',dialog,'أحدث ٣٠ إجراء');
 }
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();
}
async function loadActivity(){
 const {data,error}=await db.from('uns_mail_activity').select('*').order('created_at',{ascending:false}).limit(2000);
 if(error){$('warn').textContent='تعذّر تحميل سجل نشاط الفريق.';return}
 activity=data;
}
function chooseMailbox(value){
 mailbox=value;only=false;$('kind').value='all';$('search').value='';
 for(const button of $('mailboxes').children)button.setAttribute('aria-pressed',button.dataset.mailbox===mailbox);
 draw();
}
for(const button of $('mailboxes').children)button.onclick=()=>chooseMailbox(button.dataset.mailbox);


async function api(task,args={}){
 const {data,error}=await db.rpc('uns_mail_roster',{task,...args});if(error)throw error;return data
}
function clearCode(){$('issuedCode').textContent='';$('issuedName').textContent='';$('issued').hidden=true}
$('dismissCode').onclick=clearCode;
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('issuedCode').textContent);$('teamStatus').textContent='تم النسخ'}catch{$('teamStatus').textContent='حدّد الرمز وانسخه يدويًا'}};
function toggleTeam(open){
 $('roster').hidden=!open;
 $('team-open').setAttribute('aria-expanded',String(open));
 if(!open){
  $('newPassword').value=$('confirmNewPassword').value='';
  $('management').open=false;
 }
}
$('team-open').onclick=()=>toggleTeam($('roster').hidden);
$('team-close').onclick=()=>{
 toggleTeam(false);$('team-open').focus();
};
function showTeam(members){
 $('identity').textContent=owner?'شهد · مالكة الصندوق':'عضوة في الفريق';
 $('people').replaceChildren();$('management').hidden=!owner;
 for(const m of [{name:'شهد',status:'owner'},...members]){
  const line=el('div',$('people'),'');line.className='line member';
  const info=el('div',line,'');info.className='member-info';
  el('b',info,m.name).dir='auto';
  el('small',info,({owner:'المالكة',active:'عضو',pending:'بانتظار الموافقة',invited:'دُعي للفريق',expired:'انتهت الدعوة'})[m.status]);
  const actions=el('div',line,'');actions.className='member-actions';
  const profile=el('button',actions,'ملف النشاط');profile.onclick=()=>memberProfile(m.name);
  if(!owner||m.status==='owner')continue;
  if(memberIds.has(m.id))el('bdi',info,'ID '+memberIds.get(m.id));
  for(const op of m.status==='pending'?['approve','remove']:['remove']){
   const btn=el('button',actions,op==='approve'?'موافقة':'إزالة');
    if(op==='remove')btn.className='quiet-danger';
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
 const name=$('newName').value.trim(),id=$('newId').value.trim(),password=$('newPassword').value,status=$('teamStatus');status.textContent='';
 if(!owner)return;
 if(!/^[a-zA-Z0-9ء-ي][a-zA-Z0-9ء-ي_. -]{1,30}$/.test(name)||!/^\d{9}$/.test(id)){status.textContent='أدخلي اسمًا من حرفين على الأقل ومعرّفًا جديدًا من ٩ أرقام.';return}
 const issue=passwordIssue(password,$('confirmNewPassword').value);if(issue){status.textContent=issue;return}
 $('addMember').disabled=true;
 try{
 await manage({task:'create',id,name,password});
 $('newName').value=$('newId').value='';
 await loadIds();await reloadTeam();$('management').open=false;status.textContent='تم تفعيل '+name+' · ID '+id;
 }catch{status.textContent='تعذّر تفعيل العضو. قد يكون الاسم أو المعرّف مستخدمًا. حدّثي القائمة قبل المحاولة مجددًا.'}
 finally{$('newPassword').value=$('confirmNewPassword').value='';$('addMember').disabled=false}
};
async function loadIds(){if(!owner)return;try{const data=await manage({task:'list'});memberIds=new Map(data.members.filter(x=>x.id).map(x=>[x.member,x.id]))}catch{}}
$('ownPasswordForm').onsubmit=async e=>{
 e.preventDefault();const text=$('passwordStatus'),password=$('ownPassword').value,button=e.currentTarget.querySelector('button');
 const issue=passwordIssue(password,$('confirmOwnPassword').value);if(issue){text.textContent=issue;return}
 button.disabled=true;
 try{const {error}=await db.auth.updateUser({password});text.textContent=error?'تعذّر تغيير كلمة السر. سجّلي الدخول مجددًا ثم حاولي.':'تم تغيير كلمة السر.'}catch{text.textContent='تعذّر الاتصال.'}
 finally{$('ownPassword').value=$('confirmOwnPassword').value='';button.disabled=false}
};
const topics={idea:'فكرة',issue:'مشكلة',thanks:'كلمة شكر','':'رأي'},moods={love:'حبيتها',ok:'منيحة',hard:'واجهت صعوبة','':'بدون تقييم'};
let rows=[],only=false,active=false,busy=false,epoch=0;
const date=r=>new Date(r.created_at).toLocaleString('ar-JO',{dateStyle:'medium',timeStyle:'short'});
const filtered=()=>rows.filter(r=>(mailbox==='public'?r.sharing:!r.sharing)&&(!only||!r.opened)&&($('kind').value==='all'||($('kind').value==='pending'&&r.review==='pending')||(r.sharing?$('kind').value==='public':$('kind').value==='private'||r.topic===$('kind').value))&&r.message.toLowerCase().includes($('search').value.trim().toLowerCase()));
function el(tag,parent,t){const n=document.createElement(tag);n.textContent=t;parent.append(n);return n}
function messageEditor(row, action){
 const editing=action==='edit', removing=action==='delete';
 const dialog=document.createElement('dialog');
 dialog.dir='rtl';
 dialog.setAttribute('aria-labelledby','mail-dialog-title');
 const form=el('form',dialog,'');
 form.method='dialog';
 const title=el('h2',form,editing?'تعديل الرسالة':removing?'حذف الرسالة؟':'ردّ خاص لفريق أُنس');
 title.id='mail-dialog-title';
 if(removing)el('p',form,'راح تنحذف الرسالة بشكل نهائي.');
 else if(!editing)el('p',form,'أصحاب الرسائل الجديدة بيقدروا يشوفوا الرد برمز المتابعة.');
 const field=removing?null:el('textarea',form,'');
 const limit=editing?(row.sharing?160:400):800;
 if(field){
  field.setAttribute('aria-label',editing?'نص الرسالة':'الرد الخاص');
  field.dir='auto';field.rows=5;field.maxLength=limit;field.required=true;
  field.value=(editing?row.message:row.team_reply)||'';
 }
 const note=el('p',form,'');note.setAttribute('role','alert');
 const buttons=el('div',form,'');buttons.className='line';
 const cancel=el('button',buttons,'إلغاء');cancel.type='button';cancel.onclick=()=>dialog.close();
 const submit=el('button',buttons,removing?'احذف الرسالة':editing?'احفظ التعديل':'احفظ الرد');
 submit.className='primary';
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();
 form.onsubmit=async e=>{
  e.preventDefault();
  const value=field?.value.trim();
  if(field&&(!value||value.length>limit)){note.textContent='اكتب نصًا ضمن الحد المسموح.';return}
  const patch=editing?{message:value,...(row.sharing?{published:false,review:'pending'}:{})}:{team_reply:value,opened:true};
  submit.disabled=cancel.disabled=true;
  const preventClose=e=>e.preventDefault();
  dialog.addEventListener('cancel',preventClose);
  try{
   const target=db.from('uns_feedback');
   const query=removing?target.delete():target.update(patch);
   const {error}=await query.eq('id',row.id).select('id').single();
   if(error)throw error;
   if(removing)rows=rows.filter(item=>item.id!==row.id);
   else Object.assign(rows.find(item=>item.id===row.id)||row,patch);
   dialog.close();await refresh();
  }catch{
   note.textContent='تعذّر حفظ التغيير. جرّب مرة ثانية.';
   submit.disabled=cancel.disabled=false;
  }finally{dialog.removeEventListener('cancel',preventClose)}
 };
}
function draw(){
 for(const button of $('mailboxes').children){const count=rows.filter(r=>button.dataset.mailbox==='public'?r.sharing:!r.sharing).length;button.textContent=(button.dataset.mailbox==='public'?'بريد المجتمع':'البريد الخاص')+' · '+count}
 const boxRows=rows.filter(r=>mailbox==='public'?r.sharing:!r.sharing);
 const n=boxRows.filter(r=>r.review==='pending').length;
 for(const option of $('kind').options)option.hidden=mailbox==='public'?!['all','pending'].includes(option.value):option.value==='pending';
 $('pending').hidden=!n;$('pending').textContent='بانتظار موافقة الفريق · '+n;
 $('pending').onclick=()=>{$('kind').value='pending';only=false;$('search').value='';draw()};
 $('notice').textContent=boxRows.length+' رسالة  ·  '+boxRows.filter(r=>!r.opened).length+' غير مقروءة';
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
 const label=el('div',line,'');label.className='message-heading';
 if(!r.opened)el('span',label,'✦ جديدة').className='message-new';
 el('b',label,r.sharing?'المجتمع':'خاص · '+topics[r.topic]+' · '+moods[r.mood]);
 el('time',line,date(r));
 if(r.sender_name)el('small',a,'الاسم: '+r.sender_name).dir='auto';
 el('p',a,r.message||'تقييم بدون تعليق').dir='auto';
 if(r.reviewed_by)el('small',a,'تمت المراجعة من قبل '+r.reviewed_by+' · '+date({created_at:r.reviewed_at}));
 if(r.sharing){
 const held=r.review==='pending';
 if(held||r.review==='declined'){a.className='held';el('strong',a,held?'بانتظار موافقة الفريق · مخفي عن المجتمع':'مرفوض · مخفي عن المجتمع')}
 function action(label,published,review){
 const button=el('button',a,label);
 button.onclick=async()=>{
 a.querySelectorAll('button').forEach(b=>b.disabled=true);
 const patch={published,review:review||'clear',opened:true};
 {const {error}=await db.from('uns_feedback').update(patch).eq('id',r.id).eq('review',r.review).select('id').single();if(error){$('warn').textContent='تعذّر تحديث البطاقة. حدّث الصندوق.';a.querySelectorAll('button').forEach(b=>b.disabled=false);return}}
 Object.assign(r,patch);await refresh()
 }}
 if(held){action('موافقة ونشر',true,'approved');action('رفض',false,'declined')}
 else if(r.review!=='declined')action(r.published?'إخفاء من المجتمع':'إعادة النشر للمجتمع',!r.published,r.review)
 }
 if(!r.sharing&&r.team_reply){const reply=el('p',a,'ردّ فريق أُنس · '+r.team_reply);reply.dir='auto'}
 const actions=el('details',a,'');actions.className='message-options';
 el('summary',actions,'خيارات الرسالة');
 const edit=el('button',actions,'تعديل النص');edit.onclick=()=>messageEditor(r,'edit');
 const remove=el('button',actions,'حذف');remove.className='quiet-danger';remove.onclick=()=>messageEditor(r,'delete');
 if(!r.sharing){const reply=el('button',a,r.team_reply?'تعديل الرد':'ردّ خاص');reply.onclick=()=>messageEditor(r,'reply')}
 const mark=el('button',a,r.opened?'✓ مقروءة':'تمّت القراءة');
 mark.className='message-read';
 mark.setAttribute('aria-pressed',String(r.opened));
 if(r.opened)mark.title='اضغط لإعادتها إلى غير المقروءة';
 mark.onclick=async()=>{mark.disabled=true;const opened=!r.opened;
 {const {error}=await db.from('uns_feedback').update({opened}).eq('id',r.id).select('id').single();if(error){$('warn').textContent='تعذّر تغيير الحالة. حدّث الصندوق.';mark.disabled=false;return}}
 r.opened=opened;await refresh()}
 }}
$('search').oninput=$('kind').onchange=draw;$('new').onclick=()=>{only=!only;draw()};
$('export').onclick=()=>{
 const arr=[['التاريخ','النوع','التقييم','الرسالة','الحالة'],...filtered().map(r=>[date(r),r.sharing?'المجتمع':topics[r.topic],moods[r.mood],r.message,r.opened?'مقروءة':'جديدة'])];
 const csv=arr.map(row=>row.map(v=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='uns-feedback.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
function reset(msg){clearCode();toggleTeam(false);$('people').replaceChildren();$('identity').textContent='';$('management').hidden=true;accountAdmin.setAccess(false);memberIds.clear();$('ownPasswordForm').reset();$('passwordStatus').textContent='';owner=false;setVideoAccess(false);statsButton.hidden=true;closeStats();epoch++;active=false;rows=[];draw();main.hidden=$('out').hidden=true;form.hidden=false;$('error').textContent=msg;form.reset();$('search').value='';$('kind').value='all';only=false}
async function refresh(){
 if(busy)return;busy=true;const e=epoch;
 try{
 await loadActivity();
 const access=await api('list');
 if(access.error)throw Error();
 if(e!==epoch)return;
 owner=access.owner===true;
 showTeam(access.members);
 const accountAccess=owner?await db.rpc('uns_inbox_account_manager'):null;
 if(e!==epoch)return;
 accountAdmin.setAccess(accountAccess?.data===true);
 const batch=[];for(let i=0;;i+=250){const q=await db.from('uns_feedback').select('*').order('created_at',{ascending:false}).order('id').range(i,i+249);if(q.error)throw Error();batch.push(...q.data);if(q.data.length<250)break}
 if(e!==epoch)return;
 rows=batch;active=true;setVideoAccess(true);
 if(new URLSearchParams(location.search).get('section')==='videos'&&!openedVideoStats){
  openedVideoStats=true;queueMicrotask(()=>{if(active&&epoch===e)$('team-videos').click()});
 }
 statsButton.hidden=!owner;if(!owner)closeStats();$('export').hidden=!owner;$('warn').textContent='';form.hidden=true;main.hidden=$('out').hidden=false;draw();
 if(owner&&!openedVisitStats&&new URLSearchParams(location.search).get('section')==='visits'){
  openedVisitStats=true;
  statsButton.click();
 }
 if(accountAccess?.data===true&&new URLSearchParams(location.search).get('section')==='accounts'&&!accountAdmin.opened){
  toggleTeam(true);$('team-admin-open').click();
 }
 if(owner)loadIds().then(()=>{if(active&&e===epoch)showTeam(access.members)});
 }catch{if(e===epoch)reset('تعذّر فتح الصندوق. تأكّد من الاتصال ومن تفعيل عضويتك.')}finally{busy=false}}
$('refresh').onclick=refresh;
$('out').onclick=async()=>{reset('');await db.auth.signOut({scope:'local'})};
const pw=$('pw'),login=$('login');
$('showPw').onclick=()=>{
 const reveal=pw.type==='password';pw.type=reveal?'text':'password';
 $('showPw').textContent=reveal?'إخفاء كلمة المرور':'إظهار كلمة المرور';
 $('showPw').setAttribute('aria-pressed',reveal);
};

const requestedId=new URLSearchParams(location.search).get('id');
if(/^\d{9}$/.test(requestedId||''))$('teamId').value=requestedId;
form.hidden=false;
if(previewAnalytics){
 form.hidden=true;main.hidden=false;statsButton.hidden=false;
 $('notice').textContent='معاينة تجريبية لواجهة الإدارة فقط — لا تعرض البريد أو الزيارات الحقيقية.';
 for(const id of ['team-open','trust','lock','refresh','export','out','pending'])$(id).hidden=true;
 $('title').textContent='البريد غير متاح في المعاينة';
 for(const btn of $('mailboxes').children)btn.disabled=true;
 $('search').disabled=$('kind').disabled=$('new').disabled=true;
}
form.onsubmit=async e=>{
 e.preventDefault();
 if(login.disabled)return;
 login.disabled=true;
 $('error').textContent='';
 try{
 const id=$('teamId').value.trim().replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/[۰-۹]/g,n=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'');
 if(!/^\d{9}$/.test(id)){$('error').textContent='أدخل المعرّف المكوّن من ٩ أرقام.';return}
 // Routing only. Supabase Auth, the roster RPC and RLS decide access.
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id));
 const legacy=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')==='5268a638c5d6b643d1546616a20451e6e78cc13b9686c32a109e4a47ecb14e15';
 const email=legacy?'teamuns@uns-team.invalid':'team-'+id+'@uns-team.invalid';
 const {error}=await db.auth.signInWithPassword({email,password:pw.value});
 if(error){$('error').textContent=error.status===429?'محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.':'المعرّف أو كلمة السر غير مطابقين للحساب.';return}
 await refresh();
 if(!active)await db.auth.signOut({scope:'local'});
 }catch{$('error').textContent='تعذّر الاتصال بخدمة الدخول. حاول مجددًا.'}
 finally{pw.value='';pw.type='password';$('showPw').textContent='إظهار كلمة المرور';$('showPw').setAttribute('aria-pressed','false');login.disabled=false}
};
async function verifyMember(){
 if(!active||owner||document.hidden||main.hidden)return;
 const {data,error}=await db.rpc('uns_mail_member');
 if(error||!data){reset('انتهت صلاحية الوصول أو تعذّر التحقق منها.');await db.auth.signOut({scope:'local'})}
}
setInterval(verifyMember,6000);
document.addEventListener('visibilitychange',verifyMember);
setInterval(()=>{if(active&&!document.hidden&&!main.hidden)refresh()},45000);
window.addEventListener('pagehide',()=>{accountAdmin.setAccess(false);main.hidden=true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
