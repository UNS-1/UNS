const FEEL_SUPPORT_BY_AGE = {
 '7-8': ['teddy','hug','breathe','music','draw','story','play','pet','quiet','fam','nurse'],
 '9-10': ['breathe','draw','color','music','play','story','pet','talk','fam','nurse'],
 '11-12': ['breathe','write','music','quiet','talk','play','color','story','nurse']
};
const FEEL_EMOTIONS_BY_AGE = {
 '7-8': ['happy','sad','angry','scared','calm','tired','excited','worried','lonely','confused','pain','dk'],
 '9-10': ['happy','excited','calm','worried','sad','angry','scared','lonely','tired','confused','pain','dk'],
 '11-12': ['calm','happy','excited','worried','confused','sad','lonely','angry','scared','tired','pain','dk']
};
const FEEL_ACTIVITY_CATALOG = {
 puzzle: ['البازل','Jigsaw puzzles','ركّب لوحة قطعةً قطعة','Build a picture one piece at a time','puzzle-art/orchard-thumb.webp'],
 mem: ['الذاكرة','Memory','ابحث عن البطاقات المتطابقة','Find the matching cards','memory-art/fox.webp'],
 match: ['عدسة أُنس','Uns’s magnifying glass','ابحث عن التفاصيل داخل اللوحة','Spot small details inside a picture','match-art/greenhouse.webp'],
 star: ['رحلة النجوم','Star journey','استكشف عوالم النجوم','Explore the star worlds','star-art/world-moon.webp'],
 album: ['التلوين','Coloring','لوّن رسمة تختارها','Choose a picture to color','color-art/butterfly.webp'],
 draw: ['المرسم','Art studio','ابتكر رسمة بألوانك','Make a drawing with your favorite colors','draw-art/studio.webp'],
 story: ['القصص','Stories','اختر قصة واكتشف أحداثها','Choose a story and see what happens','story-art/maya-window.webp']
};
const FEEL_ACTIVITIES_BY_AGE = {
 '7-8': ['puzzle','mem','album','story','draw'],
 '9-10': ['match','puzzle','mem','draw','album','story'],
 '11-12': ['star','match','mem','puzzle','draw','story','album']
};
const FEEL_GAME_CONTEXT = new Set([...Object.keys(FEEL_ACTIVITY_CATALOG),'pzplay','color','jour']);
const FEEL_SUPPORT_ROUTES = { draw:'draw',color:'album',story:'story',pet:'pets',fam:'people' };
const FEEL_SUPPORT_ROOMS = ['teddy','hug','music','quiet','write','talk','nurse'];
const FEEL_SUPPORT_ART = { color:'draw',write:'story' };
const FEEL_DRAFT_KEYS = ['step','f','mc','w','mwho','txt','msh','mdo','mrid','mskip'];
const FEEL_SUPPORT_EXITS = ['landing','settings','care','nurse'];

const feelWords = (ar,en) => ST.lang==='ar'?ar:en;
const feelEmotions = () => FEEL_EMOTIONS_BY_AGE[mmAge()]||FEEL_EMOTIONS_BY_AGE['9-10'];
const feelSupportChoices = () => FEEL_SUPPORT_BY_AGE[mmAge()]||FEEL_SUPPORT_BY_AGE['9-10'];
const feelSupportArt = key => FEEL_SUPPORT_ART[key]||key;
const FEEL_MIRROR_CHARACTERS = {
 boy: ['مرآة الولد','Boy mirror'],
 girl: ['مرآة البنت','Girl mirror']
};
const FEEL_MIRROR_AGE = ['7-8','9-10','11-12'];
let feelMirrorCharacter='boy';
try {
 const chosen=sessionStorage.getItem('uns_mirror_character');
 if(chosen==='boy'||chosen==='girl')feelMirrorCharacter=chosen;
} catch(error) {}
const feelMirrorArt = (key,character=feelMirrorCharacter) =>
 `feel-art/people/${FEEL_MIRROR_AGE.includes(mmAge())?mmAge():'9-10'}/${character}/${key}.webp`;

function feelSaveMirrorCharacter(character){
 if(!Object.hasOwn(FEEL_MIRROR_CHARACTERS,character))return false;
 feelMirrorCharacter=character;
 try { sessionStorage.setItem('uns_mirror_character',character); } catch(error) {}
 return true;
}

