(() => {
 const rates=[.5,.75,1,1.25,1.5,2];
 let rate=1;
 try {const r=Number(sessionStorage.getItem('uns-film-rate'));if(rates.includes(r))rate=r} catch {}
 function change(players,value){
  rate=value;
  try {sessionStorage.setItem('uns-film-rate',String(rate))} catch {}
  for(const player of players){player.defaultPlaybackRate=rate;player.playbackRate=rate}
 }
 function mount(){
  const v=document.querySelector('#hospital-player, #screen video, #duet #v1');
  if(!v)return;
  const pair=v.id==='v1';
  const players=pair?[document.querySelector('#v0'),v]:[v];
  const en=document.documentElement.lang==='en';
  const host=pair?document.querySelector('.tools'):v.id==='hospital-player'?v.closest('.hospital-player'):document.querySelector('#versions');
  if(!host)return;
  let box=host.querySelector('.speed-choice');
  if(box&&box.video===v&&box.en===en)return;
  box?.remove();
  box=document.createElement('label');box.className='speed-choice';box.video=v;box.en=en;
  const choose=document.createElement('select');choose.dir='ltr';
  for(const speed of rates)choose.add(new Option(speed+'×'+(speed===1?(en?'  Normal':'  عادية'):''),speed));
  box.append(en?'Playback speed':'سرعة الفيديو',choose);
  if(v.id==='hospital-player')host.querySelector('.hospital-frame').after(box);
  else host.append(box);
  if(!pair){
   const root=v.closest('dialog,.hospital-watch');
   const file=root?.querySelector('.uns-movie-menu a[data-file-lang="'+(en?'en':'ar')+'"]');
   if(file){
    const a=file.cloneNode(true);
    a.querySelector('span').textContent=en?'Download video':'تنزيل الفيديو';
    a.classList.add('quick-save');
    if(v.id==='hospital-player'){
     const bar=document.createElement('div');bar.className='film-controls';
     box.replaceWith(bar);bar.append(box,a);
    }else host.append(a);
   }
  }
  choose.value=String(rate);
  choose.onchange=()=>change(players,Number(choose.value));
  for(const player of players){player.defaultPlaybackRate=rate;player.playbackRate=rate}
  v.onratechange=()=>{if(v.isConnected&&box.isConnected&&rates.includes(v.playbackRate))choose.value=String(v.playbackRate)};
 }
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']});
 mount();
})();
