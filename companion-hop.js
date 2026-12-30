const homeHops=new WeakMap();
const HOME_HOP_STYLE={
 star:{height:.13,drift:.025,duration:710},
 cloud:{height:.09,drift:.055,duration:850},
 butterfly:{height:.13,drift:.054,duration:730},
 owl:{height:.11,drift:.03,duration:760},
 whale:{height:.075,drift:.047,duration:880},
 bunny:{height:.17,drift:0,duration:640},
 fox:{height:.115,drift:0,duration:660},
 bear:{height:.07,drift:0,duration:680},
 dino:{height:.085,drift:0,duration:680},
 robot:{height:.08,drift:0,duration:640}
};

function homeHopButton(comp,{welcome=false,fullScene=false}={}){
 const label=studioWords('اضغط ليقفز رفيقك','Tap to make your companion hop');
 return `<button type="button" ${welcome?'':'id="hav"'} class="home-companion-hop${welcome?' welcome-world-hop':fullScene?' garden-world-hop':''}" onclick="hopHomeCompanion(this)" aria-label="${label}">
  <span class="home-hop-portrait${welcome||fullScene?' buddy-world':''}" data-buddy="${comp.t}">
   <span class="home-hop-shadow" aria-hidden="true"></span>
   ${studioImage(comp,'home-companion-art',welcome?360:138)}
  </span>
  <span class="home-hop-label">${studioWords('اضغط ليقفز','Make it hop')}</span>
 </button><span ${welcome?'':'id="home-hop-status"'} class="home-hop-status" role="status"></span>`;
}

function hopHomeCompanion(button){
 const running=homeHops.get(button);
 if(running)return;
 const image=button.querySelector('.home-companion-art');
 const shadow=button.querySelector('.home-hop-shadow');
 const portrait=button.querySelector('.home-hop-portrait');
 const status=button.nextElementSibling;
 if(!image?.complete||!image.naturalWidth)return;
 const reduced=ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){
  status.textContent=studioWords('رفيقك معك','Your companion is here');
  return;
 }
 const {height,drift,duration}=HOME_HOP_STYLE[portrait.dataset.buddy]||HOME_HOP_STYLE.star;
 const bounds=image.getBoundingClientRect();
 // A continuous arc starts and finishes at the same pose. Use the available
 // headroom so larger companions do not jump out of the scene on small screens.
 const amplitude=Math.min(bounds.height*height,Math.max(4,bounds.top-portrait.getBoundingClientRect().top-3));
 const direction=document.documentElement.dir==='rtl'?-1:1;
 const frames=Array.from({length:25},(_,index)=>{
  const progress=index/24;
  const arc=Math.sin(Math.PI*progress)**(drift?2:1.35);
  const horizontal=Math.sin(progress*Math.PI*2)*arc*bounds.width*drift*direction;
  return {transform:`translate3d(${horizontal}px,${-amplitude*arc}px,0)`};
 });
 button.classList.add('is-hopping');
 status.textContent=studioWords('رفيقك يقفز','Your companion hops');
 const motion=image.animate(frames,{duration,easing:'linear'});
 const shadowMotion=drift?null:shadow.animate(
  [{scale:1,opacity:.30},{scale:.82,opacity:.19},{scale:1,opacity:.30}],
  {duration,easing:'ease-in-out'}
 );
 homeHops.set(button,motion);
 const finish=()=>{
  if(homeHops.get(button)!==motion)return;
  shadowMotion?.cancel();
  homeHops.delete(button);
  button.classList.remove('is-hopping');
  status.textContent='';
 };
 motion.finished.then(finish,finish);
}