function feelChooseMirror(character){
 if(feelSaveMirrorCharacter(character))mmR();
}

function feelMirrorPicker(){
 return `<div class="feel-mirror-picker" role="group" aria-label="${feelWords('اختر شخصية المرآة','Choose your mirror character')}">
  ${Object.entries(FEEL_MIRROR_CHARACTERS).map(([key,labels])=>`<button type="button" data-mk="feel-mirror:${key}"
   aria-pressed="${feelMirrorCharacter===key}" onclick="feelChooseMirror('${key}')">
   <img src="${feelMirrorArt('happy',key)}" alt="" width="44" height="44">
   <span>${feelWords(...labels)}</span></button>`).join('')}
 </div>`;
}

let feelReturnDraft=null;
let feelSupportRoom=null;

function feelVisitSupport(key,remember=false){
 const route=FEEL_SUPPORT_ROUTES[key]||(key==='play'?'feel-activities':FEEL_SUPPORT_ROOMS.includes(key)?'feel-'+key:'');
 if(!route&&key!=='breathe')return;
 if(remember&&!ST.w.includes(key)){
  ST.w.push(key);
  if(ST.w.length>4)ST.w.shift();
 }
 if(key==='breathe')return feelBreathOpen();
 if(!feelReturnDraft){
  const trigger=document.activeElement?.dataset.mk||'';
  const answers=Object.fromEntries(FEEL_DRAFT_KEYS.map(k=>[k,Array.isArray(ST[k])?[...ST[k]]:ST[k]]));
  feelReturnDraft={answers,trigger,fromActivities:key==='play'};
 }
 mmStop();
 go(route);
}

function feelActivityItems(){
 return FEEL_ACTIVITIES_BY_AGE[mmAge()]||FEEL_ACTIVITIES_BY_AGE['9-10'];
}

function feelSwapActivityRoute(route){
 enter(route);
 if(ST.view===route)history.replaceState(history.state,'','#'+route);
}

function feelOpenActivity(route){
 if(ST.view!=='feel-activities'||!feelActivityItems().includes(route))return;
 // Replace the chooser entry so browser Back also brings the child to their mirror.
 feelSwapActivityRoute(route);
}

function feelHasGameReturn(){
 return Boolean(feelReturnDraft&&FEEL_GAME_CONTEXT.has(ST.view));
}

function feelActivitiesView(){
 return `<section class="feel-mirror feel-activity-page" aria-labelledby="feel-activities-title">
  <div class="feel-room-heading">
   <button type="button" class="feel-activity-back" onclick="feelReturnToMirror()">${feelWords('العودة إلى مشاعري','Back to My Feelings')}</button>
   <h1 id="feel-activities-title">${feelWords('ألعاب وأنشطة لك','Games and activities for you')}</h1>
  </div>
  <p class="feel-activity-intro">${feelWords('اختر ما ترغب في تجربته الآن، أو ارجع إلى مشاعري لاختيار شيء آخر.','Choose anything you’d like to try, or go back to My Feelings for something different.')}</p>
  <div class="feel-activity-grid">${feelActivityItems().map(route=>{
   const [ar,en,detailAr,detailEn,art]=FEEL_ACTIVITY_CATALOG[route];
   return `<button type="button" class="feel-activity-card" data-activity="${route}" onclick="feelOpenActivity('${route}')">
    <img src="${art}" alt="" width="290" height="154" decoding="async"><span><b>${feelWords(ar,en)}</b><small>${feelWords(detailAr,detailEn)}</small></span>
   </button>`;
  }).join('')}</div>
 </section>`;
}

function feelReturnToMirror(share=false){
 const trigger=feelReturnDraft?.trigger;
 if(share&&feelReturnDraft)feelReturnDraft.answers.step=3;
 go('feel');
 document.querySelector(`[data-mk="${trigger||''}"]`)?.focus();
}

function feelBeforeEnter(view){
 if(view!==ST.view&&feelSupportRoom){
  clearInterval(feelSupportRoom.clock);
  feelStopMusic();
  feelSupportRoom=null;
 }
 if(FEEL_SUPPORT_EXITS.includes(view))feelReturnDraft=null;
}

