// Only fixed sample numbers and guardian slots are stored. No patient data.
const Trial39=(()=>{
 const x=(a,b)=>studioWords(a,b),id=k=>document.getElementById(k);
 let storage;
 try{storage=window.localStorage}catch{}
 const scope='uns_sample_guard_39';
 const now=()=>Date.now();
 function hasKey(){try{return storage.getItem('uns_device_login')==='yes'}catch{return false}}
 function remember(){try{storage.setItem('uns_device_login','yes')}catch{}}
 function load(){
  const rows=JSON.parse(storage.getItem(scope)||'[]');
  return rows.filter(r=>/^p[1-8]$/.test(r.child)&&Number.isInteger(r.slot)&&r.slot>=0&&r.slot<5&&/^DEMO[A-F2-9GH]{8}$/.test(r.code)&&r.created>now()-86400000);
 }
 function write(rows){storage.setItem(scope,JSON.stringify(rows))}
 const label=n=>[x('الأم','Mother'),x('الأب','Father'),...['3','4','5'].map(i=>x('ولي أمر ','Guardian ')+i)][n];
 function box(child){
  return `<div class="ga-manager" id="trial-box" data-child="${child}">
   <p>${x('للتجربة فقط على هذا المتصفح.','Practice only, in this browser.')}</p>
   <div class="guardian-issue"><select id="trial-slot" aria-label="${x('ولي الأمر','Guardian')}">${[0,1,2,3,4].map(i=>`<option value="${i}">${label(i)}</option>`).join('')}</select>
   <button class="nurse-primary" onclick="Trial39.act('issue')">${x('إصدار كود تجريبي','Issue demo code')}</button></div>
   <div id="trial-list" aria-live="polite"></div>
  </div>`;
 }
 function refresh(){
  const list=id('trial-list');
  if(!list)return;
  try{
   const rows=load().filter(r=>r.child===id('trial-box').dataset.child);
   const html=rows.map(r=>{
    const expired=r.exp<=now(),pending=!r.used&&!expired;
    return `<div class="ga-row"><strong>${label(r.slot)} · ${expired?x('انتهت المهلة','Expired'):pending?x('بانتظار التفعيل','Pending'):x('مفعّل','Active')}</strong>
     <div><button onclick="Trial39.act('replace',${r.slot})">${x('كود بديل','Replace code')}</button><button class="ga-revoke" onclick="Trial39.act('revoke',${r.slot})">${x('سحب الصلاحية','Revoke')}</button></div></div>
     ${pending?`<section class="ga-code"><code dir="ltr">${r.code.match(/.{4}/g).join('-')}</code><button onclick="copyTxt('${r.code}',this)">${x('نسخ الكود','Copy code')}</button><a target="_blank" rel="noopener" href="./#family-code=${r.code}">${x('جرّب الكود كولي أمر','Try as guardian')}</a></section>`:''}`;
   }).join('');
   if(list.dataset.content!==html){
    list.innerHTML=html;list.dataset.content=html;
    const next=[0,1,2,3,4].find(n=>!rows.some(r=>r.slot===n));
    if(next!==undefined)id('trial-slot').value=next;
   }
  }catch{list.textContent=x('اسمحوا بالتخزين في المتصفح لتجربة الربط.','Allow browser storage to try linking.')}
 }
 function act(op,slot=Number(id('trial-slot').value)){
  const child=id('trial-box').dataset.child;
  try{
   let rows=load(),old=rows.find(r=>r.child===child&&r.slot===slot);
   if(old&&!confirm(label(slot)+' — '+(op==='revoke'?x('سحب الصلاحية؟','Revoke access?'):x('إلغاء الدخول السابق وإصدار كود بديل؟','Replace previous access?'))))return;
   rows=rows.filter(r=>r!==old);
   if(op!=='revoke')rows.unshift({child,slot,created:now(),exp:now()+900000,code:'DEMO'+crypto.randomUUID().slice(0,8).toUpperCase().replaceAll('0','G').replaceAll('1','H')});
   write(rows);refresh();
  }catch{refresh()}
 }
 function redeem(code){
  const rows=load(),r=rows.find(r=>r.code===code&&!r.used&&r.exp>now());
  if(!r)throw 'invalid';
  r.used=true;r.exp=now()+1800000;write(rows);
  return {key:'trial-'+code};
 }
 function check(key){
  const r=load().find(r=>'trial-'+r.code===key&&r.used&&r.exp>now());
  if(!r)throw 'closed';
  return {child:'sample-'+r.child,name:r.child==='p2'?x('سُلاف','Sulaf'):r.child==='p3'?x('ياسر','Yaser'):x('طفل تجريبي ','Demo child ')+r.child.slice(1),nurse:x('فريق أُنس التجريبي','Demo care team'),band:r.child==='p3'?'7-8':'9-10'};
 }
 addEventListener('storage',e=>{if(e.key===scope)refresh()});
 setInterval(()=>{if(!document.hidden&&id('trial-box'))refresh()},3000);
 return {act,refresh,box,redeem,check,hasKey,remember,exit(key){write(load().filter(r=>'trial-'+r.code!==key))}};
})();
