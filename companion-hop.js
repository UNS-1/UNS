const HOME_HOP_DURATION=760;
const homeHopTimers=new WeakMap();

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
 clearTimeout(homeHopTimers.get(button));
 const image=button.querySelector('img');
 const shadow=button.querySelector('.home-hop-shadow');
 const status=button.nextElementSibling;
 const reduced=ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const floating=['whale','cloud','butterfly','owl','star'].includes(button.querySelector('[data-buddy]').dataset.buddy);
 for(const target of [image,shadow]){
  for(const animation of target.getAnimations())animation.cancel();
 }
 button.classList.add('is-hopping');
 status.textContent=reduced?
  studioWords('رفيقك معك','Your companion is here'):
  studioWords('رفيقك يقفز','Your companion hops');

 if(!reduced){
  const lift='cubic-bezier(.24,.65,.42,1)';
  const land='cubic-bezier(.56,0,.75,.42)';
  image.animate([
   {transform:'translateY(0)',offset:0,easing:lift},
   {transform:floating?'translate(4%,-19%) rotate(-7deg)':'translateY(-19%)',offset:.26,easing:land},
   {transform:'translateY(0)',offset:.51,easing:lift},
   {transform:floating?'translate(-2%,-8%) rotate(4deg)':'translateY(-8%)',offset:.69,easing:land},
   {transform:'translateY(0)',offset:.88},
   {transform:'translateY(0)',offset:1}
  ],HOME_HOP_DURATION);
  shadow.animate([
   {transform:'scale(1)',opacity:.30,offset:0,easing:lift},
   {transform:'scale(.70)',opacity:.14,offset:.26,easing:land},
   {transform:'scale(1)',opacity:.30,offset:.51,easing:lift},
   {transform:'scale(.84)',opacity:.20,offset:.69,easing:land},
   {transform:'scale(1)',opacity:.30,offset:.88},
   {transform:'scale(1)',opacity:.30,offset:1}
  ],HOME_HOP_DURATION);
 }
 homeHopTimers.set(button,setTimeout(()=>{
  button.classList.remove('is-hopping');
  status.textContent='';
  homeHopTimers.delete(button);
 },HOME_HOP_DURATION+100));
}