function feelRestoreMirror(){
 if(!feelReturnDraft)return;
 Object.assign(ST,feelReturnDraft.answers);
 feelReturnDraft=null;
}

function feelReturnBanner(){
 if(!feelReturnDraft||ST.view==='feel'||ST.view.startsWith('feel-')||feelHasGameReturn())return '';
 return `<div class="feel-return-banner"><button type="button" onclick="feelReturnToMirror()">${feelWords('العودة إلى مشاعري','Back to My Feelings')}</button></div>`;
}

function feelForgetSupport(key){
 ST.w=ST.w.filter(item=>item!==key);
 mmR();
}

function feelPickedSupports(){
 if(!ST.w.length)return '';
 return `<div class="feel-picked" aria-label="${feelWords('الأشياء التي اخترتها','Things you chose')}">
 ${ST.w.map(key=>`<button type="button" data-mk="remove:${key}" onclick="feelForgetSupport('${key}')" aria-label="${feelWords('إزالة','Remove')} ${t('mm_w_'+key)}">${t('mm_w_'+key)} <span aria-hidden="true">×</span></button>`).join('')}
 </div>`;
}

const FEEL_ROOM_COPY={
 teddy:[
  ['لحظة مع دبدوبي','A moment with Teddy'],
  ['إذا كان دبدوبك أو شيء تحبّه قريبًا، أمسكه وخذ وقتك.','If your teddy or something you like is nearby, hold it and take your time.']
 ],
 hug:[
  ['أحتاج إلى حضن','I’d like a hug'],
  ['إن رغبت، اسأل شخصًا تثق به: هل يمكن أن تحضنني؟ ويمكنك أيضًا أن تضمّ وسادتك.','If you like, ask someone you trust, “Can I have a hug?” You can also hug your pillow.']
 ],
 music:[
  ['أصوات وموسيقى هادئة','Calm Sounds and Music'],
  ['اختر صوتًا من الطبيعة أو مقطوعة موسيقية. يمكنك ضبط الصوت أو إيقافه في أي وقت.','Choose a nature sound or a piece of music. Adjust the volume or stop at any time.']
 ],
 quiet:[
  ['مساحة هادئة','A quiet space'],
  ['خذ لحظة بعيدًا عن الضجيج. يمكنك البقاء هنا أو تشغيل مؤقّت قصير.','Take a moment away from the noise. You can stay here or start a short timer.']
 ],
 write:[
  ['أكتب لنفسي','Write for myself'],
  ['اكتب ما يخطر في بالك. تبقى كلماتك هنا حتى تغادر الصفحة.','Write whatever comes to mind. Your words stay here until you leave this page.']
 ],
 talk:[
  ['أبدأ الحديث','Start a conversation'],
  ['اختر جملة تساعدك عندما تتحدث مع شخص تثق به.','Pick a sentence to help when you talk to someone you trust.']
 ],
 nurse:[
  ['أحتاج إلى ممرّضي','I need my nurse'],
  ['إذا احتجت إلى مساعدة الآن، أخبر ممرّضك أو شخصًا كبيرًا قريبًا منك.','If you need help now, tell your nurse or a grown-up near you.']
 ]
};
const FEEL_TALK_STARTERS=[
 ['أشعر بشيء وأودّ أن تسمعني قليلًا.','I’m feeling something and I’d like you to listen for a moment.'],
 ['هل يمكنك أن تبقى معي قليلًا؟','Could you stay with me for a little while?'],
 ['لا أجد الكلمات المناسبة. هل تساعدني في شرح ما أشعر به؟','I can’t find the right words. Could you help me explain how I feel?']
];
const FEEL_TUNES=[
 { id:'soft-rain', group:'nature', name:['مطر خفيف','Gentle Rain'], instrument:['رذاذ هادئ في الغابة','Quiet woodland drizzle'], credit:'Robert EA Harvey',source:'https://commons.wikimedia.org/wiki/File:Bourne_woods_rain_2020-05-10_0757.mp3',license:'CC BY-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/' },
 { id:'morning-birds', group:'nature', name:['عصافير الصباح','Morning Birds'], instrument:['زقزقة هادئة في الخارج','Soft outdoor birdsong'], credit:'stephan',source:'https://commons.wikimedia.org/wiki/File:Birdsong_mild_sunny_day.ogg',license:'Public domain' },
 { id:'lake-waves', group:'nature', name:['أمواج هادئة','Quiet Waves'], instrument:['ماء عند الشاطئ','Water at the shore'], credit:'Dsw4',source:'https://commons.wikimedia.org/wiki/File:Waves.ogg',license:'Public domain' },
 { id:'small-stream', group:'nature', name:['جدول صغير','Little Stream'], instrument:['ماء يمرّ بين الحجارة','Water trickling over stones'], credit:'Dirtslayer',source:'https://commons.wikimedia.org/wiki/File:Hemlock_stream.ogg',license:'Public domain' },
 { id:'window-piano', group:'music', name:['نافذة هادئة','Quiet Window'], instrument:['بيانو ناعم','Soft piano'] },
 { id:'leaves-harp', group:'music', name:['نسيم بين الأوراق','Breeze in the Leaves'], instrument:['أوتار هادئة','Gentle plucked strings'] },
 { id:'distant-chimes', group:'music', name:['أجراس بعيدة','Distant Chimes'], instrument:['أجراس خفيفة','Soft chimes'] }
];

