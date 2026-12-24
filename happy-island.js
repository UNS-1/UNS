const HAPPY_ISLAND_GROUPS=[
 ['create','ارسم ولوّن','Draw and colour',[
  ['draw','easel','draw'],['album','colour','gm3']
 ]],
 ['play','العب واكتشف','Play and explore',[
  ['puzzle','pieces','pz'],['mem','memory','gm1'],['match','bubbles','gm2']
 ]],
 ['duo','نلعب مع بعض','Play together',[
  ['chess','book','chess'],['five-line','bubbles','five-line']
 ]],
 ['imagine','حكايات ونجوم','Stories and stars',[
  ['story','book','gm4'],['star','rocket',null],['jar','jar',null]
 ]]
];
function happyIslandWord(ar,en){return ST.lang==='ar'?ar:en}
function happyIslandCard([route,art,label]){
 const together=route==='star-together';
 const duo=route==='chess'||route==='five-line';
 const duoLabel=route==='chess'?happyIslandWord('شطرنج أُنس','UNS Chess'):happyIslandWord('خمسة على خط','Five in a Row');
 const name=route==='jar'?happyIslandWord('مرطبان النجوم','Star jar'):duo?duoLabel:together?happyIslandWord('نوصّل النجمة لبيتها','Let’s Bring the Star Home'):label?t(label):spUi().title;
 const practice=together?happyIslandWord('للاعبين إلى أربعة','For 2 to 4 players'):route==='star'&&!dtUnlocked()?dgText('مغلقة بانتظار مراجعة الأهل','Locked pending parent review'):'';
 return `<button ${duo?'title="'+happyIslandWord("لاعبان على نفس الجهاز","Two players on one device")+'"':""} class="happy-island-card" data-happy-route="${route}" type="button" onclick="go('${route}')">
 <span class="happy-island-art"><img src="${route==='jar'?'happy-art/jar.webp':duo?(route==='chess'?'duo-art/pieces/wn.webp':'happy-art/five.svg'):together?'buddy-art/star.webp':'happy-art/'+art+'.webp'}" width="180" height="180" alt="" decoding="async"></span>
 <span class="happy-island-card-copy"><strong>${name}</strong>${practice?`<small>${practice}</small>`:''}</span>
 </button>`;
}
function happyIslandView(){
 return `<section class="happy-island" aria-labelledby="happy-island-title">
 <div class="happy-island-nav">
  ${siteBack("go('home')")}
  <button type="button" onclick="go('jour')">${t('jour')}</button>
 </div>
 <section class="happy-island-hero" aria-labelledby="happy-island-title">
  <div class="happy-island-copy"><h1 id="happy-island-title">${t('n_s')}</h1>
  <p>${happyIslandWord('ارسم، العب مع عائلتك، أو اختر حكاية.','Draw, play with family or choose a story.')}</p></div>
  <img class="happy-island-scenery" src="happy-art/island.webp" width="1200" height="800" alt="">
 </section>
 <div class="happy-island-groups">
  ${HAPPY_ISLAND_GROUPS.map(([key,ar,en,cards])=>`<section class="happy-island-group" data-happy-group="${key}" aria-labelledby="happy-island-${key}">
   <h2 id="happy-island-${key}">${happyIslandWord(ar,en)}</h2>
   <div class="happy-island-grid">${cards.map(happyIslandCard).join('')}</div></section>`).join('')}
 </div></section>`;
}
