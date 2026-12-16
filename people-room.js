const PEOPLE_ROOM_TABS=[
 ['circle','أحبّتي','My people'],
 ['messages','رسائلي','Messages'],
 ['memories','ذكرياتي','Memories']
];
const PEOPLE_ACT_ART=['read','color','music','talk','play'];
function peopleWord(ar,en){return ST.lang==='ar'?ar:en}
function peoplePicture(key,cls=''){
 return `<img class="${cls}" src="people-art/${key}.webp" width="130" height="130" alt="" decoding="async">`;
}
function peopleFocus(id,scroll=false){
 const node=document.getElementById(id);
 if(!node)return;
 node.focus({preventScroll:true});
 if(scroll)node.scrollIntoView({block:'nearest',behavior:'instant'});
}
function peopleTab(tab){
 if(!PEOPLE_ROOM_TABS.some(item=>item[0]===tab))return;
 ST.peopleRoomTab=tab;
 R();
 peopleFocus('people-tab-'+tab);
}
function peopleAdd(){
 pOpen();
 peopleFocus('pn',true);
}
function peopleCancel(){
 pClose();
 peopleFocus('people-add');
}
function peopleSave(){
 const inCabin=ST.peopleCabin||peopleOutside().length>=PEOPLE_TREE_SPOTS.length;
 const person=pSave();
 if(!person){R();peopleFocus('pn');return}
 person.treePlace=inCabin?'cabin':'tree';
 deviceSaveChild();
 if(inCabin){
  ST.peopleCabin=true;
  ST.peopleAlbumPage=Math.floor(peopleCabinEntries().indexOf(person)/PEOPLE_CABIN_SPOTS.length);
 }
 R();
 const id='people-person-'+person.id;
 peopleFocus(id,true);
 if(!ST.rm&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  document.getElementById(id)?.animate(
   [{transform:'scale(.88)',opacity:.45},{transform:'scale(1)',opacity:1}],
   {duration:230,easing:'ease-out'}
  );
 }
}
function peopleSelect(id){
 ST.pi=0;
 pSel(id);
 if(ST.pSel===id){peopleFocus('people-person-heading',true);return}
 peopleFocus('people-person-'+id);
}
function peopleLike(id,activity){
 pLove(id,activity);
 deviceSaveChild();
 peopleFocus('people-like-'+activity);
}
function peopleRemove(id){
 pRemove(id);
 deviceSaveChild();
 peopleFocus('people-circle-heading',true);
}
function peopleNextIdea(){
 ST.pi++;
 R();
 peopleFocus('people-next-idea');
}
function peopleActivity(person){
 const preferred=person?.loves.length?person.loves:[1,2,3,4,5];
 const idea=preferred[(ST.pi||0)%preferred.length];
 return `<section class="people-activity" aria-labelledby="people-activity-heading">
 ${peoplePicture(PEOPLE_ACT_ART[idea-1],'people-activity-art')}
 <div><h3 id="people-activity-heading">${person?peopleWord('وقت معًا','Time together'):peopleWord('فكرة نجرّبها معًا','An idea to try together')}</h3>
 <p aria-live="polite">${t('tt'+idea)}</p>
 <button type="button" class="people-link" id="people-next-idea" onclick="peopleNextIdea()">${peopleWord('فكرة أخرى','Another idea')}</button></div></section>`;
}
function peopleAddForm(){
 const full=!ST.peopleCabin&&peopleOutside().length>=PEOPLE_TREE_SPOTS.length;
 return `<form class="people-form" aria-labelledby="people-form-heading" onsubmit="event.preventDefault();peopleSave()">
  <h2 id="people-form-heading">${(ST.peopleCabin?peopleWord('أضف شخصًا داخل الكوخ','Add someone inside'):peopleWord('أضف شخصًا إلى الشجرة','Add someone to the tree'))}</h2>
  ${full?`<p class="people-placement">${peopleWord('الشجرة ممتلئة. سيظهر الشخص الجديد في ألبوم الكوخ.','The tree is full. This person will appear in the cabin album.')}</p>`:''}
  <div class="people-field"><label for="pn">${peopleWord('اسمه الأول أو لقبه','First name or nickname')}</label>
  <input id="pn" type="text" maxlength="20" autocomplete="off" value="${esc(ST.pn||'')}" oninput="ST.pn=this.value" aria-describedby="people-private"></div>
  <fieldset><legend>${t('p_rel')}</legend><div class="people-relations">${REL.map(([key])=>
   `<label>${peoplePicture(key)}<input type="radio" name="people-relation" value="${key}" ${key===ST.pr?'checked':''} onchange="ST.pr=this.value"><span>${t('pr_'+key)}</span></label>`).join('')}</div></fieldset>
  ${ST.pmsg?`<p role="alert">${t('p_need')}</p>`:''}
  <div class="people-actions"><button class="people-solid" type="submit">${t('p_save')}</button><button class="people-link" type="button" onclick="peopleCancel()">${t('p_cancel')}</button></div>
  <p class="people-private" id="people-private">${t('p_priv')}</p>
 </form>`;
}
function peopleProfile(person){
 return `<section class="people-profile" aria-labelledby="people-person-heading">
 <div class="people-profile-top">
 ${peoplePicture(person.rel,'people-profile-photo')}
 <div><h2 id="people-person-heading" tabindex="-1">${pName(person)}</h2>
 ${person.name?`<p>${t('pr_'+person.rel)}</p>`:''}</div>
 <button class="people-link" type="button" onclick="peopleSelect(${person.id})">${t('p_close')}</button>
 </div>
 <h3>${t('p_loves')}</h3><div class="people-likes">${PEOPLE_ACT_ART.map((art,i)=>`<button type="button" id="people-like-${i+1}"
 aria-pressed="${person.loves.includes(i+1)}" onclick="peopleLike(${person.id},${i+1})">${peoplePicture(art)}<span>${t('tt'+(i+1))}</span></button>`).join('')}</div>
 ${peopleActivity(person)}
 <div class="people-remove">${ST.pDel===person.id?`<p role="alert">${t('p_delq')}</p><div class="people-actions">
 <button type="button" onclick="peopleRemove(${person.id})">${t('p_yes')}</button>
 <button type="button" class="people-link" onclick="ST.pDel=0;R();peopleFocus('people-remove')">${t('p_no')}</button></div>`:
 `<button type="button" id="people-remove" class="people-link" onclick="ST.pDel=${person.id};R();document.querySelector('.people-remove button')?.focus()">${t('p_del')}</button>`}</div>
 </section>`;
}
const PEOPLE_TREE_SPOTS=[
 [32,35],[68,35],[17,59],[83,59],[33,59],[67,59],
 [24,14],[76,14],[13,35],[87,35],[22,77],[78,77]
];
function peopleOutside(){return D.fam.filter(person=>person.treePlace!=='cabin').slice(0,PEOPLE_TREE_SPOTS.length)}
function peopleScenePortrait(person,[x,y]){
 const label=pName(person);
 return `<button type="button" class="people-tree-person" id="people-person-${person.id}"
  style="--tree-x:${x}%;--tree-y:${y}%" aria-label="${label}" aria-pressed="${person.id===ST.pSel}" onclick="peopleSelect(${person.id})">
  ${peoplePicture(person.rel)}<span>${label}</span></button>`;
}
function peopleSelfPortrait(x,y,cabin=false){
 const label=peopleWord('أنا','Me');
 const age=ageNow(),character=feelMirrorCharacter;
 return `<figure class="people-tree-person people-tree-self${cabin?' people-cabin-self':''}"
 style="--tree-x:${x}%;--tree-y:${y}%" aria-label="${label}">
 <img src="health-art/map-${age}-${character}-portrait.webp" width="130" height="130" alt="">
 <figcaption><span>${label}</span></figcaption></figure>`;
}
function peopleTree(){
 const occupants=peopleOutside().map((person,index)=>peopleScenePortrait(person,PEOPLE_TREE_SPOTS[index])).join('');
 return `<div class="people-tree" role="group" aria-label="${peopleWord('أحبّتي في بيت الشجرة','My people in the treehouse')}">
  <img class="people-tree-art" src="people-art/treehouse.webp" width="1200" height="900" alt="">
  ${peopleSelfPortrait(50,33)}
  ${occupants}
  <button type="button" id="people-enter-cabin" class="people-cabin-door" onclick="peopleShowCabin(true)">${peopleWord('ادخل الكوخ','Enter the cabin')}</button>
 </div>`;
}
// Portraits sit in the shelving and on the window seat, clear of the center of the window.
const PEOPLE_CABIN_SPOTS=[[30,70],[57,73],[12,39],[85,57],[12,67],[82,82]];
function peopleCabinEntries(){
 const outside=peopleOutside();
 return [...D.fam.filter(person=>!outside.includes(person)),...outside];
}
const PEOPLE_CABIN_OPTIONS={
 season:[['summer','الصيف','Summer'],['winter','الشتاء','Winter']],
 light:[['day','النهار','Day'],['night','الليل','Night']]
};
function peopleShowCabin(open){
 ST.peopleCabin=open;
 if(open)ST.peopleAlbumPage=0;
 ST.pSel=0;
 ST.pDel=0;
 R();
 peopleFocus(open?'people-cabin-heading':'people-enter-cabin',true);
}
function peopleCabinMood(date=new Date()){
 const season=ST.peopleSeason||(date.getMonth()>=11||date.getMonth()<=1?'winter':'summer');
 const hour=date.getHours();
 const light=ST.peopleLight||(hour>=6&&hour<18?'day':'night');
 return {season,light};
}
function peopleSetMood(kind,value){
 if(kind==='auto'){ST.peopleSeason=null;ST.peopleLight=null}
 else if(kind==='season'&&PEOPLE_CABIN_OPTIONS.season.some(option=>option[0]===value))ST.peopleSeason=value;
 else if(kind==='light'&&PEOPLE_CABIN_OPTIONS.light.some(option=>option[0]===value))ST.peopleLight=value;
 deviceSaveChild();
 R();
 peopleFocus('people-mood-'+(kind==='auto'?'auto':value));
}
function peopleMoodIsAutomatic(){
 return !ST.peopleSeason&&!ST.peopleLight;
}
function peopleMoodStatus({season,light}){
 const label=(options,value)=>{
  const [,ar,en]=options.find(([key])=>key===value);
  return peopleWord(ar,en);
 };
 const currentSeason=label(PEOPLE_CABIN_OPTIONS.season,season);
 const currentLight=label(PEOPLE_CABIN_OPTIONS.light,light);
 return peopleWord(
  `حسب التاريخ والوقت على جهازك · ${currentSeason}، ${currentLight}`,
  `Based on your device’s date and time · ${currentSeason}, ${currentLight}`
 );
}
function peopleCabinArt({season,light}){
 return `people-art/cabin-${season}-${light}.webp`;
}
function peopleRefreshAutoMood(){
 const cabin=document.querySelector('.people-cabin[data-automatic="true"]');
 if(!cabin||document.hidden)return;
 const mood=peopleCabinMood();
 if(cabin.dataset.season===mood.season&&cabin.dataset.light===mood.light)return;
 cabin.dataset.season=mood.season;
 cabin.dataset.light=mood.light;
 cabin.querySelector('.people-cabin-art').src=peopleCabinArt(mood);
 cabin.querySelector('#people-mood-status').textContent=peopleMoodStatus(mood);
}
document.addEventListener('visibilitychange',peopleRefreshAutoMood);
setInterval(peopleRefreshAutoMood,30_000);
function peopleMoodControls(mood){
 const automatic=peopleMoodIsAutomatic();
 const choices=(kind,selected,label)=>`<div role="group" aria-label="${label}">${PEOPLE_CABIN_OPTIONS[kind].map(([key,ar,en])=>
  `<button type="button" id="people-mood-${key}" aria-pressed="${selected===key}" onclick="peopleSetMood('${kind}','${key}')">${peopleWord(ar,en)}</button>`).join('')}</div>`;
 return `<div class="people-mood">
 ${choices('season',ST.peopleSeason,peopleWord('الفصل','Season'))}
 ${choices('light',ST.peopleLight,peopleWord('الوقت','Time'))}
 <button type="button" id="people-mood-auto" aria-pressed="${automatic}" onclick="peopleSetMood('auto')">${peopleWord('تلقائي','Automatic')}</button></div>
 <p class="people-mood-status" id="people-mood-status" role="status"${automatic?'':' hidden'}>${automatic?peopleMoodStatus(mood):''}</p>`;
}
function peopleAlbumPage(page){
 ST.peopleAlbumPage=page;
 ST.pSel=0;
 ST.pDel=0;
 R();
 peopleFocus('people-cabin-album-heading',true);
}
function peopleCabin(){
 const mood=peopleCabinMood();
 const entries=peopleCabinEntries();
 const size=PEOPLE_CABIN_SPOTS.length;
 const totalPages=Math.max(1,Math.ceil(entries.length/size));
 const page=Math.min(ST.peopleAlbumPage||0,totalPages-1);
 const people=entries.slice(page*size,(page+1)*size);
 const selected=people.find(person=>person.id===ST.pSel);
 const occupants=people.map((person,index)=>peopleScenePortrait(person,PEOPLE_CABIN_SPOTS[index])).join('');
 const number=new Intl.NumberFormat(ST.lang==='ar'?'ar-u-nu-arab':'en');
 return `<section class="people-cabin" data-season="${mood.season}" data-light="${mood.light}" data-automatic="${peopleMoodIsAutomatic()}" aria-labelledby="people-cabin-heading">
 <div class="people-section-line"><h2 id="people-cabin-heading" tabindex="-1">${peopleWord('داخل الكوخ','Inside the cabin')}</h2>
 ${siteBack('peopleShowCabin(false)',peopleWord('بيت الشجرة','Treehouse'),'people-link')}</div>
 <section class="people-cabin-album" aria-labelledby="people-cabin-album-heading">
 <div class="people-section-line"><h3 id="people-cabin-album-heading" tabindex="-1">${peopleWord('أحبّتي في الكوخ','My people in the cabin')}</h3>
 <button type="button" class="people-solid" id="people-add" onclick="peopleAdd()">${peopleWord('أضف شخصًا','Add someone')}</button></div>
 <div class="people-cabin-scene" role="group" aria-label="${peopleWord('صور أحبّتي داخل الكوخ','Portraits inside the cabin')}">
  <img class="people-cabin-art" src="${peopleCabinArt(mood)}" width="720" height="540" alt="">
  ${peopleSelfPortrait(50,49,true)}
  ${occupants}
 </div>
 ${peopleMoodControls(mood)}
 <button type="button" class="people-link people-cabin-more" onclick="peopleShowCabin(false)">${peopleWord('شاهد كل أحبّتك خارج الكوخ','See everyone outside the cabin')}</button>
 ${people.length?'':`<p class="people-cabin-empty">${peopleWord('أضف شخصًا لتظهر صورته هنا داخل الكوخ.','Add someone to see their portrait inside the cabin.')}</p>`}
 ${totalPages>1?`<div class="people-album-pages">
  <button type="button" ${page===0?'disabled':''} onclick="peopleAlbumPage(${page-1})">${peopleWord('صور سابقة','Previous portraits')}</button>
  <bdi dir="ltr" aria-live="polite">${number.format(page+1)} / ${number.format(totalPages)}</bdi>
  <button type="button" ${page+1===totalPages?'disabled':''} onclick="peopleAlbumPage(${page+1})">${peopleWord('صور أخرى','More portraits')}</button></div>`:''}
 ${selected?peopleProfile(selected):''}
 </section></section>`;
}
function peopleCircle(){
 const selected=peopleOutside().find(p=>p.id===ST.pSel);
 if(ST.pAdd)return peopleAddForm();
 if(ST.peopleCabin)return peopleCabin();
 return `<section class="people-circle" aria-labelledby="people-circle-heading">
 <div class="people-section-line"><h2 id="people-circle-heading" tabindex="-1">${peopleWord('بيت الشجرة','Our treehouse')}</h2>
 <button class="people-solid" id="people-add" type="button" onclick="peopleAdd()">${peopleWord('أضف شخصًا','Add someone')}</button>
 </div>
 ${peopleTree()}
 ${D.fam.length>peopleOutside().length?`<button type="button" class="people-link people-cabin-more" onclick="peopleShowCabin(true)">${peopleWord('شاهد كل أحبّتك داخل الكوخ','See everyone inside the cabin')}</button>`:''}
 ${!D.fam.length?`<p class="people-tree-hint">${peopleWord('أضف من تحبّ ليظهر معك على الشجرة.','Add someone you love to join you in the tree.')}</p>`:''}
 ${selected?peopleProfile(selected):peopleActivity(null)}
 </section>`;
}
function peopleMessages(){
 return `<section class="people-journal" aria-labelledby="people-messages-heading">
 <h2 id="people-messages-heading">${t('msgs')}</h2>
 ${D.msgs.length?`<ul class="people-notes">${D.msgs.map(msg=>`<li>${peoplePicture('letters')}<div><p>${esc(msg[ST.lang]||msg.m)}</p>${msg.demo?`<small>${t('demo')}</small>`:''}</div></li>`).join('')}</ul>`:
 `<div class="people-empty-row">${peoplePicture('letters')}<p>${peopleWord('ستظهر رسائل أهلك هنا.','Messages from your family will appear here.')}</p></div>`}
 </section>`;
}
function peopleMemories(){
 const drawings=D.art.slice(0,6);
 return `<section class="people-journal" aria-labelledby="people-memories-heading">
 <h2 id="people-memories-heading">${t('album')}</h2>
 ${drawings.length?`<div class="people-album">${drawings.map(src=>`<figure><img src="${esc(src)}" alt="${t('p_art')}"></figure>`).join('')}</div>
 <button class="people-solid" type="button" onclick="go('jour')">${peopleWord('كل رسوماتي','All my drawings')}</button>`:
 `<div class="people-empty-row">${peoplePicture('color')}<div><p>${peopleWord('ارسم ذكرى تحبّها لتراها هنا.','Draw a memory you love to see it here.')}</p>
 <button class="people-solid" type="button" onclick="go('draw')">${peopleWord('ارسم ذكرى','Draw a memory')}</button></div></div>`}
 </section>`;
}
function peopleRoomView(){
 const tab=ST.peopleRoomTab||'circle';
 const content=tab==='messages'?peopleMessages():tab==='memories'?peopleMemories():peopleCircle();
 return `<section class="people-room" data-people-tab="${tab}" aria-labelledby="people-title">
 <div class="people-bar">${siteBack("go('home')",'','people-link')}</div>
 <div class="people-intro"><h1 id="people-title">${t('n_p')}</h1></div>
 <div class="people-tabs" role="group" aria-label="${peopleWord('أقسام ناسي','My people sections')}">
 ${PEOPLE_ROOM_TABS.map(([key,ar,en])=>`<button type="button" id="people-tab-${key}" aria-pressed="${tab===key}" onclick="peopleTab('${key}')">${peopleWord(ar,en)}</button>`).join('')}
 </div>
 <div class="people-panel">
 ${tab==='circle'?'':`<img class="people-room-art" src="people-art/${tab==='messages'?'reading-letter':'living-room'}.webp" width="1200" height="800" alt="">`}
 ${content}</div>
 </section>`;
}
