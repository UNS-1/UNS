const HABITAT_LOOKS={
 cat:[['ميكانيكي صغير','Little mechanic','#dbe8f2'],['سترة الفراولة','Strawberry jacket','#f5dce5'],['عباءة الساحر','Magician’s cape','#e8dcef']],
 dog:[['مستكشف الغابة','Forest explorer','#ddebd7'],['سترة الفريق','Team jacket','#dae8f5'],['طقم النزهة المربّع','Gingham picnic','#f5d9cd']],
 rabbit:[['بستان الجزر','Carrot gardener','#e1e8d4'],['راقص الباليه','Ballet wrap','#f7e0ed'],['حقيبة ساعي البريد','Little mail carrier','#dce9f4']],
 hamster:[['خبّاز الحلويات','Pastry chef','#fbebc4'],['سائق القطار','Train driver','#d5e9e6'],['عباءة البلوط','Acorn poncho','#f9e0cb']],
 parrot:[['وشاح التوت','Berry shoulder cape','#f6dbeb'],['ياقة البحّار','Sailor bib','#daf0ea'],['راصد القمر','Moon watcher','#e6dff6']],
 turtle:[['صدفة الأزهار','Flower shell quilt','#f6dce5'],['حقائب المستكشف','Explorer saddlebags','#ece5c8'],['أمواج الصدفة','Ocean shell wrap','#d8e5f4']],
 duck:[['معطف قطرات المطر','Raindrop poncho','#f8dcca'],['فيونكة الليلك','Lilac ruffle','#e8def5'],['قبّطان صغير','Little captain','#dce7f1']],
 hedgehog:[['حقيبة الفطر','Mushroom satchel','#f5e2ce'],['سترة الشتاء','Winter quilted vest','#f6dedb'],['أمين المكتبة','Little librarian','#e7dcee']]
};

function habitatLook(value){
 return [1,2,3].includes(value)?value:0;
}
const HABITAT_REPAINTED_ITEMS=new Set([
 'fish','chicken','carrot','seeds','greens','rice','apple','banana','strawberry',
 'bone','cookie','water','coconut','tuna','kibble','turkey','petpate','pumpkin',
 'peas','oats','cucumber','broccoli','pepper','berries','pear','melon','bugs','hedgegame',
 'bath-0','bath-1','bath-2','bath-3','sleep-0','sleep-1','sleep-2'
]);
const HABITAT_REPAINTED_ROOM=new Set(['bed','bowl','tub']);
const HABITAT_ITEM_ALIAS={'sleep-0':'bed','bath-0':'tub'};
const habitatItem=(key,klass='')=>`<img class="${klass}" src="habitat-art/${key.startsWith('play-')?'play':HABITAT_REPAINTED_ITEMS.has(key)?'care':'items'}/${HABITAT_ITEM_ALIAS[key]||key}.webp" alt="" decoding="async">`;
const habitatRoom=(key,klass='')=>`<img class="${klass}" src="habitat-art/${HABITAT_REPAINTED_ROOM.has(key)?'care':'rooms'}/${key}.webp" alt="" decoding="async">`;
const habitatPoseKey=p=>p.type+'-'+habitatLook(p.hlook);
const habitatPoseUrl=(p,kind)=>`habitat-art/${kind==='sleep'?'bedtime':'dining'}/${habitatPoseKey(p)}.webp`;
const HABITAT_POSE_LOADS=new Map();

const habitatMealMotion=p=>habitatPoseUrl(p,'feed').replace('.webp','-meal.webp');
const habitatDrinkLift=url=>url.replace('.webp','-lift.webp');

function habitatReadyPose(p,kind){
 const url=kind==='feed'?habitatMealMotion(p):habitatPoseUrl(p,kind);
 if(!HABITAT_POSE_LOADS.has(url)){
  const sources=kind==='drink'?[url,habitatDrinkLift(url)]:[url];
  const ready=Promise.all(sources.map(src=>{
   const image=new Image();
   image.src=src;
   return image.decode();
  })).then(()=>true,()=>{
   HABITAT_POSE_LOADS.delete(url);
   return false;
  });
  HABITAT_POSE_LOADS.set(url,ready);
 }
 return HABITAT_POSE_LOADS.get(url);
}

