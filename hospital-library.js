const HOSPITAL_AGES=['7-8','9-10','11-12'];
const HOSPITAL_MOVIES=[
 {id:'blood',title:['رحلة قطرة دم','A Drop of Blood on a Journey'],ages:HOSPITAL_AGES,
  clips:[
   ['يسافر الدم داخل الأوعية. تحمل الخلايا الحمراء الأكسجين إلى أجزاء الجسم.','Blood travels through vessels. Red cells carry oxygen to different parts of the body.'],
   ['تساعد الخلايا البيضاء في الدفاع عن الجسم، وتساعد الصفائح في وقف النزيف عند حدوث جرح صغير.','White cells help defend the body, and platelets help stop bleeding after a small cut.'],
   ['يضخ القلب الدم نحو الجسم. ويعود الدم إلى القلب لتستمر الرحلة.','The heart pumps blood around the body. Blood returns to the heart and the journey continues.']
  ]},
 {id:'needle', title:['لماذا نحتاج أحيانًا إلى إبرة؟','Why might we need a needle?'],ages:HOSPITAL_AGES,
  clips:[
   ['أحيانًا يحتاج الفريق إلى عيّنة دم صغيرة ليفهم كيف يعمل الجسم.','A small blood sample can help the team learn how the body is doing.'],
   ['وفي أحيان أخرى تساعد الإبرة على إعطاء لقاح أو إيصال دواء. لكل واحدة سبب مختلف.','At other times a needle can give a vaccine or medicine. The reasons differ.'],
   ['يمكنك أن تسأل الممرض «شو رح يصير؟» وأن تطلب وجود شخص تثق به قربك.','You can ask, “What will happen?” and have someone you trust close by.']
  ]},
 {id:'iv',title:['رحلة قطرة في المغذّي','A Drop on an IV Journey'],ages:['9-10','11-12'],
  clips:[
   ['المغذّي هو اسم يطلقه بعض الناس على السوائل التي تصل إلى الجسم عبر الوريد.','An IV can deliver fluid that travels into the body through a vein.'],
   ['تسير السوائل من الكيس عبر أنبوب رفيع. قد تكون سوائل أو دواء يختاره الفريق لك.','Fluid runs from a bag through a small tube. It may carry fluid or medicine chosen for you.'],
   ['يتابع فريق الرعاية المغذّي. إذا أزعجك شيء أو دق الجهاز، نادِ الممرض.','Your care team checks the IV. If something bothers you or a machine sounds, tell your nurse.']
  ]},
 {id:'scan',title:['كيف نلتقط صورة من الداخل؟','How do we take a picture from inside?'],ages:HOSPITAL_AGES,
  clips:[
   ['التصوير الطبي يساعد الفريق على رؤية أجزاء من جسمك، مثل العظام أو الأعضاء.','Medical imaging helps the team see parts inside your body, like bones or organs.'],
   ['تختلف الأجهزة. الأشعة السينية قد تظهر العظام، والرنين المغناطيسي يصوّر أجزاء أخرى باستخدام مغناطيس قوي.','Machines differ. An X-ray can show bones. MRI uses a strong magnet to picture other parts.'],
   ['يخبرك مختص التصوير كيف تستعد. بعض الأجهزة تصدر أصواتًا، ويمكنك أن تسأل عمّا ستسمعه.','Your imaging specialist explains how to prepare. Some machines make sounds. You can ask what to expect.']
  ]},
 {id:'team',title:['من يرافقني في المستشفى؟','Who is with me at the hospital?'],ages:HOSPITAL_AGES,
  clips:[
   ['الطبيب يسمع منك ويفحصك، ويتعاون مع الفريق ليضع خطة الرعاية.','Your doctor listens, checks how you are, and works with the team on your care plan.'],
   ['الممرض يتابع راحتك ويساعدك على فهم ما سيحدث، ويخبر الفريق بما تحتاج.','Your nurse checks your comfort, explains what happens next, and tells the team what you need.'],
   ['قد تقابل مختص التصوير أو فني المختبر. ولك أن تسأل كل شخص عن اسمه ودوره.','You may meet an imaging specialist or a lab technician. You can ask anyone their name and job.']
  ]},
 {id:'muscles',title:['ماذا يحدث حين أثني ذراعي؟','What happens when I bend my arm?'],ages:HOSPITAL_AGES,
  clips:[
   ['تساعدك العضلات على الحركة. عندما تشدّ عضلة نفسها تصبح أقصر وتسحب العظم.','Muscles help you move. When a muscle tightens, it shortens and pulls on a bone.'],
   ['عندما تثني ذراعك تعمل عضلة في مقدّمة الذراع. وعند فردها تعمل عضلة في الخلف.','A muscle at the front helps bend your arm. A muscle at the back helps straighten it.'],
   ['تعمل العضلات مع العظام والمفاصل. يمكنك أن تتابع الرسم بعينيك وترى دور كل جزء.','Muscles work with bones and joints. Follow the picture with your eyes to see each part’s job.']
  ]},
 {id:'lungs',title:['كيف يدخل الهواء إلى رئتي؟','How does air enter my lungs?'],ages:HOSPITAL_AGES,
  clips:[
   ['حين يدخل الهواء، يمرّ من الأنف أو الفم ثم عبر مجرى الهواء إلى الرئتين.','Air enters through your nose or mouth, then travels down the airway to your lungs.'],
   ['عضلة تحت الرئتين اسمها الحجاب الحاجز تساعد الصدر على التوسّع عند الشهيق.','A muscle below the lungs, the diaphragm, helps your chest expand when you breathe in.'],
   ['ينتقل الأكسجين من الرئتين إلى الدم. وعند الزفير يخرج الهواء مرة أخرى.','Oxygen passes from the lungs into the blood. When you breathe out, air leaves again.']
  ]}
];

