const PET_HOMES={
 room:['بيت الوسائد','Cushion Cottage'],
 garden:['بيت الزهور','Flower House'],
 forest:['كوخ الغابة','Woodland Cabin'],
 beach:['بيت الشاطئ','Beach House']
};

const PET_MORE_FOOD=[
 ['tuna','🐟','تونة','Tuna','m',['cat']],
 ['kibble','🥣','حبيبات مقرمشة','Crunchy kibble','m',['cat','dog']],
 ['turkey','🍗','قطع الديك الرومي','Turkey bites','m',['cat','dog']],
 ['petpate','🥫','وجبة طرية','Soft pâté','m',['cat','dog']],
 ['pumpkin','🎃','يقطين','Pumpkin','m',['dog','rabbit','hamster','parrot','turtle','duck']],
 ['peas','🫛','بازيلاء','Peas','m',['rabbit','parrot','turtle','duck']],
 ['oats','🌾','شوفان','Oats','m',['rabbit','hamster','parrot','duck']],
 ['cucumber','🥒','خيار','Cucumber','m',['rabbit','hamster','turtle']],
 ['broccoli','🥦','بروكلي','Broccoli','m',['rabbit','hamster','parrot','turtle']],
 ['pepper','🫑','فلفل حلو','Bell pepper','m',['rabbit','parrot']],
 ['berries','🫐','توت أزرق','Blueberries','s',['dog','rabbit','hamster','parrot','duck','hedgehog']],
 ['pear','🍐','كمثرى','Pear','s',['rabbit','hamster','parrot','turtle','hedgehog']],
 ['melon','🍈','شمام','Melon','s',['dog','rabbit','turtle','duck','hedgehog']],
 ['bugs','🪱','وجبة حشرات خيالية','Playtime mealworms','m',['hamster','turtle','duck','hedgehog']],
 ['hedgegame','🥣','طبق القنفذ','Hedgehog bowl','m',['hedgehog']]
];

const PET_MORE_CLOTHES={
 head:[
  ['rain-hat','قبعة المطر','Rain hat','#efd064','#d39536'],
  ['moon-cap','قبعة القمر','Moon cap','#8d7ed6','#f7e4a6'],
  ['berry-beret','بيريه التوت','Berry beret','#e68ba8','#b94d75'],
  ['forest-cap','قبعة الغابة','Forest cap','#a3c594','#5f9871']
 ],
 face:[
  ['mint-round','نظارة نعناعية','Mint round glasses','#9de1ca','#439c82'],
  ['violet-stars','نظارة النجوم','Star glasses','#d8baf4','#8e6ab5'],
  ['sunset-frames','نظارة الغروب','Sunset shades','#ed9d88','#b45562'],
  ['seaside-frames','نظارة البحر','Seaside glasses','#8dd0e8','#427d9d']
 ],
 neck:[
  ['lemon-bandana','منديل ليموني','Lemon bandana','#f6d77c','#b98645'],
  ['cloud-scarf','وشاح الغيمة','Cloud scarf','#a7cceb','#606fb6'],
  ['flower-collar','طوق الزهور','Flower collar','#efacc3','#b44979'],
  ['star-bow','فيونكة النجمة','Star bow','#b3a2ec','#7053ab']
 ],
 body:[
  ['raincoat','معطف مطري','Raincoat','#f2c965','#ac703f'],
  ['mint-pajamas','بيجاما نعناعية','Mint pajamas','#9ad5b3','#48876d'],
  ['berry-overall','سالوبت التوت','Berry overalls','#cf86a8','#a45078'],
  ['stardust-cape','عباءة النجوم','Stardust cape','#a592dc','#5f4b9e'],
  ['ocean-knit','كنزة البحر','Ocean sweater','#80b8d9','#426f9e'],
  ['picnic-vest','سترة النزهة','Picnic vest','#f2a57e','#b25f55']
 ]
};