function habitatPet(p,phase='idle',label=''){
 const resting=phase==='sleep'||phase==='drink';
 const source=resting?habitatPoseUrl(p,phase):'habitat-art/pets/'+habitatPoseKey(p)+'.webp';
 const figure=phase==='feed'?
  `<span class="habitat-meal-motion" style="--meal-frames:url('${habitatMealMotion(p)}')"></span>`:
  `<img src="${source}" alt="" decoding="${resting?'sync':'async'}" class="habitat-character" data-pose="${phase}">`;
 const lift=phase==='drink'?
  `<img src="${habitatDrinkLift(source)}" alt="" decoding="sync" class="habitat-meal-lift">`:'';
 return `<span class="habitat-pet habitat-coat-${p.c||0}" data-species="${p.type}" data-look="${habitatLook(p.hlook)}" data-pose="${phase}"
  ${label?`role="img" aria-label="${petText(label)}"`:'aria-hidden="true"'}>
  <span class="habitat-actor">${figure}${lift}</span>
 </span>`;
}

function habitatWarmPose(p){
 habitatReadyPose(p,'sleep');
 habitatReadyPose(p,'feed');
}

function habitatWelcome(){
 return `<div class="habitat-welcome" aria-hidden="true">
  ${habitatRoom('garden')}
  ${habitatPet({type:'rabbit',hlook:1})}${habitatPet({type:'cat',hlook:2})}${habitatPet({type:'duck',hlook:3})}
 </div>`;
}

function habitatDress(look){
 const p=D.pets[ST.pi];
 if(!p||p.hlook===look)return;
 petRoomStopAction();
 p.hlook=habitatLook(look);
 ST.pm=look?petWord('جرّبت طقمي الجديد!','I tried on my new outfit!'):petWord('أعدت الطقم إلى الدولاب.','I put the outfit away.');
 petFxStart({k:'wear'});
 savePets();
 petHomeRender();
}

function habitatWardrobe(p){
 const active=habitatLook(p.hlook);
 const label=active?HABITAT_LOOKS[p.type][active-1][petWord(0,1)]:'';
 const looks=HABITAT_LOOKS[p.type].map((entry,index)=>{
  const [ar,en,tone]=entry,look=index+1;
  return `<button class="habitat-look" type="button" id="habitat-look-${look}" data-pet-key="habitat-look-${look}"
   aria-pressed="${look===active}" onclick="habitatDress(${look})" style="--habitat-color:${tone}">
   <span class="habitat-look-model">${habitatPet({...p,hlook:look})}</span><b>${petWord(ar,en)}</b>
  </button>`;
 }).join('');
 return `<div class="ph-closet-head"><div><h2>${petWord('أطقم حيوانك','Your pet’s outfits')}</h2>${label?`<p>${label}</p>`:''}</div>
  <button id="habitat-clear" data-pet-key="habitat-clear" type="button" class="ph-undress" ${active?'':'disabled'} onclick="habitatDress(0)">${petWord('اخلع الطقم','Take off outfit')}</button></div>
  <div class="habitat-looks">${looks}</div>`;
}

const PET_MEAL_MS=650;
const PET_MEAL_INTRO_MS=470;
const PET_MEAL_FIRST_BITE=PET_MEAL_INTRO_MS+275;
const PET_MEAL_BITE_COUNT=5;
const PET_SOLID_MEAL_TIME=PET_MEAL_INTRO_MS+PET_MEAL_MS*PET_MEAL_BITE_COUNT+180;
const PET_PLAY_TIME=4250;
const PET_TOYS=['patchball','yarn','tennis','kite','balloon','drum'];

// Both layers share the original bowl artwork's coordinate system.
const PET_BOWL_PORTIONS=[
 [[251,96,116,12],[291,113,75,-9]],
 [[155,92,107,-9],[226,104,84,14]],
 [[113,112,78,-17],[169,131,102,10]],
 [[191,144,100,-12],[264,144,83,14]],
 [[230,120,89,-8],[229,150,61,8]]
].flatMap((portion,index)=>portion.map(([x,y,width,angle])=>({x,y,width,angle,bite:index+1})))
 .sort((first,second)=>first.y-second.y);

function habitatBowlFront(){
 return `<svg class="ph-pet-bowl habitat-bowl-rim" viewBox="0 0 418 285" aria-hidden="true">
  <defs><clipPath id="habitat-bowl-front"><path d="M0 79H32C37 98 61 114 95 128C115 137 109 170 137 181C162 192 255 190 280 181C305 172 303 140 322 130C353 115 375 100 383 79H418V285H0Z"/></clipPath></defs>
  <image href="habitat-art/care/bowl.webp" width="418" height="285" clip-path="url(#habitat-bowl-front)"/>
 </svg>`;
}

