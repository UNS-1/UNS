(() => {
 const kinds={feel:'emotional_checkins',sym:'symptom_reports'};
 const mood={excited:'happy',dk:'dont_know',pain:'dont_know'};
 const quality={sharp:'sharp',burn:'burning',ache:'aching',cramp:'cramping',tingle:'tingling',ns:'not_sure'};
 const symptoms={nausea:'nausea',tired:'tiredness',sleep:'sleep',breath:'breathing',dizzy:'dizziness',appetite:'appetite',other:'other'};
 const help={nurse:'tell_nurse',parent:'tell_parent',help:'need_help',rest:'rest'};
 const supports={talk:'talk',story:'story',draw:'draw',fam:'family',quiet:'quiet',nurse:'nurse'};
 const remap=(map,values=[])=>[...new Set(values.map(key=>map[key]).filter(Boolean))];
 function encode(child,report){
  if(report.k==='feel'){
   const feelings=[...new Set(report.v.map(key=>mood[key]||key))].slice(0,10);
   const extra=report.v.filter(key=>key==='pain'||key==='excited').map(key=>key==='pain'?'ألم / Pain':'حماس / Excitement');
   return {child_id:child,feelings,free_text:[...extra,report.txt||''].filter(Boolean).join(' · ').slice(0,500)||null,
    wanted_support:remap(supports,report.w),asked_to_talk:report.w?.includes('talk')===true};
  }
  return {child_id:child,body_areas:report.a,quality:quality[report.q]||null,
   pain_score:[0,2,4,6,8,10].includes(report.pain)?report.pain:null,pain_unable:report.pain==='na',
   symptoms:remap(symptoms,report.s),wants:remap(help,report.h)};
 }
 const uuid=id=>typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
 const reversed=map=>Object.fromEntries(Object.entries(map).map(([key,value])=>[value,key]));
 function decode(kind,row,reviewed){
  return {kind,id:row.id,when:row.critical_reported_at||row.created_at,criticalSource:row.critical_source,reviewed:reviewed.has(row.id),
   feelings:(row.feelings||[]).map(key=>key==='dont_know'?'dk':key),
   places:row.body_areas||[],symptoms:remap(reversed(symptoms),row.symptoms),
   support:kind==='feel'?(row.wanted_support||[]):remap(reversed(help),row.wants),
   quality:row.quality,pain:row.pain_score,unable:row.pain_unable,note:row.free_text};
 }
 async function get(db,child,criticalOnly=false){
  if(!uuid(child))throw Error('child');
  let symptomsQuery=db.from(kinds.sym).select('id,created_at,body_areas,quality,pain_score,pain_unable,symptoms,wants,critical_source,critical_reported_at').eq('child_id',child);
  if(criticalOnly)symptomsQuery=symptomsQuery.contains('symptoms',['breathing']);
  const requests=[
   criticalOnly?Promise.resolve({data:[]}):db.from(kinds.feel).select('id,created_at,feelings,free_text,wanted_support').eq('child_id',child).order('created_at',{ascending:false}).limit(30),
   symptomsQuery.order('created_at',{ascending:false}).limit(30)
  ];
  const [feel,sym]=await Promise.all(requests);
  if(feel.error||sym.error)throw feel.error||sym.error;
  const ids=[...feel.data,...sym.data].map(row=>row.id);
  let reviewed=new Set();
  if(ids.length){
   const seen=await db.from('report_reviews').select('report_id').eq('child_id',child).in('report_id',ids);
   if(seen.error)throw seen.error;
   reviewed=new Set(seen.data.map(row=>row.report_id));
  }
  let stages=new Map();
  if(reviewed.size){
   const follow=await db.from('report_followups').select('report_id,stage').eq('child_id',child).in('report_id',[...reviewed]);
   if(follow.error)return [...feel.data.map(row=>decode("feel",row,reviewed)),...sym.data.map(row=>decode("sym",row,reviewed))].sort((a,b)=>b.when.localeCompare(a.when));
   for(const row of follow.data)stages.set(row.report_id,Math.max(row.stage,stages.get(row.report_id)||0));
  }
  return [...feel.data.map(row=>decode('feel',row,reviewed)),...sym.data.map(row=>decode('sym',row,reviewed))]
   .map(item=>({...item,stage:stages.get(item.id)||0})).sort((a,b)=>b.when.localeCompare(a.when));
 }
 async function mark(db,nurse,child,report){
  if(!uuid(nurse)||!uuid(child)||!uuid(report.id)||!kinds[report.kind])throw Error('report');
  const result=await db.rpc('uns_review_child_report',{target_child:child,target_report:report.id,target_kind:kinds[report.kind]});
  if(result.error&&result.error.code!=='23505')throw result.error;
 }
 function activeChild(){
  if(window.unsFamilyDemo)return null;
  if(window.guardianMode){
   const key=sessionStorage.getItem('ga-session');
   return key&&!key.startsWith('trial-')&&uuid(GA.child)?GA.child:null;
  }
  return PS.role==='child'&&uuid(PS.link)?PS.link:null;
 }
 function familyReport(kind,payload=null){
  return SBC.rpc('uns_family_report',{session_key:sessionStorage.getItem('ga-session'),report_kind:kind,payload});
 }
 async function submit(report){
  const child=activeChild();
  if(!child||!SBC||!kinds[report.k]||report.k==='feel'&&!report.sh?.includes('n')||report.sendingToFile)return;
  report.fileReportId??=crypto.randomUUID();
  report.sendingToFile=true;
  const box=()=>{
   let node=document.getElementById('child-file-report-status');
   if(!node){
    node=document.createElement('aside');
    node.id='child-file-report-status';
    node.className='file-report-banner';
    node.setAttribute('role','status');
    document.getElementById('app').before(node);
   }
   return node;
  };
  const text=(ar,en)=>box().replaceChildren(document.createTextNode(studioWords(ar,en)));
  text('جارٍ إرسال البلاغ إلى ملفك…','Sending your report to your file…');
  try{
   await report.breathAlert?.done;
   if(activeChild()!==child)return;
   const payload={id:report.fileReportId,...encode(child,report)};
   if(report.breathAlert?.status==='saved'){
    payload.symptoms=payload.symptoms.filter(value=>value!=='breathing');
    if(!payload.symptoms.length&&!payload.body_areas.length&&!payload.wants.length&&!payload.quality&&payload.pain_score===null&&!payload.pain_unable){
     text('انحفظ بلاغ صعوبة التنفّس في ملفك.','Your breathing difficulty report was saved.');
     return;
    }
   }
   const result=await (window.guardianMode?familyReport(kinds[report.k],payload):SBC.from(kinds[report.k]).insert(payload));
   if(result.error?.message==='consent_required'){
    text('لم يُحفظ البلاغ. اطلبوا من الممرض توثيق موافقة ولي الأمر.','Report not saved. Ask the nurse to document guardian consent.');
    return;
   }
   if(result.error&&(window.guardianMode||result.error.code!=='23505'))throw result.error;
   if(activeChild()===child){window.dailySync?.(true,report);text('انحفظ البلاغ في ملفك.','The report was saved in your file.');refreshHistory()}
  }catch{
   if(activeChild()!==child)return;
   text('ما تأكّد وصول البلاغ. إذا احتجت مساعدة، احكي مع شخص كبير أو فريق الرعاية فورًا.','Delivery unconfirmed. If you need help, speak to an adult or your care team now.');
   const retry=document.createElement('button');
   retry.type='button';
   retry.textContent=studioWords('إعادة المحاولة','Retry');
   retry.onclick=()=>{if(activeChild()===child)submit(report)};
   box().append(retry);
  }finally{report.sendingToFile=false}
 }
 let busy=false;
 function historyVisible(){
  return ['feel','health'].includes(ST.view)&&!!activeChild();
 }
 function boxForHistory(){
  let node=document.getElementById('child-file-report-history');
  if(!node){
   node=document.createElement('section');
   node.className='child-report-history';
   node.id='child-file-report-history';
   node.innerHTML='<strong></strong><p role="status"></p><ul></ul>';
   document.getElementById('app').prepend(node);
  }
  node.firstElementChild.textContent=studioWords('حالة بلاغاتي','My report status');
  return node;
 }
 async function refreshHistory(){
  if(busy||!historyVisible()||!SBC)return;
  const child=activeChild();
  const box=boxForHistory();
  const status=box.querySelector('[role=status]');
  const container=box.querySelector('ul');
  busy=true;
  try{
   const response=await (window.guardianMode?familyReport(kinds[ST.view==='feel'?'feel':'sym']):SBC.rpc('uns_child_report_status',{target_child:child}));
   if(response.error?.message==='consent_required'){
    status.textContent=studioWords('حفظ البلاغات يحتاج موافقة ولي الأمر الموثّقة لدى الكادر.','Saving reports requires documented guardian consent.');
    container.replaceChildren();
    return;
   }
   if(response.error)throw response.error;
   if(!box.isConnected||!historyVisible()||activeChild()!==child)return;
   const kind=ST.view==='feel'?'emotional_checkins':'symptom_reports';
   const items=(response.data||[]).filter(entry=>entry.report_kind===kind).slice(0,5);
   status.textContent=items.length?'':studioWords('ما في بلاغات مشاركة هون بعد.','No shared reports here yet.');
   container.replaceChildren();
   for(const entry of items){
    const line=document.createElement('li');
    line.dataset.reportId=entry.report_id;
    const date=document.createElement('small');
    date.textContent=new Date(entry.sent_at).toLocaleString(ST.lang==='ar'?'ar-JO':'en-GB');
    const label=document.createElement('span');
    label.textContent=entry.reviewed?studioWords('تمت المراجعة','Reviewed'):studioWords('بانتظار المراجعة','Awaiting review');
    if(entry.reviewed)label.dataset.reviewed='true';
    line.append(date,label);
    container.append(line);
   }
  }catch{
   if(box.isConnected)status.textContent=studioWords('تعذّر التحقق من حالة البلاغات.','Report status is unavailable.');
  }finally{busy=false}
 }
 function afterRender(){
  if(!historyVisible()){
   document.getElementById('child-file-report-status')?.remove();
   return;
  }
  refreshHistory();
 }
 if(!location.pathname.endsWith('/app.html')){
  setInterval(()=>{if(!document.hidden&&typeof ST!=='undefined')refreshHistory()},5000);
 }
 window.UNSChildFileReports={get,mark,submit,afterRender};
})();