const petWord=(ar,en)=>ST.lang==='ar'?ar:en;
const petText=s=>esc(String(s)).replace(/'/g,'&#39;');
const petArt=key=>'pet-homes-art/'+key+'.webp';

function registerPetHomeCatalog(clothes,food){
 for(const [slot,items] of Object.entries(PET_MORE_CLOTHES)){
  clothes[slot].push(...items.map(([id,ar,en])=>[id,ar,en]));
 }
 food.push(...PET_MORE_FOOD.map(entry=>entry.slice(0,5)));
}

function registerPetHomeDiets(diets){
 for(const [id,,,,,types] of PET_MORE_FOOD){
  for(const type of types)diets[type].push(id);
 }
}

function petHomeClothesArt(slot,id,tint,edge){
 if(slot==='head'){
  if(id==='berry-beret')return `<path d="M-35 -4Q-45 -33 -11 -37Q16 -46 35 -26Q48 -10 31 -4Z" fill="${tint}" ${PSK}/><path d="M-29 -5Q0 -1 29 -5M0 -37l6 -7" stroke="${edge}" stroke-width="4" stroke-linecap="round"/>`;
  return `<path d="M-30 -5Q-31 -32 0 -36Q27 -34 31 -6L46 0Q26 10 -38 4Q-49 0 -30 -5Z" fill="${tint}" ${PSK}/><path d="M-29 -7Q0 -14 29 -7" fill="none" stroke="${edge}" stroke-width="6"/>${id==='moon-cap'?'<path d="M7 -31Q-9 -19 9 -15Q-13 -10 -13 -23Q-12 -32 7 -31Z" fill="#fff2ad"/>':''}`;
 }
 if(slot==='face'){
  const circles=id==='violet-stars'?
   [-20,20].map(x=>`<path transform="translate(${x} 0)" d="M0 -13l4 8 9 2-7 6 1 10-7-5-8 5 2-10-7-6 9-2Z"/>`).join(''):
   '<rect x="-34" y="-10" width="28" height="20" rx="8"/><rect x="6" y="-10" width="28" height="20" rx="8"/>';
  return `<path d="M-40 -4l7 1M34 -3l6 -1M-6 -1q6 -4 12 0" fill="none" stroke="${edge}" stroke-width="3"/><g fill="${tint}" fill-opacity=".54" stroke="${edge}" stroke-width="3">${circles}</g>`;
 }
 if(slot==='neck'){
  if(id==='star-bow'){
   return `<path d="M0 9Q-18 -7 -31 -4L-26 24Q-9 21 0 13Q9 21 26 24L31 -4Q18 -7 0 9Z" fill="${tint}" stroke="${edge}" stroke-width="2.7"/>
   <path d="M-23 2L-9 9M23 2L9 9" fill="none" stroke="#f8eafa" stroke-width="2"/><circle cy="10" r="6" fill="#f4ce7f" stroke="${edge}" stroke-width="2"/>`;
  }
  if(id==='flower-collar'){
   return `<path d="M-29 2Q0 23 29 2" fill="none" stroke="#7db38d" stroke-width="5" stroke-linecap="round"/>
    ${[-19,0,19].map((x,i)=>`<g transform="translate(${x} ${i===1?14:10})"><path d="M0 -8Q5 -12 6 -5Q13 -5 9 1Q13 7 6 6Q4 13 0 8Q-5 13 -7 6Q-14 6 -10 1Q-13 -5 -6 -5Q-5 -12 0 -8Z" fill="${i===1?'#f3b6c9':'#ffe6ea'}" stroke="${edge}" stroke-width="1.6"/><circle r="2.7" fill="#f6cf82"/></g>`).join('')}`;
  }
  if(id==='cloud-scarf'){
   return `<path d="M-31 1Q0 16 31 1L29 12Q0 30 -29 12Z" fill="${tint}" stroke="${edge}" stroke-width="2.5"/>
    <path d="M9 14L15 40L29 34L22 13Z" fill="${tint}" stroke="${edge}" stroke-width="2.5"/><path d="M-22 9Q0 23 23 9M13 31l13 -5" fill="none" stroke="#ecf7fb" stroke-width="3"/>`;
  }
  return `<path d="M-30 3Q0 20 30 3L26 16Q11 16 7 39Q-9 33 -23 17Z" fill="${tint}" stroke="${edge}" stroke-width="3"/><path d="M-21 10Q0 22 20 11" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".7"/><circle cx="0" cy="20" r="6" fill="#fff1a9" stroke="${edge}" stroke-width="2"/>`;
 }
 return `<rect x="-60" y="-45" width="120" height="90" fill="${tint}"/><path d="M-60 25H60M0 -40V38" stroke="${edge}" stroke-width="5"/>
  <path d="M-27 -38Q0 -8 27 -38M-47 -24l19 20M47 -24 28 -4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4"/>
  ${[-18,18].map(x=>`<path d="M${x-8} 10h16v13q-8 7 -16 0Z" fill="#fff" fill-opacity=".46" stroke="${edge}" stroke-width="2"/>`).join('')}`;
}

function registerPetHomeClothes(art){
 for(const [slot,items] of Object.entries(PET_MORE_CLOTHES)){
  for(const [id,,,tint,edge] of items){
   const render=()=>petHomeClothesArt(slot,id,tint,edge);
   art[slot][id]=slot==='body'?{f:render}:render;
  }
 }
 art.body['stardust-cape']={
  f:()=>`<rect x="-62" y="-44" width="124" height="90" fill="#8970b7"/>
   <path d="M-50 -22Q0 17 50 -22M-60 32H60" fill="none" stroke="#d8c2ed" stroke-width="4"/>
   <path d="M0 -3l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1Z" fill="#ffe0a0" stroke="#5c427e" stroke-width="1.9"/>`,
  b:()=>`<path d="M-31 -28Q-55 -16 -69 43Q-35 56 -7 43Q18 50 61 44Q54 -11 33 -28Z" fill="#7f68b4" stroke="#4e396e" stroke-width="3"/>
   <path d="M-29 -24Q-54 -7 -62 39M31 -24Q51 -7 55 38" fill="none" stroke="#c7b8e7" stroke-width="4"/>
   <path d="M-57 42Q-36 49 -12 41Q22 49 52 42" fill="none" stroke="#f5d193" stroke-width="3" stroke-linecap="round"/>
   ${[-50,-39,43,53].map((x,i)=>`<path transform="translate(${x} ${i%2?23:33})" d="M0 -6L1.8 -2L6 0L1.8 1.8L0 6L-1.8 1.8L-6 0L-1.8 -2Z" fill="#fff0b8"/>`).join('')}`
 };
}

function petHomeFocusKey(){
 return document.activeElement?.getAttribute('data-pet-key')||'';
}

function petHomeRender(){
 const key=petHomeFocusKey();
 R();
 if(key)document.getElementById(key)?.focus({preventScroll:true});
}

function petHomeChoice(tab){
 ST.pt=tab;
 R();
 document.getElementById('pet-tab-'+tab)?.focus({preventScroll:true});
}

function petWardrobe(slot){
 ST.petWardrobe=slot;
 petHomeRender();
}

function petChangeShelter(key){
 const pet=D.pets[ST.pi];
 if(!pet||!Object.hasOwn(PET_HOMES,key))return;
 pet.bg=key;
 petRoomLeave();
 ST.pfx=null;
 ST.pm=petWord('أحبّ بيتي الجديد!','I love my new home!');
 savePets();
 petHomeRender();
}

function petLamp(){
 const pet=D.pets[ST.pi];
 if(!pet)return;
 pet.lamp=pet.lamp===false;
 ST.pm=pet.lamp?petWord('أهلًا بالضوء!','Hello, light!'):petWord('وقت الهدوء.','Time to get cozy.');
 savePets();
 petHomeRender();
}

function petChooseAdoption(type){
 ST.pa=type;
 petHomeRender();
}

function petHomeOpen(index){
 petRoomLeave();
 ST.pi=index;
 ST.pt='home';
 ST.pm='';
 ST.pfx=null;
 go('petcare');
}

function petHomeAdoptStart(){
 ST.pa='cat';
 ST.pn='';
 go('adopt');
}

function petHomeImage(key,className=''){
 return habitatRoom(key,className);
}

function petHomeAskRemove(index){
 const pet=D.pets[index];
 const dialog=document.getElementById('ph-remove-dialog');
 if(!pet||!dialog||dialog.open)return;
 dialog.dataset.index=index;
 dialog.querySelector('#ph-remove-title').textContent=petWord(
  `هل تريد إزالة ${pet.name}؟`,`Remove ${pet.name}?`);
 dialog.showModal();
}
function petHomeConfirmRemove(){
 const dialog=document.getElementById('ph-remove-dialog');
 if(ST.view!=='pets'||!dialog?.open)return;
 const index=Number(dialog.dataset.index);
 const pet=D.pets[index];
 if(!Number.isInteger(index)||!pet)return;
 D.pets.splice(index,1);
 if(ST.pi>=index)ST.pi=Math.max(0,ST.pi-1);
 savePets();
 dialog.close();
 petHomeRender();
 const next=Math.min(index,D.pets.length-1);
 const focus=document.getElementById('ph-options-'+next)||document.querySelector('.ph-intro .ph-main-action');
 focus?.focus({preventScroll:true});
 document.getElementById('ph-remove-status').textContent=petWord(
  `أُزيل ${pet.name} من حيواناتك الأليفة.`,`${pet.name} was removed from your pets.`);
}

function petHomeList(){
 const language=petWord(2,3);
 const pets=D.pets.map((pet,index)=>{
  const type=PT.find(item=>item[0]===pet.type);
  return `<article class="ph-pet-entry">
   <button type="button" class="ph-pet-card" onclick="petHomeOpen(${index})">
    <span class="ph-pet-thumb">${petHomeImage(pet.bg)}${habitatPet(pet,'idle',type[language])}</span>
    <span class="ph-card-caption"><b>${petText(pet.name)}</b><small>${PET_HOMES[pet.bg][language-2]}</small></span>
   </button>
   <details class="ph-pet-options">
    <summary id="ph-options-${index}" aria-label="${petWord('خيارات','Options for')} ${petText(pet.name)}"><span aria-hidden="true">···</span></summary>
    <button type="button" class="ph-pet-remove" onclick="petHomeAskRemove(${index})">${petWord('إزالة الحيوان','Remove pet')}</button>
   </details>
  </article>`;
 }).join('');
 const adopt=D.pets.length<6?`<button class="pri ph-main-action" onclick="petHomeAdoptStart()">${t('pt_adopt')}</button>`:'';
 return back()+`<section class="ph-pets ph-list">
  <div class="ph-intro">
   <div><h1>${t('n_pt')}</h1><p>${petWord('اختر حيوانًا، وجهّز له بيتًا، والعب معه.','Choose a pet, make it a home, and play together.')}</p>${adopt}</div>
   ${habitatWelcome()}
  </div>
  ${pets?`<div class="ph-pet-grid">${pets}</div>`:`<p class="ph-empty">${t('pt_none')}</p>`}
  <p class="ph-note">${t('pt_note')}</p>
  <p id="ph-remove-status" class="ph-remove-status" role="status"></p>
  <dialog id="ph-remove-dialog" class="ph-remove-dialog" aria-labelledby="ph-remove-title" aria-describedby="ph-remove-note">
   <h2 id="ph-remove-title"></h2>
   <p id="ph-remove-note">${petWord('سيُحذف الحيوان وبيته وملابسه من هذا الجهاز.','This removes the pet, its home and outfits from this device.')}</p>
   <form method="dialog" class="ph-remove-actions">
    <button type="submit" autofocus>${petWord('إلغاء','Cancel')}</button>
    <button class="ph-pet-remove" type="button" onclick="petHomeConfirmRemove()">${petWord('إزالة الحيوان','Remove pet')}</button>
   </form>
  </dialog>
 </section>`;
}

function petHomeAdopt(){
 const i=petWord(2,3);
 const type=PT.find(item=>item[0]===ST.pa)||PT[0];
 const draft={type:type[0]};
 const pets=PT.map(item=>`<button type="button" class="ph-species" id="pet-species-${item[0]}" data-pet-key="pet-species-${item[0]}" aria-pressed="${item===type}" onclick="petChooseAdoption('${item[0]}')">
  ${habitatPet({type:item[0]})}<b>${item[i]}</b>
 </button>`).join('');
 return back('pets')+`<section class="ph-pets ph-adopt">
  <h1>${petWord('اختر حيوانك','Choose your pet')}</h1>
  <div class="ph-adopt-layout">
   <div class="ph-preview">${petHomeImage('garden')}${habitatPet(draft,'idle',type[i])}</div>
   <div class="ph-adopt-tools">
    <div class="ph-species-grid" aria-label="${petWord('أنواع الحيوانات','Pet types')}">${pets}</div>
    <label for="pnm">${t('pt_name')}</label>
    <form class="ph-adopt-form" onsubmit="event.preventDefault();adoptPet()">
     <input type="text" id="pnm" maxlength="14" autocomplete="off" placeholder="${type[i]}" value="${petText(ST.pn||'')}" oninput="ST.pn=this.value">
     <button type="submit" class="pri ph-main-action">${t('pt_go')}</button>
    </form>
    ${habitatAdoptLooks(draft)}
   </div>
  </div>
 </section>`;
}

function petHomeItem(id,label,visual,action,pressed){
 return `<button type="button" class="ph-item" id="${id}" data-pet-key="${id}" ${pressed===undefined?'':`aria-pressed="${pressed}"`} onclick="${action}">
  <span class="ph-item-visual" aria-hidden="true">${visual}</span><b>${label}</b>
 </button>`;
}

const PET_HOME_TABS={
 home:['المأوى','Shelter'],feed:['الطعام','Food'],play:['اللعب','Play'],
 bath:['الاستحمام','Bath'],sleep:['النوم','Sleep'],dress:['الملابس','Clothes']
};

function petHomeShelf(pet,tab){
 const i=petWord(1,2);
 if(tab==='home'){
  const choices=Object.entries(PET_HOMES).map(([key,labels])=>
   petHomeItem('pet-place-'+key,labels[i-1],petHomeImage(key),`petChangeShelter('${key}')`,pet.bg===key)).join('');
  return `<h2>${petWord('اختر بيتًا لحيوانك','Choose a home for your pet')}</h2><div class="ph-items ph-shelters">${choices}</div>`;
 }
 if(tab==='dress')return habitatWardrobe(pet);
 if(tab==='feed'){
  const allowed=PDIET[pet.type];
  const favorites=PT.find(item=>item[0]===pet.type)[4].split(',');
  return [['m','g_meal'],['s','g_snack'],['d','g_drink']].map(([group,label])=>{
   const foods=FD.filter(item=>item[4]===group&&allowed.includes(item[0]));
   if(!foods.length)return '';
   return `<h2>${t(label)}</h2><div class="ph-items">${foods.map(item=>petHomeItem(
    'pet-food-'+item[0],item[i+1]+(favorites.includes(item[0])?`<small>${petWord('المفضّل','Favorite')}</small>`:''),
    habitatItem(item[0]),`petDo('feed','${item[0]}')`
   )).join('')}</div>`;
  }).join('');
 }
 const actions=PA[tab]||[];
 return `<h2>${PET_HOME_TABS[tab][i-1]}</h2><div class="ph-items">${actions.map((action,index)=>petHomeItem('pet-action-'+index,action[i],habitatItem(tab+'-'+index),`petDo('${tab}',${index})`)).join('')}</div>`;
}

function petHomeCare(){
 const pet=D.pets[ST.pi];
 if(!pet)return petHomeList();
 const tab=Object.hasOwn(PET_HOME_TABS,ST.pt)?ST.pt:'home';
 habitatWarmPose(pet);
 const visit=petRoomState();
 const trip=visit?.trip;
 const fx=ST.pfx;
 const phase=trip?'walking':fx?.k==='feed'&&fx.choice==='water'?'drink':fx?.k||'idle';
 const direction=trip?trip.to.x<trip.from.x?'left':'right':'';
 const sleepElapsed=phase==='sleep'?Math.max(0,Math.round(performance.now()-fx.started)):0;
 const careElapsed=fx?Math.max(0,Math.round(performance.now()-fx.started)):0;
 const toyChoice=trip?.action?.kind==='play'?trip.action.id:phase==='play'?fx.choice:null;
 const toy=toyChoice===null?'':PET_TOYS[toyChoice];

 const size=PET_REST_PROFILES[pet.type];
 const napLabel=phase==='sleep'?petWord('إيقاظ','Wake up'):
  (trip?.action?.kind==='sleep'||visit?.pending?.action?.kind==='sleep')?petWord('إلغاء القيلولة','Cancel nap'):petWord('وقت القيلولة','Nap time');

 const walking=trip?.action?.kind==='feed'?petWord('في الطريق إلى الصحن…','On the way to the bowl…'):
  trip?.action?.kind==='sleep'?petWord('في الطريق إلى السرير…','On the way to bed…'):
  trip?.action?.kind==='bath'?petWord('في الطريق إلى الحوض…','On the way to the tub…'):
  trip?.action?.kind==='play'?petWord('في الطريق إلى اللعبة…','Going to the toy…'):'';
 const status=String(walking||ST.pm||petWord('المس حيوانك وشاهد كيف يتفاعل.','Tap your pet and see how it reacts.')).replace(/[\p{Extended_Pictographic}️‍]/gu,'').trim();
 const tabArt={home:habitatRoom('garden'),feed:habitatRoom('bowl'),play:habitatItem('play-0'),
  bath:habitatItem('bath-0'),sleep:habitatRoom('bed'),dress:habitatItem('dress')};
 const tabButtons=Object.entries(PET_HOME_TABS).map(([key,label])=>{
  const index=PNEED.indexOf(key);
  const name=label[petWord(0,1)];
  const meter=index>=0?`<span class="ph-need-meter" aria-hidden="true" style="--ph-filled:${pet.m[index]*25}%"></span>`:'';
  return `<button type="button" id="pet-tab-${key}" data-pet-key="pet-tab-${key}" aria-pressed="${key===tab}"
   ${meter?`aria-label="${name} ${pet.m[index]}/4"`:''} onclick="petHomeChoice('${key}')"><span class="habitat-tab-icon" aria-hidden="true">${tabArt[key]}</span>${name}${meter}</button>`;
 }).join('');
 const level=petLvl(pet);
 return back('pets')+`<section class="ph-pets ph-room" data-care-view="${tab}">
  <div class="ph-heading"><div><h1>${petText(pet.name)}</h1><p>${PET_HOMES[pet.bg][petWord(0,1)]}</p></div><span class="ph-friendship">${t('pt_lv')} <b>${level}/5</b></span></div>
  <div class="ph-room-grid">
   <div class="ph-stage-panel">
    <div class="ph-stage ${pet.lamp===false?'ph-dim':''}" data-pet-scene="${pet.bg}" data-phase="${phase}" data-toy="${toy}" data-walk-direction="${direction}" style="--sleep-elapsed:${sleepElapsed}ms;--care-elapsed:${careElapsed}ms;--meal-beat:${PET_MEAL_MS}ms;--meal-intro:${PET_MEAL_INTRO_MS}ms;--bed-width:${size.bedWidth}%;--bed-height:${size.bedHeight}%;--sleeper-width:${size.sleeper}%">
     ${petHomeImage(pet.bg,'ph-room-bg')}
     <span class="ph-stage-light" aria-hidden="true"></span>
     ${petHomeImage('bed','ph-pet-bed ph-bed-back')}
     <div class="habitat-dish-layer" aria-hidden="true">
      ${petHomeImage('bowl','ph-pet-bowl habitat-bowl-rear')}
      ${habitatMeal(visit,fx)}
     </div>
     <div class="ph-furniture" aria-hidden="true">
      ${petHomeImage('bed','ph-pet-bed')}
      ${habitatBowlFront()}
      ${habitatFx(fx,trip)}
     </div>
     ${phase==='sleep'?'<span class="habitat-bedtime-shade" aria-hidden="true"></span><span class="habitat-dream" aria-hidden="true"><i></i><i></i><i></i></span>':''}
     <button type="button" class="ph-room-quick ph-lamp" id="pet-lamp" data-pet-key="pet-lamp" aria-pressed="${pet.lamp!==false}" onclick="petLamp()">${petWord('المصباح','Lamp')}</button>
     <button type="button" class="ph-animal" id="pet-animal" data-pet-key="pet-animal" data-gait="${PET_GAIT[pet.type]}" onclick="petTap()" aria-label="${petText(pet.name)}، ${phase==='sleep'?petWord('إيقاظ الحيوان','wake your pet'):petWord('المسه','tap your pet')}">
      ${habitatPet(pet,phase)}
     </button>
     <button type="button" class="ph-room-quick ph-quick-nap" id="pet-nap" data-pet-key="pet-nap" onclick="petToggleNap()">${napLabel}</button>
    </div>
    <p class="ph-status" role="status">${petText(status)}</p>
   </div>
   <div class="ph-cabinet">
    <nav class="ph-tabs" aria-label="${petWord('العناية بحيوانك','Care for your pet')}">${tabButtons}</nav>
    <div class="ph-shelf">${petHomeShelf(pet,tab)}</div>
   </div>
  </div>
 </section>`;
}