const FEEL_AUDIO_GROUPS={nature:['أصوات الطبيعة','Nature sounds'],music:['موسيقى','Music']};

function feelPickAudioGroup(group){
 const room=feelSupportRoom;
 if(room?.key!=='music'||!Object.hasOwn(FEEL_AUDIO_GROUPS,group))return;
 room.audioGroup=group;
 R();
 document.querySelector(`[data-feel-audio-group="${group}"]`)?.focus();
}

function feelTime(seconds){
 const value=Math.max(0,Math.floor(Number.isFinite(seconds)?seconds:0));
 return `${Math.floor(value/60)}:${String(value%60).padStart(2,'0')}`;
}

function feelMusicView(room){
 const track=room.music;
 const isPlaying=track&&!track.audio.paused&&!track.audio.ended;
 const status=track?.audio.ended?feelWords('انتهى المقطع','Finished'):isPlaying?feelWords('يُشغَّل الآن','Now playing'):feelWords('متوقّف مؤقتًا','Paused');
 const total=track?.audio.duration||0;
 const current=track?.audio.currentTime||0;
 return `<div class="feel-music-player">
 <div class="feel-audio-groups" role="group" aria-label="${feelWords('نوع الصوت','Sound category')}">
  ${Object.entries(FEEL_AUDIO_GROUPS).map(([group,labels])=>`<button type="button" data-feel-audio-group="${group}" aria-pressed="${room.audioGroup===group}" onclick="feelPickAudioGroup('${group}')">${feelWords(...labels)}</button>`).join('')}
 </div>
 <div class="feel-music-list">${FEEL_TUNES.map((tune,index)=>{
  if(tune.group!==room.audioGroup)return '';
  const active=track?.index===index;
  return `<button class="feel-music-track" type="button" data-feel-track="${index}" data-sound="${tune.id}" aria-pressed="${active&&!!isPlaying}" onclick="feelPlayTune(${index})">
   ${tune.group==='nature'?`<img class="feel-nature-icon" src="feel-art/audio-${tune.id}.webp" width="38" height="38" alt="">`:''}
   <span><b>${feelWords(...tune.name)}</b><small>${feelWords(...tune.instrument)}</small></span>
   <span class="feel-track-icon" data-playing="${active&&!!isPlaying}" aria-hidden="true"></span>
  </button>`;
 }).join('')}</div>
 ${track?`<p class="feel-music-current" role="status">${status} · ${feelWords(...FEEL_TUNES[track.index].name)}</p>`:''}
 <div class="feel-music-timeline">
   <progress data-feel-music-time value="${current}" max="${total||1}" aria-label="${feelWords('تقدّم المقطع','Track progress')}"></progress>
   <span dir="ltr" data-feel-music-clock>${feelTime(current)} / ${feelTime(total)}</span>
 </div>
 <div class="feel-music-controls">
  <button type="button" onclick="feelStopTune()" ${track?'':'disabled'}>${feelWords('إيقاف المقطع','Stop track')}</button>
  <label>${feelWords('مستوى الصوت','Volume')} <input type="range" min="0" max="1" step=".05" value="${room.volume}" oninput="feelMusicVolume(this.value)"></label>
 </div>
  ${room.musicError?`<p class="feel-room-notice" role="status">${feelWords('تعذّر تشغيل المقطع. جرّب مرّة أخرى.','The track could not play. Try again.')}</p>`:''}
 <details class="feel-audio-credits"><summary>${feelWords('مصادر تسجيلات الطبيعة','Nature recording credits')}</summary>
 <p>${feelWords('مقتطفات ضُبطت مستوياتها وأضيفت لها بدايات ونهايات تدريجية. وخُفّفت حدّة القطرات في تسجيل المطر.','These excerpts were volume-adjusted and faded in and out. Sharp droplets were softened in the rain recording.')}</p>
 <ul>${FEEL_TUNES.filter(tune=>tune.credit).map(tune=>`<li><a href="${tune.source}" target="_blank" rel="noopener noreferrer">${feelWords(...tune.name)}</a> · ${tune.credit} · ${tune.licenseUrl?`<a href="${tune.licenseUrl}" target="_blank" rel="noopener noreferrer">${tune.license}</a>`:tune.license}</li>`).join('')}</ul>
 </details></div>`;
}

