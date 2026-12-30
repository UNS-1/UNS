const GA=(()=>{
 const x=(a,b)=>S.lang==='ar'?a:b, el=id=>document.getElementById(id);
 let issued=null;
 function fail(e){if(el('ga-error'))el('ga-error').textContent=e==='duplicate'?x('هذا الاسم مستخدم. اختاروا كودًا بديلًا أو اسمًا آخر.','Label in use. Replace the code or choose another label.'):x('تعذّر إتمام الطلب. تحققوا من الاتصال والصلاحية ثم حدّثوا القائمة.','Request failed. Check connection and permission, then refresh.')}
 function toggle(id){
  const host=el('guard-'+id),show=!host.firstElementChild;
  document.querySelectorAll('.guard-host').forEach(n=>n.replaceChildren());
  document.querySelectorAll('[aria-controls^="guard-"]').forEach(n=>n.setAttribute('aria-expanded','false'));
  issued=null;
  if(show){host.innerHTML=staffBox(id);host.previousElementSibling.setAttribute('aria-expanded','true')}
 }
 function qr(code){
   const q=qrcode(0,'M');q.addData('https://uns-1.github.io/UNS/#family-code='+code);q.make();
   return q.createDataURL(6,24)
 }
 async function copy(code,b){
  try{await navigator.clipboard.writeText(code);b.textContent=x('تم النسخ','Copied')}catch{b.textContent=x('انسخوا الكود يدويًا','Copy manually')}
 }
 function staffBox(child){
  setTimeout(()=>refresh(child),0);
  return `<div class="ga-manager" data-child="${child}">
   <form class="family-sheet ga-form" onsubmit="GA.manage('issue','',this.elements.alias.value);return false">
   <label for="ga-label">${x('اسم يميّز ولي الأمر','Guardian label')}</label>
   <input id="ga-label" name="alias" autocomplete="off" maxlength="32" required pattern=".*\\S.*" placeholder="${x('مثلاً أم سُلاف','e.g. Sulaf’s mother')}">
   <label class="ga-consent"><input type="checkbox" required>${x('تحققت من هوية ولي الأمر وحقّه في الاطلاع على هذا الملف.','I verified identity and permission to access this file.')}</label>
   <label class="ga-consent"><input type="checkbox" id="ga-report-consent">${x('وثّقت موافقة ولي الأمر على حفظ بلاغات المشاعر والأعراض في ملف الطفل.','I documented guardian consent to save feelings and symptom reports in this file.')}</label>
   <button class="family-primary">${x('إصدار كود خاص','Issue personal code')}</button></form>
   <p id="ga-error" role="alert"></p><div id="ga-result"></div>
   <section class="family-sheet"><div class="ga-row"><h2>${x('صلاحيات الأسرة','Family access')}</h2><button onclick="GA.refresh('${child}')">${x('تحديث','Refresh')}</button></div><div id="ga-list" aria-live="polite"></div></section></div>`;
 }
 const current=()=>document.querySelector('.ga-manager')?.dataset.child;
 async function staff(op,data){
  const recordConsent=op==='issue'&&el('ga-report-consent')?.checked;
  const {data:r,error}=recordConsent
   ? await sb.rpc('uns_issue_with_consent',{c:data.child,label_in:data.label,verified:!!data.verified})
   : await sb.rpc('uns_guard_staff',{c:data.child,op,label_in:data.label||null,target:data.id||null,verified:!!data.verified});
  if(error)throw error.code==='23505'?'duplicate':'network';
  return r;
 }
 const statuses={pending:['بانتظار التفعيل','Pending'],active:['مفعّل','Active'],expired:['انتهت المهلة','Expired'],revoked:['مسحوبة','Revoked']};
 async function refresh(child){
  if(current()!==child)return;
  try{
   const {rows}=await staff('list',{child});
   if(current()!==child)return;
   
   const list=el('ga-list'), signature=JSON.stringify([S.lang,rows]);
   if(list.dataset.signature!==signature){
   list.dataset.signature=signature;
   list.innerHTML=rows.map(r=>`<div class="ga-row"><strong>${esc(r.label)} · ${x(...statuses[r.status])}</strong><div>
   <button onclick="GA.manage('replace','${r.id}')">${x('كود بديل','Replace code')}</button>
   ${r.status!=='revoked'?`<button class="ga-revoke" onclick="GA.manage('revoke','${r.id}')">${x('سحب الصلاحية','Revoke')}</button>`:''}</div></div>`).join('')||`<p>${x('لم يُصدر أي كود لهذا الطفل بعد.','No codes issued for this child yet.')}</p>`;
   }
   if(issued && (issued.child!==child||issued.expires*1000<=Date.now()||!rows.some(r=>r.status==='pending'&&r.label===issued.label)))issued=null;
   el('ga-result').innerHTML=issued?`<section class="family-sheet ga-code"><img src="${qr(issued.code)}" class="ga-family-qr" alt="${x('رمز ربط ولي الأمر','Guardian link QR code')}"><div><strong>${esc(issued.label)}</strong><code dir="ltr">${issued.code.match(/.{4}/g).join('-')}</code>
   <p>${x('لمرة واحدة حتى ','Single use until ')}${new Date(issued.expires*1000).toLocaleTimeString(S.lang)}</p>
   <button onclick="GA.copy('${issued.code}',this)">${x('نسخ الكود','Copy code')}</button>
   <a href="./#family-code=${issued.code}" target="_blank" rel="noopener">${x('افتح رابط الربط','Open linking page')}</a></div></section>`:'';
  }catch(e){fail(e)}
 }
 async function manage(op,id,label){
  const child=current();
  if(!child||GA.busy)return;
  if(label)label=label.trim().replace(/\s+/g,' ');
  if(id&&!confirm(document.querySelector('#ga-list button[onclick*="'+id+'"]').closest('.ga-row').querySelector('strong').textContent+' — '+(op==='revoke'?x('سحب صلاحية ولي الأمر المحدّد وإغلاق جلساته؟','Revoke this guardian and close their sessions?'):x('هل تحققت من هوية ولي الأمر؟ المتابعة تلغي الدخول السابق وتصدر كودًا جديدًا.','Identity verified? This ends previous access and issues a new code.'))))return;
  GA.busy=true;
  try{
   el('ga-error').textContent='';
   const r=await staff(op,{child,id,label,verified:true});
   if(child!==current())return;
   issued=r.code?{...r,child}:null;
   if(!issued)el('ga-result').replaceChildren();
   document.querySelector('.ga-manager form').reset();
   await refresh(child);
  }catch(e){fail(e)}finally{GA.busy=false}
 }
 setInterval(()=>{if(current()&&!GA.busy&&!document.hidden)refresh(current());else if(!current())issued=null},15000);
 return {toggle,manage,refresh,copy};
})();