const HOSPITAL_CHAPTERS={
 blood:[['الخلايا الحمراء','Red blood cells'],['الخلايا البيضاء والصفائح','White cells and platelets'],['القلب يضخّ الدم','The heart pumps blood']],
 needle:[['عيّنة الدم','A blood sample'],['لقاح أو دواء','A vaccine or medicine'],['اسأل الممرض','Ask your nurse']],
 iv:[['كيس السوائل','The fluid bag'],['من الكيس إلى الوريد','From the bag to the vein'],['الممرض يتابع','The nurse looks after it']],
 scan:[['صورة من الداخل','A picture from inside'],['أنواع التصوير','Types of scan'],['كيف أستعدّ؟','How do I get ready?']],
 team:[['الطبيب','The doctor'],['الممرض','The nurse'],['فريق يساعدني','The team helping me']],
 muscles:[['العضلة تشدّ','A muscle tightens'],['أثني وأفرد','Bending and straightening'],['العضلات والمفاصل','Muscles and joints']],
 lungs:[['يدخل الهواء','Air comes in'],['يتوسّع الصدر','The chest expands'],['الأكسجين في الدم','Oxygen in the blood']]
};
function hospitalUpdateChapter(player){
 const movie=hospitalMovie(player.dataset.movie);
 const chapter=Math.min(movie.clips.length-1,Math.floor(player.currentTime/8));
 const panel=document.getElementById('hospital-chapter');
 if(!panel||Number(panel.dataset.current)===chapter)return;
 panel.dataset.current=chapter;
 player.closest('.hospital-player').dataset.chapter=chapter;
 panel.querySelector('strong').textContent=studioWords(...HOSPITAL_CHAPTERS[movie.id][chapter]);
 panel.querySelectorAll('i').forEach((dot,index)=>{dot.dataset.current=String(index===chapter)});
}
function hospitalMovie(id){
 return HOSPITAL_MOVIES.find(movie=>movie.id===id);
}
function hospitalSetAge(age,parent){
 if(age!=='all'&&!HOSPITAL_AGES.includes(age))return;
 if(parent)ST.hospitalParentAge=age;
 else ST.hospitalAge=age;
 R();
 document.getElementById(`hospital-${parent?'parent':'child'}-${age}`)?.focus({preventScroll:true});
}
function hospitalCover(movie){
 return `<img src="hospital-art/${movie.id}.webp" width="384" height="384" alt="" decoding="async">`;
}
function hospitalShelf(parent=false){
 const x=studioWords,age=(parent?ST.hospitalParentAge:ST.hospitalAge)||'all';
 return `<section class="hospital-shelf" aria-labelledby="hospital-title">
  ${parent?'':siteBack("go('home')")}
  <div class="hospital-heading"><h2 id="hospital-title">${x('الجسم ورحلة المستشفى','The Body and a Hospital Journey')}</h2>
   <div class="hospital-ages" role="group" aria-label="${x('اختاري فئة عمرية','Choose an age group')}">
    ${['all',...HOSPITAL_AGES].map(key=>`<button id="hospital-${parent?'parent':'child'}-${key}" type="button" aria-pressed="${key===age}" onclick="hospitalSetAge('${key}',${parent})">${key==='all'?x('كل الأعمار','All ages'):`<bdi dir="ltr">${key.replace('-','–')}</bdi> ${x('سنوات','years')}`}</button>`).join('')}
   </div>
  </div>
  <div class="hospital-grid">${HOSPITAL_MOVIES.filter(movie=>age==='all'||movie.ages.includes(age)).map(movie=>{
   const selected=parent&&D.ac.l.includes(movie.id);
   return `<article class="hospital-tile" data-hospital-movie="${movie.id}">
    <button type="button" class="hospital-cover" aria-label="${x('شاهد','Play')} ${x(...movie.title)}" onclick="${parent?'acPrevL':'libOpen'}('${movie.id}')">
     ${hospitalCover(movie)}<span aria-hidden="true">▶</span>
    </button><div><h3>${x(...movie.title)}</h3>
    ${parent?`<button type="button" class="hospital-assign" aria-pressed="${selected}" onclick="acTogL('${movie.id}')">${selected?x('ضمن مهام اليوم','In today’s tasks'):x('أضيفي إلى المهام','Add to tasks')}</button>`:''}</div>
   </article>`;
  }).join('')}</div>
 </section>`;
}
function libOpen(id,source='shelf'){
 if(!hospitalMovie(id))return;
 ST.lb=id;
 ST.hospitalReturn=source;
 R();
 document.getElementById('hospital-movie-title')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function hospitalReturn(){
 const source=ST.hospitalReturn;
 ST.lb=null;
 if(source==='care'&&linkedFamilyPatient()){go('care');familyGardenOpen('acd')}
 else if(source==='daily')go('daily');
 else R();
}
function hospitalVideo(movie){
 const x=studioWords,lang=ST.lang==='ar'?'ar':'en';
 return `<section class="hospital-watch" aria-labelledby="hospital-movie-title">
  ${siteBack('hospitalReturn()',ST.hospitalReturn==='daily'?x('مهام اليوم','Today’s tasks'):x('المكتبة','Library'))}
  <h1 id="hospital-movie-title" tabindex="-1">${x(...movie.title)}</h1>
  <div class="hospital-player ${movie.id==='blood'?'hospital-vertical':''}" data-chapter="0">
   <div class="hospital-chapter" id="hospital-chapter" data-current="0">
    <strong>${x(...HOSPITAL_CHAPTERS[movie.id][0])}</strong><span aria-hidden="true"><i data-current="true"></i><i></i><i></i></span>
   </div>
   <div class="hospital-frame">
   <video id="hospital-player" controls playsinline preload="auto" ${movie.id==='blood'?'width="540" height="790"':'width="640" height="640"'} poster="hospital-art/${movie.id}.webp"
    data-movie="${movie.id}" ontimeupdate="hospitalUpdateChapter(this)" data-full="hospital-video/${movie.id}.mp4?v=2" data-light="hospital-video/${movie.id}-light.mp4?v=2" aria-label="${x(...movie.title)}">
    <track kind="captions" label="${x('العربية','English')}" src="hospital-video/${movie.id}-${lang}.vtt" srclang="${lang}" default>
   </video>
   ${movie.id==='blood'?`<div class="blood-legend" aria-hidden="true"><span>${x('حمراء','Red cells')}</span><span>${x('بيضاء','White cells')}</span><span>${x('صفائح','Platelets')}</span></div>`:''}
   </div>
   <p class="hospital-load-status" role="status" hidden></p>
   <div class="hospital-media-actions">
    <button type="button" onclick="hospitalRetry()">${x('جرّبي النسخة الخفيفة','Try the lighter version')}</button>
    <a href="hospital-video/${movie.id}-light.mp4?v=2" target="_blank" rel="noopener">${x('فتح الفيديو مباشرة','Open the video directly')}</a>
   </div>
  </div>
  <details><summary>${x('اقرأ فكرة الفيديو','Read the video notes')}</summary>
   ${movie.clips.map(line=>`<p>${x(...line)}</p>`).join('')}
  </details>
 </section>`;
}

const hospitalClips=new Map();
let hospitalMediaTask=null;

function hospitalPlayState(player,message,busy=false){
 const status=player.closest('.hospital-player').querySelector('.hospital-load-status');
 status.textContent=message;
 status.hidden=!message;
 player.setAttribute('aria-busy',String(busy));
}
function hospitalMediaMount(){
 hospitalMediaTask?.abort();
 hospitalMediaTask=null;
 const player=document.getElementById('hospital-player');
 if(player)hospitalLoadClip(player,!!navigator.connection?.saveData);
}
async function hospitalLoadClip(player,preferLight){
 hospitalMediaTask?.abort();
 const controller=new AbortController();
 hospitalMediaTask=controller;
 const stillCurrent=()=>player.isConnected&&!controller.signal.aborted;
 const x=studioWords;
 hospitalPlayState(player,x('نجهّز الفيديو…','Getting your video ready…'),true);
 const paths=preferLight?[player.dataset.light]:[player.dataset.full,player.dataset.light];
 for(const path of paths){
  try{
   let local=hospitalClips.get(path);
   if(!local){
    const request=new AbortController();
    const abort=()=>request.abort();
    controller.signal.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(abort,preferLight||path===player.dataset.light?8000:5000);
    let file;
    try{
     const response=await fetch(path,{credentials:'same-origin',signal:request.signal});
     if(!response.ok||!response.headers.get('content-type')?.startsWith('video/'))throw new Error('Video unavailable');
     file=await response.blob();
    }finally{
     clearTimeout(timer);
     controller.signal.removeEventListener('abort',abort);
    }
    if(!file.size)throw new Error('Empty video');
    if(!stillCurrent())return;
    local=URL.createObjectURL(file);
    hospitalClips.set(path,local);
   }
   if(!stillCurrent())return;
   player.onloadedmetadata=()=>hospitalPlayState(player,'');
   player.onerror=()=>{
    if(!stillCurrent())return;
    if(path!==player.dataset.light)hospitalLoadClip(player,true);
    else hospitalPlayState(player,x('تعذّر تشغيل الفيديو. جرّبي إعادة التحميل أو افتحي الملف مباشرة.','The video could not play. Retry or open the file directly.'));
   };
   player.src=local;
   player.load();
   return;
  }catch{
   if(!stillCurrent())return;
  }
 }
 hospitalPlayState(player,x('الفيديو تأخّر أكثر من المعتاد. جرّبي النسخة الخفيفة أو افتحي الفيديو مباشرة.','This is taking longer than usual. Try the lighter version or open the video directly.'));
}
function hospitalRetry(){
 const player=document.getElementById('hospital-player');
 if(player)hospitalLoadClip(player,true);
}
