const STUDIO_TABS=[
 ['cast','الشخصية','Character'],
 ['look','المظهر','Appearance'],
 ['talk','الاسم والكلام','Name and messages']
];
// Two illustrated colours and two fitted outfits per companion, in sprite-sheet order.
const STUDIO_WARDROBE={
 star:{previousColor:'#ee9e5c',colors:[['#7cb6e3','أزرق سماوي','Sky blue'],['#e397a9','وردي دافئ','Warm pink']],outfits:[['ربطة خضراء','Green ribbon'],['تاج ذهبي','Golden crown']]},
 fox:{previousColor:'#ba613f',colors:[['#dfc5a1','رملي فاتح','Light sand'],['#777883','رمادي فضي','Silver gray']],outfits:[['منديل منقّش','Checked bandana'],['سترة الغابة','Woodland vest']]},
 bunny:{colors:[['#bd997a','بنّي فاتح','Fawn'],['#777784','رمادي فحمي','Charcoal gray']],outfits:[['سترة وردية','Pink cardigan'],['سروال بحمّالتين','Blue overalls']]},
 bear:{colors:[['#dfc6a5','كريمي','Cream'],['#865b45','بني كاكاو','Cocoa brown']],outfits:[['سترة صوفية','Knitted cardigan'],['قبعة الرحلات','Explorer hat']]},
 owl:{colors:[['#a17756','بني القرفة','Cinnamon brown'],['#a8a7ae','رمادي ثلجي','Snow gray']],outfits:[['نظارة القراءة','Reading glasses'],['رداء أخضر','Green cape']]},
 cloud:{colors:[['#e9a3a3','وردي الفجر','Dawn pink'],['#b7a0d8','بنفسجي فاتح','Soft lilac']],outfits:[['مشبك النجمة','Star clip'],['وشاح أصفر','Yellow scarf']]},
 butterfly:{colors:[['#6599d6','أزرق سماوي','Azure blue'],['#e3854c','برتقالي دافئ','Warm orange']],outfits:[['فيونكة صفراء','Yellow bow'],['طوق أوراق','Leaf crown']]},
 whale:{colors:[['#4775a3','أزرق المحيط','Ocean blue'],['#67b6ad','فيروزي','Seafoam teal']],outfits:[['ياقة البحّار','Sailor collar'],['قبّعة البحّار','Sailor cap']]},
 dino:{previousColor:'#7ca14f',colors:[['#a392cc','بنفسجي ليلكي','Lilac purple'],['#ce9f63','رملي ذهبي','Golden sand']],outfits:[['منديل بنفسجي','Lilac neckerchief'],['حقيبة المستكشف','Explorer backpack']]},
 robot:{colors:[['#b57754','نحاسي','Copper'],['#59a995','أخضر يشمي','Jade green']],outfits:[['سمّاعات برتقالية','Orange headphones'],['سترة المهندس','Mechanic vest']]}
};

