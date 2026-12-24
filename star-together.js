const starTogether = (() => {
 const storageKey = 'uns_star_together_v1';
 const ar = () => typeof ST === 'undefined' ? document.documentElement.lang !== 'en' : ST.lang === 'ar';
 const words = (a, b) => ar() ? a : b;
 const local = pair => words(...pair);
 const number = value => value.toLocaleString(words('ar-JO','en'));
 const title = () => words('نوصّل النجمة لبيتها','Let’s Bring the Star Home');
 const stories = starTogetherStories;
 const storyFor = id => stories.find(item => item.id === id);
 const symbols = [
  [['☾','هلال','Crescent'],['✦','نجمة','Star'],['☀','شمس','Sun']],
  [['●','دائرة','Circle'],['▲','مثلّث','Triangle'],['■','مربّع','Square']],
  [['Ⅰ','شرطة واحدة','One line'],['Ⅱ','شرطتان','Two lines'],['Ⅲ','ثلاث شرطات','Three lines']],
  [['♧','ورقة','Leaf'],['≈','موجة','Wave'],['♡','قلب','Heart']]
 ];
 const memories = [
  ['سمعنا بعض','We listened to each other'],
  ['قسّمنا الأدوار','We shared the roles'],
  ['جرّبنا سوا','We tried together'],
  ['كل واحد ساعد بطريقته','Everyone helped in their own way']
 ];
 const read = () => {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
 };
 const saved = read();
 let count = [2,3,4].includes(saved.count) ? saved.count : 2;
 let album = Array.isArray(saved.album) ? saved.album.filter(item =>
  item && storyFor(item.id) && [0,1].includes(item.route) &&
  [0,1].includes(item.ending) && memories[item.memory]
 ) : [];
 let run = null;
 if (saved.run && storyFor(saved.run.id) && [2,3,4].includes(saved.run.count) &&
     [0,1,2].includes(saved.run.station) && Number.isInteger(saved.run.seed) &&
     (saved.run.station === 0 || [0,1].includes(saved.run.route)) &&
     ['clues','choice','route','ending','done'].includes(saved.run.step) &&
     (saved.run.step !== 'done' || [0,1].includes(saved.run.ending))) {
  run = saved.run;
 }
 let view = 'library';
 let reveal = false;
 let message = '';
 let selectedMemory = 0;
 let audio = null;
 function save() {
  try { localStorage.setItem(storageKey,JSON.stringify({count,run,album})); }
  catch { /* Play can continue with this tab's state. */ }
 }
 function update() {
  if (typeof R === 'function') R();
  else document.querySelector('#standalone-star-game').innerHTML = render();
  document.querySelector('.stg [data-game-focus]')?.focus({preventScroll:true});
 }
 function asset(path) {
  return (typeof starTogetherInlineAssets !== 'undefined' && starTogetherInlineAssets[path]) || path;
 }
 function seeded(seed) {
  let state = seed >>> 0;
  return () => {
   state = (Math.imul(state,1664525)+1013904223)>>>0;
   return state / 4294967296;
  };
 }
 function shuffle(values,random) {
  for (let index=values.length-1; index>0; index--) {
   const other=Math.floor(random()*(index+1));
   [values[index],values[other]]=[values[other],values[index]];
  }
  return values;
 }
 function puzzle() {
  const random=seeded(run.seed ^ (run.station+1)*2654435761 ^ (run.route+1)*97531);
  const shuffled=shuffle([0,1,2,3],random);
  const families=(run.id==='bells'&&run.station===0
   ? [2,...shuffled.filter(family=>family!==2)] : shuffled).slice(0,run.count);
  const answer=families.map(()=>Math.floor(random()*3));
  // One option for each omitted clue keeps every player's information necessary.
  const options=[answer,...answer.map((_,index)=>answer.map((value,slot)=>
   slot===index ? (value+1+Math.floor(random()*2))%3 : value
  ))];
  return {families,answer,options:shuffle(options,random)};
 }
 const art = (path,extra='') => `<img src="${asset(path)}" alt="" decoding="async" ${extra}>`;
 const friend = id => art(`buddy-art/${id}.webp`);
 const action = (label,key,value='',className='') =>
  `<button type="button" class="${className}" data-stg="${key}" data-value="${value}">${label}</button>`;
 function cover(story) {
  return story.art.startsWith('puzzle-art/') ? story.art.replace('.webp','-thumb.webp') : story.art;
 }
 function illustration(story) {
  const path=run.station===1 ? starTogetherRouteArt[story.id][run.route] : story.art;
  return `<figure class="stg-scene">${art(path,'width="1000" height="640"')}${friend(story.friend)}</figure>`;
 }
 function library() {
  return `<section class="stg-library">
   <div class="stg-hero">
    ${art('star-art/world-nebula.webp','class="stg-sky"')}
    <div><h1 data-game-focus tabindex="-1">${title()}</h1>
     <p>${words('لكل لاعب إشارة. احكوا لبعض، اختاروا الطريق، وشوفوا وين بتوصلكم الحكاية.','Everyone holds a clue. Share it, choose a route, and see where your story takes you.')}</p>
    </div>
    ${friend('star')}
   </div>
   ${run && run.step!=='done'? `<div class="stg-resume"><strong>${local(storyFor(run.id).title)}</strong>${action(words('كمّلوا الجولة','Resume journey'),'resume','','stg-primary')}</div>`:''}
   <div class="stg-controls">
    <fieldset><legend>${words('كم واحد بيلعب؟','How many players?')}</legend>
     ${[2,3,4].map(n=>`<button type="button" data-stg="count" data-value="${n}" aria-pressed="${count===n}">${number(n)}</button>`).join('')}
    </fieldset>
    ${action(words('ذكرياتنا','Our memories')+' · '+number(album.length),'album')}
   </div>
   <h2>${words('اختاروا حكاية','Choose a story')}</h2>
   <div class="stg-grid">${stories.map(story=>{
    const unlocked=new Set(album.filter(item=>item.id===story.id).map(item=>item.ending)).size;
    return `<button type="button" class="stg-book" data-stg="start" data-value="${story.id}">
     ${art(cover(story),'width="400" height="244"')}
     <span><strong>${local(story.title)}</strong>${unlocked?`<small>${words('نهايات محفوظة','Endings saved')} ${number(unlocked)}/${number(2)}</small>`:''}</span>
    </button>`;
   }).join('')}</div>
  </section>`;
 }
 function playerLabel(player) {
  return words('لاعب ','Player ')+number(player+1);
 }
 function token(family,value) {
  const [icon,a,b]=symbols[family][value];
  return `<span class="stg-token" data-family="${family}"><b aria-hidden="true">${icon}</b><span>${words(a,b)}</span></span>`;
 }
 function sceneText(story) {
  if(run.station===0) return local(story.opening);
  if(run.station===1) return local(story.routes[run.route][1]);
  return local(story.final);
 }
 function cluePanel(current) {
  const position=run.cursor;
  const player=(position+run.station)%run.count;
  const family=current.families[position];
  if(!reveal) return `<div class="stg-handoff">
    <h3>${playerLabel(player)}</h3>
    <p>${words('مرّروا الجهاز لصاحب الدور. احكِ لفريقك عن إشارتك قبل ما تمرّر الجهاز.','Pass the device to this player. Describe your clue to the team before passing it on.')}</p>
    ${action(words('أظهر إشارتي','Show my clue'),'reveal','','stg-primary')}
   </div>`;
  return `<div class="stg-handoff">
    <h3>${playerLabel(player)}</h3>
    ${token(family,current.answer[position])}
    ${family===2?action(words('اسمع الإيقاع','Hear the rhythm'),'sound'):''}
    <p>${words('احكِ أو أشِر لفريقك. بعدين مرّر الجهاز للاعب التالي.','Tell or show your team. Then pass the device on.')}</p>
    ${action(position===run.count-1?words('نختار معًا','Choose together'):words('مرّر الجهاز','Pass the device'),'pass','','stg-primary')}
   </div>`;
 }
 function choicePanel(current) {
  return `<h3>${words('أي بطاقة تجمع إشاراتكم؟','Which card matches all your clues?')}</h3>
   <div class="stg-options">${current.options.map((option,index)=>`<button type="button" data-stg="guess" data-value="${index}">
    <strong>${words('بطاقة','Card')} ${number(index+1)}</strong>
    <span class="stg-tokens">${option.map((value,slot)=>token(current.families[slot],value)).join('')}</span>
   </button>`).join('')}</div>
   <p class="stg-feedback" role="status">${message}</p>
   ${action(words('شوفوا الإشارات مرة ثانية','Review the clues'),'review')}`;
 }
 function journey() {
  const story=storyFor(run.id);
  const stepTitle=run.station===1 ? local(story.routes[run.route][0]) : local(story.title);
  let panel;
  if(run.step==='route') {
   panel=`<h3>${words('من وين بدكم تكملوا؟','Which way will you go?')}</h3>
    <div class="stg-branches">${story.routes.map(([name],index)=>action(local(name),'route',index)).join('')}</div>`;
  } else if(run.step==='ending') {
   panel=`<h3>${words('كيف بدكم تنتهي حكايتكم؟','How would you like your story to end?')}</h3>
    <div class="stg-branches">${story.endings.map(([name],index)=>action(local(name),'ending',index)).join('')}</div>`;
  } else {
   const clues=puzzle();
   panel=run.step==='clues' ? cluePanel(clues) : choicePanel(clues);
  }
  return `<section class="stg-journey">
   ${illustration(story)}
   <div class="stg-work"><p class="stg-progress">${words('محطّة','Stop')} ${number(run.station+1)} / ${number(3)}
    <span aria-hidden="true">${[0,1,2].map(n=>n<=run.station?'●':'○').join(' ')}</span></p>
    <h1 data-game-focus tabindex="-1">${stepTitle}</h1>
    <p class="stg-story-text">${sceneText(story)}</p>
    ${panel}
   </div>
  </section>`;
 }
 function done() {
  const story=storyFor(run.id), [name,description]=story.endings[run.ending];
  const record=album.find(item=>item.id===run.id&&item.route===run.route&&item.ending===run.ending);
  return `<section class="stg-journey">${illustration(story)}
   <div class="stg-work">
    <p class="stg-progress">${local(story.title)} · ${local(story.routes[run.route][0])}</p>
    <h1 data-game-focus tabindex="-1">${local(name)}</h1><p class="stg-story-text">${local(description)}</p>
    ${record ? `<p role="status">${words('انحفظت عندكم ذكرى','Memory saved')} · ${local(memories[record.memory])}</p>`:
    `<fieldset><legend>${words('شو ساعدكم توصلوا سوا؟','What helped your team get there?')}</legend>
     ${memories.map((entry,index)=>`<button type="button" data-stg="memory" data-value="${index}" aria-pressed="${selectedMemory===index}">${local(entry)}</button>`).join('')}
     ${action(words('احفظوا الذكرى','Save memory'),'save','','stg-primary')}
    </fieldset>`}
    <div class="stg-branches">${action(words('جرّبوها من جديد','Play this story again'),'start',run.id)}${action(words('اختاروا حكاية ثانية','Choose another story'),'library')}</div>
   </div></section>`;
 }
 function memoryAlbum() {
  return `<section class="stg-album"><h1 data-game-focus tabindex="-1">${words('ذكرياتنا','Our memories')}</h1>
   ${album.length?`<div class="stg-grid">${album.slice().reverse().map(item=>{
    const story=storyFor(item.id);
    return `<article class="stg-book">${art(cover(story),'loading="lazy"')}
     <span><strong>${local(story.endings[item.ending][0])}</strong>
     <small>${local(story.title)} · ${local(story.routes[item.route][0])}</small>
     <p>${local(memories[item.memory])}</p></span></article>`;
   }).join('')}</div>`:
   `<p>${words('بعد نهايتكم الأولى، اختاروا كلمة تذكّركم كيف تعاونتم. هون بتنحفظ ذكرياتكم.','After your first ending, choose what helped your team. Your saved memories will appear here.')}</p>`}</section>`;
 }
 function render() {
  return `<section class="stg" aria-label="${title()}">
   <nav class="stg-nav" aria-label="${words('تنقّل اللعبة','Game navigation')}">
   ${typeof siteBack==='function' ? siteBack("go('happy')",words('مكاني السعيد','Happy Place')) : action(words('English','العربية'),'language')}
   ${view!=='library'?action(run&&run.step!=='done'&&view==='journey'?words('وقفة · الحكايات','Pause · Stories'):words('كل الحكايات','All stories'),'library'):''}
   </nav>
   ${view==='album'?memoryAlbum():view==='journey'&&run?(run.step==='done'?done():journey()):library()}
  </section>`;
 }
 function tone(value) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try {
   audio ||= new Audio();
   void audio.resume().catch(()=>{});
   const now=audio.currentTime;
   for(let n=0;n<=value;n++){
    const osc=audio.createOscillator(),gain=audio.createGain(),at=now+n*.2;
    osc.type='sine';osc.frequency.value=523.25;
    gain.gain.setValueAtTime(.001,at);
    gain.gain.linearRampToValueAtTime(.075,at+.02);
    gain.gain.exponentialRampToValueAtTime(.001,at+.17);
    osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.18);
   }
  } catch { /* The lines remain available as a visual clue. */ }
 }
 function begin(id) {
  if(!storyFor(id))return;
  if(run && run.step!=='done' && !window.confirm(words('في جولة محفوظة. بدكم تبدأوا جولة جديدة مكانها؟','A journey is saved. Replace it with a new one?')))return;
  run={id,count,station:0,cursor:0,route:-1,seed:crypto.getRandomValues(new Uint32Array(1))[0],step:'clues'};
  selectedMemory=0;reveal=false;message='';view='journey';
 }
 function nextStation() {
  run.station++;
  run.step='clues';
  run.cursor=0;
  message='';
  reveal=false;
 }
 const handlers={
  count:value=>{if([2,3,4].includes(+value))count=+value;},
  start:begin,
  resume:()=>{if(run){view='journey';reveal=false;message='';}},
  library:()=>{view='library';reveal=false;message='';},
  album:()=>{view='album';},
  language:()=>{
   if(typeof ST==='undefined'){
    document.documentElement.lang=words('en','ar');
    document.documentElement.dir=ar()?'rtl':'ltr';
   }
  },
  reveal:()=>{if(run?.step==='clues')reveal=true;},
  sound:()=>{
   if(!reveal||run?.step!=='clues')return;
   const current=puzzle();
   if(current.families[run.cursor]===2)tone(current.answer[run.cursor]);
  },
  pass:()=>{
   if(run?.step!=='clues'||!reveal)return;
   reveal=false;
   run.cursor++;
   if(run.cursor===run.count)run.step='choice';
  },
  review:()=>{
   if(run?.step!=='choice')return;
   run.cursor=0;
   run.step='clues';
   message='';
  },
  guess:value=>{
   if(run?.step!=='choice')return;
   const {options,answer}=puzzle();
   const guess=options[+value];
   if(!guess)return;
   if(!guess.every((mark,index)=>mark===answer[index])){
    message=words('قريبين. قارنوا كل الإشارات وجرّبوا مرة ثانية.','You’re close. Compare every clue and try again.');
    return;
   }
   message='';
   if(run.station===1)nextStation();
   else run.step=run.station===0?'route':'ending';
  },
  route:value=>{if(run?.step==='route'&&[0,1].includes(+value)){run.route=+value;nextStation();}},
  ending:value=>{if(run?.step==='ending'&&[0,1].includes(+value)){run.ending=+value;run.step='done';}},
  memory:value=>{if(memories[+value])selectedMemory=+value;},
  save:()=>{
   if(run?.step!=='done')return;
   const {id,route,ending}=run;
   if(!album.some(item=>item.id===id&&item.route===route&&item.ending===ending)){
    album.push({id,route,ending,memory:selectedMemory});
   }
  }
 };
 document.addEventListener('click',event=>{
  const button=event.target.closest('.stg button[data-stg]');
  if(!button)return;
  const key=button.dataset.stg;
  if(!Object.hasOwn(handlers,key))return;
  handlers[key](button.dataset.value);
  if(key==='sound')return;
  save();
  update();
  if(['count','memory','guess'].includes(key)){
   Array.from(document.querySelectorAll(`.stg [data-stg="${key}"]`))
    .find(candidate=>candidate.dataset.value===button.dataset.value)?.focus({preventScroll:true});
  }
 });
 return {render};
})();
