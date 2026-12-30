(() => {
 const panels=new Map();
 const w=(ar,en)=>S.lang==='ar'?ar:en;
 const permitted=()=>S.user&&S.prof?.role==='nurse'&&S.aal==='aal2'&&S.nok;
 const assigned=child=>permitted()&&S.kids.some(item=>item.id===child);
 const hints={
  sharp:['حادّ','Sharp'],burning:['حارق','Burning'],aching:['وجع','Aching'],cramping:['مغص أو تقلّص','Cramping'],tingling:['وخز أو تنميل','Tingling'],not_sure:['غير متأكد','Not sure'],
  happy:['سعيد','Happy'],sad:['زعلان','Sad'],scared:['خايف','Scared'],worried:['قلقان','Worried'],
  angry:['معصّب','Angry'],lonely:['وحيد','Lonely'],tired:['تعبان','Tired'],calm:['مرتاح','Calm'],confused:['محتار','Confused'],dk:['مش متأكد','Unsure'],
  head:['الرأس','Head'],chest:['الصدر','Chest'],stomach:['البطن','Stomach'],back:['الظهر','Back'],
  arms:['الذراعان','Arms'],legs:['الساقان','Legs'],other:['غير ذلك','Other'],
  nausea:['غثيان','Nausea'],sleep:['النوم','Sleep'],breath:['صعوبة في التنفس','Difficulty breathing'],dizzy:['دوخة','Dizziness'],appetite:['الشهية','Appetite'],
  talk:['يحكي','Talk'],story:['حكاية','Story'],draw:['رسم','Draw'],family:['العيلة','Family'],
  quiet:['هدوء','Quiet'],nurse:['الكادر','Nurse'],parent:['الأهل','Family'],help:['مساعدة','Help'],rest:['راحة','Rest']
 };
 const labels=values=>values.map(key=>hints[key]?w(...hints[key]):'').filter(Boolean).join('، ');
 function view(child){
  if(!assigned(child))return '';
  return `<details class="staff-file-reports" data-file-reports="${esc(child)}" ontoggle="UNSStaffReports.toggle(this)">
   <summary>${w('بلاغات الطفل','Child reports')}</summary>
   <button type="button" onclick="UNSStaffReports.load(this.closest('details'))">${w('تحديث','Refresh')}</button>
   <p role="status"></p><div class="staff-report-rows"></div>
  </details>`;
 }
 function toggle(panel){
  if(panel.open){panels.set(panel.dataset.fileReports,panel);load(panel)}
  else panels.delete(panel.dataset.fileReports);
 }
 function append(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 function render(panel,reports){
  const rows=panel.querySelector('.staff-report-rows');
  rows.replaceChildren();
  panel.querySelector('[role=status]').textContent=reports.length?'':w('ما في بلاغات في هذا الملف.','No reports in this file.');
  for(const report of reports){
   const card=append(rows,'article','');
   card.dataset.reportId=report.id;
   append(card,'h4',report.kind==='feel'?w('بلاغ مشاعر','Feelings report'):w('بلاغ أعراض','Symptoms report'));
   append(card,'small',new Date(report.when).toLocaleString(S.lang==='ar'?'ar-JO':'en-GB'));
   const details=labels(report.kind==='feel'?report.feelings:[...report.places,...report.symptoms]);
   if(details)append(card,'p',details);
   if(report.kind==='sym'&&(report.pain!==null||report.unable)){
    append(card,'p',report.unable?w('لم يتمكّن الطفل من استخدام مقياس الألم.','The child could not use the pain scale.'):w('شدة الألم','Pain level')+' · '+report.pain+'/10');
   }
   if(report.kind==='sym'&&report.quality)append(card,'p',w('وصف الألم','Pain description')+' · '+labels([report.quality]));
   if(report.support.length)append(card,'p',w('المساعدة المطلوبة','Requested support')+' · '+labels(report.support));
   if(report.note)append(card,'p',report.note);
   if(report.reviewed&&report.stage===undefined){append(card,'strong',w('تمت المراجعة · المتابعة غير متاحة حاليًا','Reviewed · Follow-up unavailable'));}
   else if(report.reviewed){
    const steps=[w('تمت المراجعة','Reviewed'),w('تم التواصل','Contacted'),w('تمت المتابعة','Followed up')];
    append(card,'strong',steps.slice(0,report.stage+1).join(' · '));
    if(report.stage<2){
     const b=append(card,'button',steps[report.stage+1]);
     b.type='button';b.style.marginInlineStart='12px';
     b.onclick=()=>advance(panel,report);
    }
   }
   else{
    const button=append(card,'button',w('علّم تمت المراجعة','Mark reviewed'));
    button.type='button';
    button.onclick=()=>review(panel,report,button);
   }
  }
 }
 async function load(panel){
  const child=panel.dataset.fileReports;
  if(!assigned(child)||!panel.open||!panel.isConnected||panel.busy)return;
  panel.busy=true;
  const buttons=[...panel.querySelectorAll('.staff-report-rows button')];
  buttons.forEach(button=>button.disabled=true);
  try{
   const data=await UNSChildFileReports.get(sb,child);
   if(panel.isConnected&&panel.open&&assigned(child))render(panel,data);
  }catch{
   if(panel.isConnected)panel.querySelector('[role=status]').textContent=w('تعذّر تحميل البلاغات.','Could not load reports.');
  }finally{panel.busy=false;buttons.forEach(button=>button.disabled=false)}
 }
 async function advance(panel,report){
  const child=panel.dataset.fileReports;
  if(!assigned(child)||panel.busy||!panel.open)return;
  const question=report.stage===0?w('هل تواصلت مع الطفل أو ولي أمره؟','Have you contacted the child or guardian?'):w('هل تابعت حالة الطفل بعد التواصل؟','Did you follow up after contact?');
  if(!confirm(question))return;
  panel.busy=true;
  try{
   const res=await sb.from('report_followups').insert({child_id:child,report_table:report.kind==='sym'?'symptom_reports':'emotional_checkins',report_id:report.id,stage:report.stage+1});
   if(res.error&&res.error.code!=='23505')throw res.error;
  }catch{panel.querySelector('[role=status]').textContent=w('تعذّر حفظ المتابعة. حدّث البلاغات وحاول مجددًا.','Follow-up not saved. Refresh and try again.');return}
  finally{panel.busy=false}
  await load(panel);
 }
 async function review(panel,report,button){
  const child=panel.dataset.fileReports;
  if(!assigned(child)||panel.busy)return;
  panel.busy=true;
  const buttons=[...panel.querySelectorAll('.staff-report-rows button')];
  buttons.forEach(item=>item.disabled=true);
  let saved=false;
  try{await UNSChildFileReports.mark(sb,S.user.id,child,report);saved=true}
  catch{
   if(panel.isConnected)panel.querySelector('[role=status]').textContent=w('تعذّر حفظ المراجعة.','Could not save the review.');
  }finally{panel.busy=false}
  if(saved)await load(panel);
  buttons.forEach(item=>item.disabled=false);
 }
 setInterval(()=>{
  for(const [child,panel] of panels){
   if(!panel.isConnected||!assigned(child)){panels.delete(child);continue}
   if(!document.hidden&&panel.open)load(panel);
  }
 },15000);
 window.UNSStaffReports={view,toggle,load};
})();
