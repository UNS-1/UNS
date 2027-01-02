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
 const weekPanels=new Set();
 const weekNames={...hints,dont_know:['مش متأكد','Unsure'],breathing:hints.breath,tiredness:hints.tired,dizziness:hints.dizzy};
 const weekLabel=k=>Object.hasOwn(weekNames,k)?w(...weekNames[k]):w('غير محدد','Unspecified');
 function weekView(child){
  return '<details class="weekly-care" style="margin-top:14px;padding:12px;border:1px solid #bdd6ce;border-radius:14px;background:#f2f9f5" data-week-child="'+esc(child)+'" ontoggle="UNSStaffReports.toggleWeek(this)"><summary style="cursor:pointer;font-weight:bold;margin-bottom:8px">'+w('ملخّص آخر ٧ أيام','Last 7 days')+'</summary>'+
  '<button type="button" onclick="UNSStaffReports.loadWeek(this.closest(\'details\'))">'+w('تحديث الملخّص','Refresh summary')+'</button><p role="status"></p><div class="week-data"></div></details>';
 }
 function toggleWeek(panel){
  if(panel.open){weekPanels.add(panel);loadWeek(panel)}
  else{weekPanels.delete(panel);panel.querySelector('.week-data').replaceChildren()}
 }
 async function weekRows(child,kind,from,to){
  const feel=kind==='feel', results=[];
  for(let offset=0;;){
   const response=await sb.from(feel?'emotional_checkins':'symptom_reports')
    .select(feel?'id,created_at,feelings':'id,created_at,symptoms,quality,pain_score,pain_unable',{count:'exact'})
    .eq('child_id',child).gte('created_at',from).lte('created_at',to)
    .order('created_at').order('id').range(offset,offset+199);
   if(response.error||response.count==null)throw Error('summary');
   results.push(...response.data.map(row=>({...row,kind,date:new Date(row.created_at)})));
   offset+=response.data.length;
   if(offset>=response.count)return results;
   if(!response.data.length)throw Error('incomplete');
  }
 }
 function renderWeek(box,start,end,feel,sym){
  const fragment=document.createDocumentFragment();
  const fmt=(date,time=false)=>date.toLocaleString(S.lang==='ar'?'ar-JO':'en-GB',{day:'numeric',month:'short',...(time?{hour:'2-digit',minute:'2-digit'}:{})});
  append(fragment,'p',fmt(start)+' – '+fmt(end));
  const rows=[...feel,...sym].sort((a,b)=>b.date-a.date);
  const totals=append(fragment,'strong',w('بلاغات المشاعر','Feelings reports')+' '+feel.length+'  ·  '+w('بلاغات الأعراض','Symptom reports')+' '+sym.length);
  totals.dataset.counts=[feel.length,sym.length].join(',');
  const pain=sym.filter(r=>!r.pain_unable&&typeof r.pain_score==='number');
  if(pain.length>1)append(fragment,'p',w('أول قياس للألم','First pain score')+' '+pain[0].pain_score+'/10 · '+w('آخر قياس','Latest')+' '+pain.at(-1).pain_score+'/10');
  if(!rows.length)append(fragment,'p',w('لا توجد بلاغات مسجّلة لهذا الطفل خلال هذه الفترة.','No reports for this child during this period.'));
  const list=append(fragment,'div','');
  list.style.cssText='max-height:22rem;overflow:auto;margin-block:10px';
  for(const r of rows){
   const line=append(list,'div','');
   line.style.cssText='padding:10px 4px;border-top:1px solid #cbded9;overflow-wrap:anywhere';
   const feeling=r.kind==='feel';
   append(line,'small',fmt(r.date,true)+' · '+(feeling?w('المشاعر','Feelings'):w('الأعراض','Symptoms')));
   const parts=feeling?(r.feelings||[]).map(weekLabel):[
    r.pain_unable?w('تعذّر تحديد الألم','Unable to rate pain'):typeof r.pain_score==='number'?w('الألم','Pain')+' '+r.pain_score+'/10':w('لا يوجد قياس للألم','No pain rating'),
    r.quality?weekLabel(r.quality):'',...(r.symptoms||[]).map(weekLabel)];
   append(line,'div',parts.filter(Boolean).join(w('، ', ', ')));
  }
  append(fragment,'small',w('غياب البلاغ لا يعني غياب الأعراض.','A day without a report does not mean there were no symptoms.'));
  box.replaceChildren(fragment);
 }
 async function loadWeek(panel){
  const child=panel.dataset.weekChild;
  const active=()=>panel.open&&panel.isConnected&&assigned(child)&&child===panel.dataset.weekChild;
  if(panel.loading||!active())return;
  const end=new Date(),start=new Date(end.getFullYear(),end.getMonth(),end.getDate()-6);
  const status=panel.querySelector('[role=status]'),box=panel.querySelector('.week-data'),button=panel.querySelector('button');
  panel.loading=button.disabled=true;
  if(!box.firstChild)status.textContent=w('جارٍ تحميل الملخّص…','Loading summary…');
  try{
   const [feel,sym]=await Promise.all(['feel','sym'].map(k=>weekRows(child,k,start.toISOString(),end.toISOString())));
   if(active()){renderWeek(box,start,end,feel,sym);status.textContent=''}
  }catch{
   if(active()){box.replaceChildren();status.textContent=w('تعذّر تحميل الملخّص. حاول تحديثه.','Unable to load the summary. Please refresh.')}
  }finally{panel.loading=button.disabled=false}
 }
 setInterval(()=>{
  for(const panel of weekPanels){
   if(!panel.isConnected||!panel.open||!assigned(panel.dataset.weekChild)){weekPanels.delete(panel);continue}
   if(!document.hidden&&!panel.querySelector('.week-data>div')?.scrollTop)loadWeek(panel);
  }
 },60000);
 function reportPanel(child,critical){
  const title=critical?w('بلاغات بالغة الأهمية','Critical reports'):w('بلاغات الطفل','Child reports');
  return `<details class="staff-file-reports${critical?' staff-critical-reports':''}" data-file-reports="${esc(child)}" data-critical="${critical}" ontoggle="UNSStaffReports.toggle(this)">
   <summary>${title}</summary>
   ${critical?`<p>${w('بلاغات صعوبة التنفّس لهذا الطفل. يعرض أُنس البلاغات داخل الملف.','Breathing difficulty reports for this child, recorded in their file.')}</p>`:''}
   <button type="button" onclick="UNSStaffReports.load(this.closest('details'))">${w('تحديث البلاغات','Refresh reports')}</button>
   <p role="status"></p><div class="staff-report-rows"></div>
  </details>`;
 }
 function view(child){
  if(!assigned(child))return '';
  return reportPanel(child,true)+weekView(child)+reportPanel(child,false);
 }
 function toggle(panel){
  if(panel.open){panels.set(panel,panel.dataset.fileReports);load(panel)}
  else panels.delete(panel);
 }
 function append(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 function render(panel,reports){
  const rows=panel.querySelector('.staff-report-rows');
  rows.replaceChildren();
  panel.querySelector('[role=status]').textContent=reports.length?'':panel.dataset.critical==='true'
   ?w('ما في بلاغات بالغة الأهمية في هذا الملف.','No critical reports in this file.')
   :w('ما في بلاغات في هذا الملف.','No reports in this file.');
  for(const report of reports){
   const card=append(rows,'article','');
   card.dataset.reportId=report.id;
   const critical=report.symptoms.includes('breath');
   append(card,'h4',critical?w('بلاغ صعوبة التنفّس','Breathing difficulty report'):report.kind==='feel'?w('بلاغ مشاعر','Feelings report'):w('بلاغ أعراض','Symptoms report'));
   const date=new Date(report.when);
   const time=append(card,'time',date.toLocaleString(S.lang==='ar'?'ar-JO':'en-GB',{
    year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'
   }));
   time.dateTime=date.toISOString();
   const origin={exercise:w('تمرين التنفّس','Breathing exercise'),health:w('صحتي','My Health'),'help-card':w('بطاقات المساعدة','Help cards')}[report.criticalSource];
   if(origin)append(card,'p',w('مكان البلاغ','Reported from')+' · '+origin);
   if(critical&&!report.reviewed)append(card,'strong',w('بالغ الأهمية','Critical'));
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
   const data=await UNSChildFileReports.get(sb,child,panel.dataset.critical==='true');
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
  for(const [panel,child] of panels){
   if(!panel.isConnected||!assigned(child)){panels.delete(panel);continue}
   if(!document.hidden&&panel.open)load(panel);
  }
 },15000);
 window.UNSStaffReports={view,toggle,load,toggleWeek,loadWeek};
})();