function feelSupportView(key){
 if(feelSupportRoom?.key!==key)feelSupportRoom={key,clock:0,remaining:20,note:'',starter:0,music:null,musicError:false,audioGroup:'nature',volume:.6,warmed:false};
 const room=feelSupportRoom;
 const [[titleAr,titleEn],[textAr,textEn]]=FEEL_ROOM_COPY[key];
 let controls='';
 if(key==='teddy'||key==='hug')controls=`<button class="feel-room-primary" type="button" aria-pressed="${room.warmed}" onclick="feelWarmRoom()">${feelWords(key==='teddy'?'أضمّ دبدوبي':'حضن دافئ',key==='teddy'?'Hug my teddy':'A warm hug')}</button>
 <p class="feel-room-notice" role="status">${room.warmed?feelWords('خذ وقتك. أُنس هنا معك.','Take your time. Uns is here with you.'):''}</p>`;
 if(key==='music')controls=feelMusicView(room);
 if(key==='quiet')controls=`<p class="feel-room-counter" data-feel-counter>${room.remaining}</p><button class="feel-room-primary" type="button" onclick="feelToggleQuiet()">${room.clock?feelWords('أوقف المؤقّت','Pause timer'):room.remaining===0?feelWords('ابدأ من جديد','Start again'):feelWords('ابدأ المؤقّت','Start timer')}</button>`;
 if(key==='write')controls=`<label for="feel-private-note">${feelWords('مساحتي للكتابة','My writing space')}</label><textarea id="feel-private-note" maxlength="400" rows="5" oninput="feelSupportRoom.note=this.value" placeholder="${feelWords('أودّ أن أقول لنفسي…','I want to tell myself…')}" >${esc(room.note)}</textarea><button type="button" onclick="feelSupportRoom.note='';R()">${feelWords('أمسح كلماتي','Clear my words')}</button>`;
 if(key==='talk')controls=`<p class="feel-room-starter" role="status">${feelWords(...FEEL_TALK_STARTERS[room.starter])}</p><div class="feel-room-actions"><button type="button" onclick="feelNextStarter()">${feelWords('جملة أخرى','Another sentence')}</button><button class="feel-room-primary" type="button" onclick="go('people')">${feelWords('اذهب إلى ناسي','Open My People')}</button></div>`;
 if(key==='nurse')controls=`<div class="feel-room-actions"><button class="feel-room-primary" type="button" onclick="go('health')">${feelWords('أخبر عن جسمي','Tell about my body')}</button>${feelReturnDraft&&feelReturnDraft.answers.step<4?`<button type="button" onclick="feelReturnToMirror(true)">${feelWords('اذهب إلى المشاركة','Go to sharing')}</button>`:''}</div>`;
 const playing=room.music&&FEEL_TUNES[room.music.index];
 const natureArt=playing?.group==='nature'?playing.id:'soft-rain';
 const roomArt=key==='music'&&room.audioGroup==='nature'?`feel-art/audio-${natureArt}.webp`:`feel-art/support-${feelSupportArt(key)}.webp`;
 return `<section class="feel-mirror feel-support-room feel-room-${key}" aria-labelledby="feel-support-title">
 <div class="feel-room-heading"><button type="button" onclick="feelReturnToMirror()">${feelWords('العودة إلى مشاعري','Back to My Feelings')}</button><h1 id="feel-support-title">${feelWords(titleAr,titleEn)}</h1></div>
 <div class="feel-room-layout">
 <div class="feel-room-picture ${room.warmed?'warmed':''}" aria-hidden="true"><img src="${roomArt}" alt="" width="176" height="176"></div>
 <div class="feel-room-panel"><p>${feelWords(textAr,textEn)}</p>${controls}</div>
 </div></section>`;
}