function studioColors(type){
 return [[COMP_DEF[type],'اللون الأصلي','Original colour'],...STUDIO_WARDROBE[type].colors];
}
function studioColorIndex(comp){
 if(comp.c===STUDIO_WARDROBE[comp.t].previousColor)return 1;
 const index=studioColors(comp.t).findIndex(([color])=>color===comp.c);
 return Math.max(0,index);
}
function studioOutfitIndex(comp){
 return comp.studioOutfit?Number(comp.studioOutfit.slice(-1)):0;
}
function studioPortrait(type,color,outfit=0){
 const revision=color===1&&STUDIO_WARDROBE[type].previousColor?'-v2':'';
 if(outfit){
  const suffix=color?`-color-${color}`:'';
  return `buddy-art/wardrobe/${type}-outfit-${outfit}${suffix}${revision}.webp`;
 }
 return color?`buddy-art/wardrobe/${type}-color-${color}${revision}.webp`:`buddy-art/${type}.webp`;
}
function studioWords(ar,en){return ST.lang==='ar'?ar:en}
function studioLabel(labels){return labels[ST.lang==='ar'?0:1]}
function studioFocus(id){
 document.getElementById(id)?.focus({preventScroll:true});
}
function studioTab(tab){
 if(!STUDIO_TABS.some(([key])=>key===tab))return;
 ST.companionStudioTab=tab;
 R();
 studioFocus('studio-tab-'+tab);
}
function studioSelectCharacter(type,quiet){
 const comp=compOf();
 if(!COMP_TYPES.includes(type))return;
 if(comp.t===type&&comp.a==='none'&&(comp.c===COMP_DEF[type]||studioColorIndex(comp))){
  if(!quiet)R();
  return;
 }
 saveComp({...comp,t:type,c:COMP_DEF[type],a:'none'},quiet);
}
function studioChange(key,value,focus){
 if(key==='t')studioSelectCharacter(value);
 else setComp(key,value);
 studioFocus(focus);
 if(key==='t'&&!document.body.classList.contains('rm')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelector('.studio-model')?.animate(
   [{transform:'translateY(5px) scale(.95)'},{transform:'translateY(-3px) scale(1.02)',offset:.65},{transform:'none'}],
   {duration:360,easing:'ease-out'}
  );
 }
}
function studioRename(value){
 setCompName(value);
 const name=document.getElementById('studio-selected-name');
 if(name)name.textContent=compCName();
}
function studioGreeting(){
 const line=document.getElementById('studio-greeting');
 if(!line||compTalk()==='off')return;
 ST.cs.sample=compMessage('greet',compCtx({last:ST.cs.sample}));
 line.textContent=ST.cs.sample;
}
function studioChooseLook(kind,index){
 const comp=compOf();
 const next={...comp,a:'none'};
 if(kind==='color'){
  const color=studioColors(comp.t)[index];
  if(!color)return;
  next.c=color[0];
 }else if(kind==='outfit'&&Number.isInteger(index)&&index>=0&&index<=STUDIO_WARDROBE[comp.t].outfits.length){
  next.c=studioColors(comp.t)[studioColorIndex(comp)][0];
  if(index)next.studioOutfit=comp.t+'-'+index;
  else delete next.studioOutfit;
 }else return;
 saveComp(next);
 studioFocus('studio-'+kind+'-'+index);
}
function studioImage(comp,className='companion-portrait',size=344){
 const source=studioPortrait(comp.t,studioColorIndex(comp),studioOutfitIndex(comp));
 return `<img class="${className}" src="${source}" width="${size}" height="${size}" alt="">`;
}
function studioModel(comp){
 return `<div class="studio-model">${studioImage(comp,'studio-character-art')}</div>`;
}
function studioCharacters(comp){
 return `<section aria-labelledby="studio-panel-heading">
 <h2 id="studio-panel-heading">${studioWords('اختر رفيقك','Choose your companion')}</h2>
 <div class="studio-cast">${COMP_TYPES.map(key=>`<button type="button" id="studio-character-${key}" aria-pressed="${comp.t===key}"
 onclick="studioChange('t','${key}','studio-character-${key}')">
 ${studioImage(comp.t===key?comp:{t:key,c:COMP_DEF[key]},'companion-portrait',94)}<span>${studioLabel(COMP_NAMES[key])}</span></button>`).join('')}</div>
 </section>`;
}
function studioLookCard(kind,index,image,label,active){
 return `<button type="button" id="studio-${kind}-${index}" aria-pressed="${active}"
 onclick="studioChooseLook('${kind}',${index})"><img src="${image}" width="96" height="96" alt=""><span>${label}</span></button>`;
}
function studioLook(comp){
 const colorIndex=studioColorIndex(comp);
 const outfitIndex=studioOutfitIndex(comp);
 const outfits=[['بدون إكسسوار','No accessory'],...STUDIO_WARDROBE[comp.t].outfits];
 const colorTitle=studioWords('ألوان الرفيق','Companion colours');
 const outfitTitle=studioWords('لبس اللون المختار','Outfits for this colour');
 return `<section aria-labelledby="studio-panel-heading">
 <h2 id="studio-panel-heading">${studioWords('اختر مظهر رفيقك','Choose a look for your companion')}</h2>
 <h3 id="studio-color-title">${colorTitle}</h3>
 <div class="studio-looks" role="group" aria-labelledby="studio-color-title">
 ${studioColors(comp.t).map(([,ar,en],index)=>studioLookCard('color',index,
  studioPortrait(comp.t,index),studioWords(ar,en),colorIndex===index)).join('')}
 </div>
 <h3 id="studio-outfit-title">${outfitTitle}</h3>
 <div class="studio-looks" role="group" aria-labelledby="studio-outfit-title">
 ${outfits.map((labels,index)=>studioLookCard('outfit',index,
  studioPortrait(comp.t,colorIndex,index),studioLabel(labels),outfitIndex===index)).join('')}
 </div></section>`;
}
function studioTalk(comp){
 const talkLabels={
  normal:studioWords('يتكلّم','Talks'),
  quiet:studioWords('يتكلّم قليلًا','Talks less'),
  off:studioWords('صامت','Silent')
 };
 return `<section aria-labelledby="studio-panel-heading">
 <h2 id="studio-panel-heading">${studioWords('الاسم والكلام','Name and messages')}</h2>
 <label class="studio-name-field"><span>${t('cp_name')}</span>
 <input type="text" id="cpn" maxlength="14" autocomplete="off" value="${esc(comp.n)}" placeholder="${esc(compNameOf({t:comp.t},ST.lang))}" oninput="studioRename(this.value)"></label>
 <h3>${t('cp_talk')}</h3>
 <div class="studio-talk-options" role="group" aria-label="${t('cp_talk')}">
 ${COMP_Q.map(key=>`<button type="button" id="studio-talk-${key}" aria-pressed="${comp.q===key}"
 onclick="studioChange('q','${key}','studio-talk-${key}')">${talkLabels[key]}</button>`).join('')}
 </div>
 ${comp.q!=='off'?`<div class="studio-sample"><button type="button" onclick="studioGreeting()">${studioWords('جرّب التحية','Try a greeting')}</button>
 <p id="studio-greeting" aria-live="polite">${esc(ST.cs.sample||'')}</p></div>`:''}
 </section>`;
}
function companionStudioView(){
 const comp=compOf();
 const tab=ST.companionStudioTab||'cast';
 return `<section class="companion-studio" aria-labelledby="studio-title">
 <div class="studio-heading"><h1 id="studio-title">${studioWords('رفيقي','My companion')}</h1>
 <button class="studio-back" type="button" onclick="go('home')">${t('back')}</button></div>
 <div class="studio-layout">
 <div class="studio-stage">
 <img class="studio-room-art" src="buddy-art/studio.webp" width="1200" height="800" alt="">
 ${studioModel(comp)}
 <strong id="studio-selected-name">${esc(compCName())}</strong>
 </div>
 <div class="studio-controls">
 <div class="studio-tabs" role="group" aria-label="${studioWords('أقسام تخصيص رفيقي','Companion customization')}">
 ${STUDIO_TABS.map(([key,ar,en])=>`<button type="button" id="studio-tab-${key}" aria-pressed="${tab===key}" onclick="studioTab('${key}')">${studioWords(ar,en)}</button>`).join('')}
 </div>
 <div class="studio-panel">
 ${tab==='look'?studioLook(comp):tab==='talk'?studioTalk(comp):studioCharacters(comp)}
 </div></div></div>
 <details class="studio-about"><summary>${studioWords('عن رفيقي','About my companion')}</summary><p>${t('cp_note')}</p></details>
 </section>`;
}
