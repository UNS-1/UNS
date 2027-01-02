(() => {
 const w=(ar,en)=>studioWords(ar,en);
 const title=()=>w('بلاغ صعوبة التنفّس','Breathing difficulty report');

 function timeMarkup(at){
  const time=new Date(at);
  const label=new Intl.DateTimeFormat(ST.lang==='ar'?'ar-JO':'en-GB',{
   year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'
  }).format(time);
  return `<time datetime="${time.toISOString()}">${esc(label)}</time>`;
 }

 function identity(){
  if(!SBC||window.unsFamilyDemo)return null;
  if(window.guardianMode){
   const key=sessionStorage.getItem('ga-session');
   return GA.child&&key?.length===72?{child:GA.child,key}:null;
  }
  return PS.role==='child'&&PS.link?{child:PS.link,key:null}:null;
 }

 async function rpc(name,args){
  const result=await SBC.rpc(name,args).abortSignal(AbortSignal.timeout(8000));
  if(result.error)throw result.error;
  return result.data;
 }

 function renderChild(container,alert){
  container.replaceChildren();
  if(!alert)return;
  const status={
   unlinked:()=>w('ما انبعت بلاغ. المساحة هاي مش مربوطة بملف طفل.','No report was sent. This space isn’t linked to a child’s file.'),
   sending:()=>w('جارٍ حفظ البلاغ…','Saving the report…'),
   saved:()=>w('انحفظ البلاغ في الملف، وبيظهر للأهل المرتبطين بالملف وللتمريض.','The report was saved in the file and is visible to linked guardians and nursing staff.'),
   failed:()=>w('ما تأكّد حفظ البلاغ.','The report could not be confirmed.')
  };
  const line=document.createElement('p');
  line.textContent=status[alert.status]();
  container.append(line);
  if(alert.status==='failed'){
   const retry=document.createElement('button');
   retry.type='button';
   retry.textContent=w('جرّب الإرسال مرة تانية','Try sending again');
   retry.onclick=()=>{alert.done=send(alert)};
   container.append(retry);
  }
 }

 let latestCard=null;
 function start(source='exercise'){
  const link=identity();
  const alert={source,link,status:link?'sending':'unlinked',request:crypto.randomUUID(),reportedAt:Date.now()};
  if(source==='help-card')latestCard=alert;
  if(link)alert.done=Promise.resolve().then(()=>send(alert));
  return alert;
 }

 async function send(alert){
  alert.status='sending';
  feelBreathMount();renderStatuses();
  const {link,request:id,reportedAt}=alert;
  const active=identity();
  try{
   if(!active||active.child!==link.child||active.key!==link.key)throw Error('closed');
   await rpc('uns_submit_breath_alert',{target_child:link.child,request_id:id,alert_source:alert.source,recorded_at:new Date(reportedAt).toISOString(),session_key:link.key});
   alert.status='saved';
  }catch{
   alert.status='failed';
  }
  if(feelBreathSession?.alert===alert)feelBreathMount();
  renderStatuses();
 }

 function renderStatuses(){
  for(const node of document.querySelectorAll('[data-urgent-delivery]')){
   const alert=node.dataset.urgentDelivery==='health'?ST.healthBreathAlert:latestCard;
   if(node.alert===alert&&node.status===alert?.status)continue;
   node.alert=alert;node.status=alert?.status;
   renderChild(node,alert);
  }
 }

 function familyCard(){
  return `<section class="family-sheet breath-family" aria-labelledby="breath-family-title" hidden>
   <h2 id="breath-family-title">${w('تنبيهات صحية','Health alerts')}</h2>
   <p>${w('إذا التنفّس صعب حاليًا، نادوا الطاقم فورًا في المستشفى، أو اتصلوا بالطوارئ المحلية إذا كنتم في البيت.','If your child is having trouble breathing now, alert hospital staff immediately, or call local emergency services if you are at home.')}</p>
   <div class="breath-family-rows" aria-live="polite"></div>
  </section>`;
 }

 async function refreshFamily(){
  const box=document.querySelector('.breath-family');
  const key=window.guardianMode&&identity()?.key;
  if(!key||!box||box.loading)return;
  box.loading=true;
  try{
   const reports=await rpc('uns_family_breath_alerts',{session_key:key});
   if(!box.isConnected||identity()?.key!==key)return;
   const signature=JSON.stringify([ST.lang,reports]);
   if(box.signature===signature)return;
   box.querySelector('.breath-family-rows').innerHTML=reports.slice().reverse().map(report=>
    `<article class="breath-family-alert"><strong>${title()}</strong>
     ${w('وقت البلاغ','Reported at')} ${timeMarkup(report.reported_at)}
     <span>${report.reviewed?w('الكادر شاف البلاغ','Seen by the care team'):w('بانتظار مراجعة الكادر','Awaiting care-team review')}</span></article>`
   ).join('');
   box.hidden=!reports.length;
   box.signature=signature;
  }catch{
   if(box.isConnected){
    box.hidden=true;
    box.signature=null;
   }
  }finally{
   box.loading=false;
  }
 }

 setInterval(()=>{if(!document.hidden)refreshFamily()},4000);
 window.UNSBreathAlert={start,renderChild,timeMarkup,familyCard,refreshFamily,renderStatuses};
})();