function feelWarmRoom(){
 feelSupportRoom.warmed=!feelSupportRoom.warmed;
 R();
 document.querySelector('.feel-room-primary')?.focus();
}
function feelNextStarter(){
 feelSupportRoom.starter=(feelSupportRoom.starter+1)%FEEL_TALK_STARTERS.length;
 R();
 document.querySelector('.feel-room-talk .feel-room-actions button')?.focus();
}
function feelToggleQuiet(){
 const room=feelSupportRoom;
 if(room.clock){
  clearInterval(room.clock);
  room.clock=0;
 }else{
  if(!room.remaining)room.remaining=20;
  room.clock=setInterval(()=>{
   room.remaining--;
   const counter=document.querySelector('[data-feel-counter]');
   if(counter)counter.textContent=room.remaining;
   if(room.remaining===0){
    clearInterval(room.clock);
    room.clock=0;
    R();
   }
  },1000);
 }
 R();
 document.querySelector('.feel-room-primary')?.focus();
}

function feelStopMusic(){
 const track=feelSupportRoom?.music;
 if(!track)return;
 feelSupportRoom.music=null;
 track.audio.pause();
 track.audio.removeAttribute('src');
 track.audio.load();
}
function feelStopTune(){
 feelStopMusic();
 R();
 document.querySelector('[data-feel-audio-group][aria-pressed=true]')?.focus();
}
function feelMusicVolume(value){
 const room=feelSupportRoom;
 if(!room)return;
 room.volume=Number(value);
 if(room.music)room.music.audio.volume=room.volume;
}
function feelMusicTime(track){
 if(feelSupportRoom?.music!==track)return;
 const audio=track.audio;
 const bar=document.querySelector('[data-feel-music-time]');
 const clock=document.querySelector('[data-feel-music-clock]');
 const duration=Number.isFinite(audio.duration)?audio.duration:0;
 if(bar){bar.max=duration||1;bar.value=audio.currentTime;}
 if(clock)clock.textContent=`${feelTime(audio.currentTime)} / ${feelTime(duration)}`;
}
function feelPlayTune(index){
 const room=feelSupportRoom;
 const tune=FEEL_TUNES[index];
 if(!room||!tune)return;
 room.musicError=false;
 let track=room.music;
 if(track?.index===index&&!track.audio.paused&&!track.audio.ended){
  track.audio.pause();
 }else{
  if(track?.index!==index){
   feelStopMusic();
   const audio=new Audio(`feel-audio/${tune.id}.mp3`);
   audio.volume=room.volume;
   track={index,audio};
   room.music=track;
   for(const event of ['timeupdate','durationchange'])audio.addEventListener(event,()=>feelMusicTime(track));
   audio.addEventListener('ended',()=>{if(room.music===track)R();});
  }
  track.audio.play().then(()=>{
   if(room.music!==track)return;
   const restore=document.activeElement?.dataset.feelTrack===String(index);
   R();
   if(restore)document.querySelector(`[data-feel-track="${index}"]`)?.focus();
  }).catch(()=>{
   if(room.music!==track)return;
   feelStopMusic();
   room.musicError=true;
   R();
   document.querySelector(`[data-feel-track="${index}"]`)?.focus();
  });
 }
 R();
 document.querySelector(`[data-feel-track="${index}"]`)?.focus();
}
document.addEventListener('visibilitychange',()=>{
 const track=feelSupportRoom?.music;
 if(document.hidden&&track&&!track.audio.paused){ track.audio.pause();R(); }
});