function habitatMeal(visit,fx){
 if(!visit?.dish||(!visit.trip&&fx?.k!=='feed'))return '';
 const key=visit.dish[0];
 const eating=fx?.k==='feed';
 if(key==='water')return `<div class="habitat-full-bowl is-water ${eating?'habitat-sipping':''}" data-food="water" aria-hidden="true"><i></i><i></i></div>`;
 const bites=eating?petBitesServed(fx.started):0;
 return `<svg class="ph-pet-bowl habitat-portioned" data-food="${key}" data-pieces-left="${PET_BOWL_PORTIONS.filter(portion=>portion.bite>bites).length}"
  viewBox="0 0 418 285" aria-hidden="true">
  <defs>
   <clipPath id="habitat-bowl-interior"><path d="M67 91C74 68 127 49 207 49S344 68 350 91C353 103 332 115 307 126C293 137 295 158 274 169C250 180 166 180 142 171C122 164 121 143 111 132C101 121 85 115 74 106C69 101 65 96 67 91Z"/></clipPath>
   <radialGradient id="habitat-meal-shadow"><stop stop-color="#4a283b" stop-opacity=".56"/><stop offset="1" stop-color="#4a283b" stop-opacity="0"/></radialGradient>
  </defs>
  <g clip-path="url(#habitat-bowl-interior)">
   <ellipse class="habitat-meal-shadow" cx="209" cy="148" rx="130" ry="36" fill="url(#habitat-meal-shadow)"/>
   ${PET_BOWL_PORTIONS.map(({x,y,width,angle,bite})=>`<image href="habitat-art/care/${key}.webp" data-bite="${bite}" data-served="${bite>bites}"
    x="${x-width/2}" y="${y-width*.31}" width="${width}" height="${width*.69}" transform="rotate(${angle} ${x} ${y})"/>`).join('')}
  </g>
 </svg>`;
}

function petBitesServed(started){
 return Math.max(0,Math.min(PET_MEAL_BITE_COUNT,1+Math.floor((performance.now()-started-PET_MEAL_FIRST_BITE)/PET_MEAL_MS)));
}

function habitatPlayToy(choice,active){
 const kind=PET_TOYS[choice];
 if(!kind)return '';
 const notes=kind==='drum'?'<i class="toy-pulse"></i><i class="toy-pulse"></i>':'';
 const line=kind==='kite'||kind==='balloon'?'<i class="toy-string"></i>':'';
 return `<div class="habitat-play-prop" data-toy="${kind}" data-playing="${active}" aria-hidden="true">
   ${line}${habitatItem('play-'+choice)}${notes}
  </div>`;
}

function habitatFx(fx,trip){
 const action=trip?.action;
 const kind=action?.kind||fx?.k;
 const choice=action?.id??fx?.choice??0;
 if(kind==='bath'){
  const shower=Number(choice)===1;
  const running=shower&&fx?.k==='bath'&&!trip;
  const tool=Number(choice)>1?habitatItem('bath-'+choice,'habitat-bath-tool'):'';
  const suds=!shower&&fx?.k==='bath'?[0,1,2,3,4].map(i=>`<i style="--bubble:${i}"></i>`).join(''):'';
  const streams=running?`<div class="habitat-shower-water">${[0,1,2,3,4,5,6].map(i=>
   `<i style="--ray:${i};--fall-delay:${i*-.11}s"></i>`).join('')}</div>
   <div class="habitat-shower-splash">${[0,1,2,3].map(i=>`<i style="--splash:${i};--fall-delay:${i*-.16}s"></i>`).join('')}</div>`:'';
  return `<div class="habitat-bath ${shower?'habitat-shower-tub':''}" aria-hidden="true">${habitatRoom('tub')}${tool}${suds}</div>
   ${shower?`<div class="habitat-shower" data-running="${running}" aria-hidden="true">
    <img class="habitat-shower-head" src="habitat-art/care/shower-fixture.webp" alt="">
    ${streams}
   </div>`:''}`;
 }
 if(kind==='play')return habitatPlayToy(choice,fx?.k==='play'&&!trip);
 if(kind==='sleep'&&Number(choice)>0)return `<div class="habitat-bed-item" aria-hidden="true">${habitatItem('sleep-'+choice)}</div>`;
 if(kind==='wear'||kind==='love')return `<div class="habitat-spark" aria-hidden="true">${[0,1,2,3].map(i=>`<i style="--spark:${i}"></i>`).join('')}</div>`;
 return '';
}

function habitatAdoptLooks(p){
 const previews=HABITAT_LOOKS[p.type].map(([ar,en,tone],index)=>
  `<figure style="--habitat-color:${tone}">
   <span class="habitat-look-model">${habitatPet({...p,hlook:index+1})}</span>
   <figcaption>${petWord(ar,en)}</figcaption>
  </figure>`
 ).join('');
 return `<details class="habitat-adopt-looks">
  <summary>${petWord('شاهِد أطقم هذا الحيوان','See this pet’s outfits')}</summary>
  <div class="habitat-looks">${previews}</div>
 </details>`;
}
