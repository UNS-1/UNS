function unsInboxAccountAdministration(db) {
 const entry=document.getElementById('team-admin-entry');
 const open=document.getElementById('team-admin-open');
 const dialog=document.getElementById('team-admin-dialog');
 const content=document.getElementById('team-admin-content');
 const status=document.getElementById('team-admin-status');
 const factorName='UNS Administration';
 let access=false, generation=0, opened=false;

 function clear(){
  generation++;
  content.replaceChildren();
  status.textContent='';
 }
 function current(request){return access&&dialog.open&&request===generation}
 function checklist(){
  content.innerHTML=`<section class="card"><h3>الحسابات والصلاحيات</h3>
   <p>راجعي طلبات الكادر أو اربطي حسابًا بملف طفل. عضوية البريد تُدار في قسم «فريق أُنس».</p></section>`;
  const staff=document.createElement('staff-review');
  staff.client=db;
  staff.language='ar';
  const link=document.createElement('child-account-links');
  link.client=db;
  link.language='ar';
  link.authorized=()=>access&&dialog.open;
  content.append(staff,link);
 }
 function showVerification(factors, enrollment, request){
  content.innerHTML=`<form class="card owner-admin-auth">
   <h3>التحقق بخطوتين</h3>
   <p>${enrollment?'امسحي الرمز بتطبيق المصادقة، ثم أدخلي الرمز المكوّن من ٦ أرقام.':'أدخلي الرمز من تطبيق المصادقة لمتابعة إدارة الحسابات.'}</p>
   <label>رمز التحقق<input name="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
   <button class="primary" type="submit">تحقّق</button>
  </form>`;
  const form=content.querySelector('form');
  const code=form.elements.code;
  const button=form.querySelector('button');
  const picker=document.createElement('select');
  factors.forEach((factor,index)=>picker.add(new Option(factor.friendly_name||'تطبيق المصادقة '+(index+1),factor.id)));
  if(factors.length>1){
   const label=document.createElement('label');
   label.append('تطبيق المصادقة',picker);
   code.closest('label').before(label);
  }
  if(enrollment){
   const qr=document.createElement('img');
   qr.alt='رمز QR لإعداد تطبيق المصادقة';
   qr.width=180;
   qr.height=180;
   qr.src=enrollment.totp.qr_code;
   const manual=document.createElement('details');
   manual.innerHTML='<summary>إدخال المفتاح يدويًا</summary><bdi dir="ltr"></bdi>';
   manual.querySelector('bdi').textContent=enrollment.totp.secret;
   code.closest('label').before(qr,manual);
  }
  form.onsubmit=async event=>{
   event.preventDefault();
   if(!current(request)||button.disabled)return;
   button.disabled=true;
   status.textContent='';
   try {
    const {error}=await db.auth.mfa.challengeAndVerify({factorId:picker.value,code:code.value});
    if(error)throw error;
    if(current(request))checklist();
   } catch {
    if(current(request)){status.textContent='تعذّر التحقق. جرّبي الرمز الحالي من تطبيق المصادقة.';code.select()}
   } finally {
    if(current(request))button.disabled=false;
   }
  };
  if(!enrollment)code.focus();
 }
 async function load(request) {
  status.textContent='جارٍ التحقق من صلاحية الإدارة…';
  try{
   const {data:aal,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
   if(error)throw error;
   if(!current(request))return;
   status.textContent='';
   if(aal.currentLevel==='aal2'){checklist();return}
   const {data,error:factorError}=await db.auth.mfa.listFactors();
   if(factorError)throw factorError;
   if(!current(request))return;
   if(data.totp.length){showVerification(data.totp,null,request);return}
   content.innerHTML='<section class="card"><h3>إعداد التحقق بخطوتين</h3><p>اربطي تطبيق المصادقة مرة واحدة لفتح إدارة أُنس من حسابك الحالي.</p><button type="button" class="primary">إعداد التحقق</button></section>';
   const start=content.querySelector('button');
   start.onclick=async()=>{
    if(!current(request)||start.disabled)return;
    start.disabled=true;
    status.textContent='';
    try{
     for(const factor of data.all.filter(item=>item.status==='unverified'&&item.friendly_name===factorName)){
      const {error}=await db.auth.mfa.unenroll({factorId:factor.id});
      if(error)throw error;
     }
     if(!current(request))return;
     const {data:enrollment,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:factorName});
     if(error)throw error;
     if(current(request))showVerification([enrollment],enrollment,request);
    }catch{
     if(current(request)){status.textContent='تعذّر إعداد التحقق. حاولي مرة ثانية.';start.disabled=false}
    }
   };
  }catch{
   if(current(request))status.textContent='تعذّر فتح إدارة أُنس. أغلقي اللوحة وحاولي مرة ثانية.';
  }
 }
 open.onclick=()=>{
  if(!access||dialog.open)return;
  opened=true;
  clear();
  dialog.showModal();
  load(generation);
 };
 document.getElementById('team-admin-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
  clear();
  if(access&&open.getClientRects().length)open.focus();
 });
 return {
  get opened(){return opened},
  setAccess(allowed){
   access=allowed;
   entry.hidden=!allowed;
   if(!allowed){opened=false;if(dialog.open)dialog.close();clear()}
  }
 };
}
