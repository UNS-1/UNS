const guideData={
 child:['تعرّف على أُنس','Meet Uns','3:59'],
 family:['كيف أساند طفلي مع أُنس؟','Supporting my child with Uns','5:17'],
 nurse:['دليل الكادر الصحي في أُنس','Healthcare team guide to Uns','6:24']
};
function guideCard(role){
 const [ar,en,time]=guideData[role], title=studioWords(ar,en);
 return `<button type="button" class="uns-guide" aria-haspopup="dialog" onclick="guideOpen('${role}')">
 <img src="orientation/${role}.webp" width="70" height="70" alt="">
 <span><strong>${title}</strong><small>${studioWords('فيديو تعريفي بلا صوت','Silent Arabic video')} · <bdi>${time}</bdi></small></span>
 <svg width="42" height="42" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="currentColor"/><path d="M17 12L32 22 17 32Z" fill="white"/></svg></button>`;
}
function guideDismiss(){
 const box=document.getElementById('uns-screen');
 if(!box)return;
 const v=box.querySelector('video');
 v.pause();v.removeAttribute('src');v.load();
 const bar=box.querySelector('#site-header');
 if(bar)document.body.prepend(bar);
 box.close();box.remove();
}
function guideOpen(role,forward=false){
 if(!Object.hasOwn(guideData,role)||document.getElementById('uns-screen'))return;
 if(!forward){
  siteHistorySave();
  history.pushState({...history.state,unsGuide:role},'',location.href);
 }
 const [ar,en]=guideData[role];
 const box=document.createElement('dialog');
 box.id='uns-screen';box.setAttribute('aria-labelledby','guide-name');
 box.innerHTML=`<header><button type="button" autofocus>${studioWords('رجوع','Back')}</button><strong id="guide-name">${studioWords(ar,en)}</strong></header>
 <video controls playsinline preload="metadata" aria-labelledby="guide-name" src="orientation/${role}.mp4"></video>
 <p hidden role="alert">${studioWords('تعذّر تحميل الفيديو. تحقّق من الاتصال.','Check your connection.')} <button type="button">${studioWords('حاول مجددًا','Retry')}</button></p>`;
 document.body.append(box);
 const bar=document.getElementById('site-header');
 box.prepend(bar);box.showModal();
 box.addEventListener('click',event=>{
  const jump=event.target.closest('#top button,#garden-brand');
  if(jump){
   event.preventDefault();event.stopPropagation();
   const dest=jump.id==='garden-brand'?'landing':Object.keys(gardenAreaLabels())[[...bar.querySelectorAll('#top button')].indexOf(jump)];
   const navigate=()=>{guideDismiss();if(dest==='landing')welcomeFromLogo();else if(dest!==ST.view)go(dest)};
   if(history.state?.unsGuide){window.addEventListener('popstate',navigate,{once:true});history.back()}else navigate();
  }
 },true);
 const v=box.querySelector('video'),error=box.querySelector('p');
 const play=()=>{error.hidden=true;v.play().catch(()=>{if(v.error)error.hidden=false})};
 v.onerror=()=>error.hidden=false;
 error.querySelector('button').onclick=()=>{v.load();play()};
 const back=()=>{if(history.state?.unsGuide)history.back();else guideDismiss()};
 box.querySelector('button[autofocus]').onclick=back;
 box.oncancel=e=>{e.preventDefault();back()};
 box.onclick=e=>{if(e.target===box)back()};
 if(!forward)play();
}
