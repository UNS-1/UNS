const FAMILY_ACTIONS={
 about:{label:['تعرّف عليّ','All about me'],image:'kid-settings-art/profile.webp'},
 review:{label:['مهام اليوم ورحلة النجوم','Today’s tasks and Star Journey'],image:'home-garden-art/jour.webp'},
 plan:{label:['مهام طفلي','My child’s tasks'],image:'nurse-art/reports.webp'},
 msg:{label:['رسالة لطفلي','A message for my child'],image:'nurse-art/wishes.webp'},
 sum:{label:['ملخّص النشاط','Activity summary'],image:'daily-art/book.webp'},
 skl:{label:['المهارات','Skills'],image:'daily-art/puzzle.webp'},
 acd:{label:['الفيديوهات والمكتبة','Videos and library'],image:'nurse-art/notes.webp'}
};

function familyGardenGate(){
 const x=studioWords;
 return `<section class="family-garden family-gate" aria-labelledby="work-title">
  <div class="family-cover">
   <div>${siteBack('welcomeFirst()')}<h1 id="work-title">${gardenAreaLabels().care}</h1><p>${x('كل ما يساعدكم على مرافقة طفلكم في يومه، في مكان واحد.','Everything you need to be part of your child’s day, in one place.')}</p>${guideCard('family')}</div>
   <img src="family-art/window.webp" width="900" height="600" alt="" fetchpriority="high">
  </div>
  <section class="family-sheet family-demo-entry"><h2>${x('تعرّفوا على منطقة الأهل','Explore the parents area')}</h2><p>${x('شاهدوا مثالًا للوحة ببيانات توضيحية قبل ربط حسابكم.','See a dashboard with example information before linking your account.')}</p><button class="family-primary" type="button" onclick="familyDemoSignIn()">${x('جرّب اللوحة','Try the dashboard')}</button></section>
   ${familyGroupCard(FAMILY_GROUPS[3])}
   <div class="family-gate-fields">
   <form class="family-sheet family-code-form" onsubmit="redeem();return false">
    <h2>${x('افتحوا مساحة طفلكم','Open your child’s space')}</h2>
    <label for="fcode">${x('كود الربط من فريق الرعاية','Link code from the healthcare team')}</label>
    <div class="family-code-input">
     <input id="fcode" type="text" dir="ltr" maxlength="12" required autocomplete="off" autocapitalize="characters" placeholder="XXXXX-XXXXX"
      ${ST.cerr?'aria-invalid="true" aria-describedby="family-code-error"':''}>
     <button type="button" onclick="pasteTo('fcode',this)">${t('paste')}</button>
    </div>
    ${ST.cerr?`<p id="family-code-error" class="family-error" role="alert">${t(ST.catt>=5?'clock':'cbad')}</p>`:''}
    <button class="family-primary" type="submit">${x('افتح ملف طفلي','Open my child’s file')}</button>
    <details><summary>${x('أين أجد الكود؟','Where do I find the code?')}</summary>
     <p>${x('يعطيكم فريق الرعاية كودًا من تبويب «الملف والربط» في ملف طفلكم. يُستخدم مرة واحدة.','Ask the healthcare team for a one-time code from “Profile & link” in your child’s file.')}</p>
     <button type="button" onclick="go('nurse')">${gardenAreaLabels().nurse}</button>
    </details>
   </form>
   <aside class="family-sheet family-account">
    ${familySymbol('lock')}<h2>${x('حساب ولي الأمر','Parent account')}</h2>
    <p>${x('ادخلوا إلى حسابكم أو أنشئوا حسابًا جديدًا.','Sign in to your account or create a new one.')}</p>
    <a class="family-secondary" href="app.html?from=care">${x('الانتقال إلى الحساب','Go to account')}</a>
   </aside>
  </div>
 </section>`;
}

function familySymbol(name){
 return `<i class="family-symbol family-symbol-${name}" aria-hidden="true"><i></i></i>`;
}
function familyGardenOpen(key){
 if(!linkedFamilyPatient()||(key!=='start'&&!Object.hasOwn(FAMILY_ACTIONS,key)))return;
 ST.ct=key;
 R();
 window.scrollTo(0,0);
 document.getElementById(key==='start'?'work-title':'family-section-title')?.focus({preventScroll:true});
}
const FAMILY_GROUPS=[
 {keys:['review','plan','sum'],title:['يوم طفلي','My child’s day'],hint:['مهام اليوم ورحلة النجوم والتخطيط وملخّص النشاط','Tasks, Star Journey, planning and activity']},
 {keys:['about','msg'],title:['طفلي وأنا','My child and me'],hint:['تعرّف عليّ ورسالة لطفلي','All about me and a message for my child']},
 {keys:['acd','skl'],title:['التعلّم واللعب','Learn and play'],hint:['مكتبة الفيديوهات وأنشطة المهارات','Video library and skill activities']},
 {keys:[],title:['كيف أساند طفلي؟','How can I support my child?'],hint:['مواقف من المستشفى والبيت','Practical help in hospital and at home']}
];
function familyGroupCard({keys:[key],title,hint}){
 const image=key?FAMILY_ACTIONS[key].image:'daily-art/book.webp';
 return `<button type="button" class="family-action-card family-action-${key||'guide'}" onclick="${key?"familyGardenOpen('"+key+"')":"go('handbook')"}">
 <img src="${image}" width="82" height="70" alt=""><span><strong>${studioWords(...title)}</strong><small>${studioWords(...hint)}</small></span><i class="family-chevron" aria-hidden="true"></i></button>`;
}
function familyGroupNav(tab){
 const group=FAMILY_GROUPS.find(g=>g.keys.includes(tab));
 return `<nav class="family-switch" aria-label="${studioWords(...group.title)}">${group.keys.map(k=>`<button type="button" aria-pressed="${tab===k}" onclick="familyGardenOpen('${k}')">${studioWords(...({review:['اليوم والنجوم','Today and stars'],plan:['تخطيط المهام','Plan tasks'],sum:['ملخّص النشاط','Activity'],acd:['الفيديوهات','Videos']}[k]||FAMILY_ACTIONS[k].label))}</button>`).join('')}</nav>`;
}
function familyGardenMessages(){
 const x=studioWords;
 return `<form class="family-sheet family-message" onsubmit="gardenParentMessage();return false">
  <label for="cm">${x('اكتبوا رسالة لطفلكم','Write a message for your child')}</label>
  <textarea id="cm" rows="4" maxlength="300" required placeholder="${x('أنا معك يا حبيبي…','I’m thinking of you…')}"></textarea>
  <button type="submit" class="family-primary">${x('أرسل الرسالة','Send message')}</button>
  ${ST.gardenMessageSent?`<p class="family-status" role="status">${x('أُضيفت رسالة الدعم.','The support message was added.')}</p>`:''}
 </form>`;
}
function plParent(){
 const x=studioWords,today=plISO(plNow()),nextHour=plPad((plNow().getHours()+1)%24)+':00';
 const draft=ST.pq||(ST.pq={t:'',d:today,h:nextHour});
 const errors=[null,x('اكتبوا اسم المهمة.','Enter the task name.'),x('اختاروا تاريخًا من اليوم فصاعدًا.','Pick today or a later date.'),x('اختاروا وقتًا.','Pick a time.'),x('اختاروا نشاطًا للطفل، مثل التلوين أو الرسم.','Choose a child activity, such as coloring or drawing.')];
 return `<div class="family-section-grid family-planner" id="plp">
  <form class="family-sheet family-form" onsubmit="plQuick();return false">
   <h3>${x('أضيفوا مهمة','Add a task')}</h3>
   <label for="pqt">${x('المهمة','Task')}</label>
   <input id="pqt" required maxlength="60" data-activity="${esc(draft.activity||'')}" oninput="delete this.dataset.activity" value="${esc(draft.t)}" placeholder="${x('مثلًا تلوين رسمة معًا','For example, color a picture together')}">
   <div class="family-field-pair">
    <label for="pqd">${x('التاريخ','Date')}<input id="pqd" required type="date" min="${today}" value="${esc(draft.d)}"></label>
    <label for="pqh">${x('الوقت','Time')}<input id="pqh" required type="time" value="${esc(draft.h)}"></label>
   </div>
   <button class="family-primary" type="submit">${x('إضافة المهمة','Add task')}</button>
   ${ST.pqe?`<p class="family-error" role="alert">${errors[ST.pqe]}</p>`:''}
   ${ST.pqok?`<p class="family-status" role="status">${x('أُضيفت المهمة.','Task added.')}</p>`:''}
  </form>
  ${familyPlanSuggestionView()}
 </div>`;
}
const FAMILY_SKILL_LABELS={
 cog:['يفكّر ويركّز','Think and focus'],
 emo:['يعبّر عن مشاعره','Express feelings'],
 soc:['يلعب ويتعاون معنا','Play and cooperate'],
 phy:['يحرّك إيديه وجسمه','Move hands and body'],
 lif:['يختار ويعتمد على نفسه','Choose and do things independently']
};
function sklParent(){
 const x=studioWords,iso=plISO(plNow()),focus=D.focus||[];
 const suggestions=sklPick(3);
 const added=D.pl.tasks.filter(task=>!task.off&&task.sk&&task.date===iso).length;
 const focusLabels=focus.map(id=>x(...FAMILY_SKILL_LABELS[id])).join('، ');
 return `<div class="family-skills-simple">
  <section class="family-sheet family-skill-intro">
   <h2>${x('شو تحبّوا تجرّبوا مع طفلكم؟','What would you like to try together?')}</h2>
   <p>${x('اختاروا نشاطًا صغيرًا حسب رغبته وطاقته اليوم.','Pick a small activity to suit your child’s wishes and energy today.')}</p>
   <details class="family-skill-filter"><summary>${focusLabels||x('اختيار نوع النشاط · اختياري','Choose an activity type · optional')}</summary>
    <p>${x('اختاروا نوعًا أو نوعين.','Choose one or two.')}</p>
    <div class="family-buttons">${DIMS.map(d=>`<button type="button" aria-pressed="${focus.includes(d[0])}" onclick="familySkillFocus('${d[0]}')">${x(...FAMILY_SKILL_LABELS[d[0]])}</button>`).join('')}</div>
   </details>
  </section>
  <div class="family-skill-cards">${suggestions.map(activity=>{
   const chosen=sklHas(activity.id,iso);
   const info=FAMILY_SKILL_LABELS[activity.pri]||FAMILY_SKILL_LABELS[activity.dims[0]];
   return `<article class="family-sheet family-skill-card">
    <h3>${actTitle(activity)}</h3>
    <p>${activity.how[ST.lang==='ar'?0:1]}</p>
    ${info?`<small>${x('فرصة لطفلكم أن ','A chance to ')}${x(...info)}</small>`:''}
    <button type="button" class="family-primary" data-skill-add="${activity.id}" ${chosen?'disabled':''} onclick="sklAdd('${activity.id}',0)">${chosen?x('✓ أُضيف لليوم','✓ Added today'):x('أضف لليوم','Add for today')}</button>
   </article>`;
  }).join('')}</div>
  <div class="family-skill-footer">
   <button type="button" onclick="ST.sklr=(ST.sklr||0)+1;R()">${x('اقترح أنشطة أخرى','Show other activities')}</button>
   ${added?`<div class="family-status" role="status">${x('أُضيفت أنشطة إلى مهام اليوم.','Activities added to today’s tasks.')} <button type="button" onclick="familyGardenOpen('plan')">${x('عرض مهام طفلي','View my child’s tasks')}</button></div>`:''}
  </div>
  <details class="family-sheet family-skill-week"><summary>${x('أخطّط لأيام قادمة','Plan ahead')}</summary>
   <p>${x('أضيفوا ثلاثة أنشطة موزّعة على اليوم وبعد يومين وبعد أربعة أيام. بتقدروا تعدّلوها من مهام طفلي.','Add three activities for today, in two days and in four days. Edit them in My child’s tasks.')}</p>
   <button class="family-primary" type="button" onclick="sklWeek()">${x('إضافة الأنشطة الثلاثة','Add the three activities')}</button>
   ${ST.sklw?`<p role="status">${x('تمّت إضافة الأنشطة.','Activities added.')}</p>`:''}
  </details>
  <p class="family-caption">${t('sl_note')}</p>
 </div>`;
}
function familySkillFocus(id){
 sklFocus(id);
 const detail=document.querySelector('.family-skill-filter');
 if(detail){detail.open=true;detail.querySelector('button[aria-pressed=true]')?.focus({preventScroll:true})}
}
function familyLearningItem({title,shown,toggle,open,videoId}){
 const x=studioWords;
 return `<li class="family-item"><strong>${title}</strong><div class="family-buttons">
  <button type="button" aria-pressed="${shown}" onclick="${toggle}">${shown?x('ظاهر للطفل','Shown to your child'):x('مخفي','Hidden')}</button>
  <button type="button" onclick="${open}">${x('معاينة','Preview')}</button>
  ${videoId?(ST.acdel===videoId?`<button type="button" onclick="acDelV('${videoId}')">${x('تأكيد الحذف','Confirm deletion')}</button><button type="button" onclick="ST.acdel=null;R()">${x('إلغاء','Cancel')}</button>`:
   `<button type="button" onclick="ST.acdel='${videoId}';R()">${x('حذف الفيديو','Delete video')}</button>`):''}
 </div></li>`;
}
function acParent(){
 dtEnsure();
 const x=studioWords,active=acActive().length;
 return `<div id="acp">
  <details class="family-extra" ${ST.acmsg||ST.acvt||ST.acvu?'open':''}><summary>${x('فيديوهات من اختياري','My video picks')} · <bdi>${active} / 3</bdi></summary>
  <div class="family-learning-summary">
   <p>${x('يمكنكم إضافة حتى 3 فيديوهات من اختياركم إلى تحديات اليوم.','Add up to three videos of your choice to today’s challenges.')}</p>
   <span class="family-state" data-on="true"><bdi>${active} / 3</bdi></span>
  </div>
  ${ST.acmsg?`<p class="family-status" role="status">${acMsgTxt()}</p>`:''}
  <div class="family-section-grid hospital-custom">
   <section class="family-sheet"><h3>${x('أضِف فيديو لطفلك من YouTube','Add a YouTube video for your child')}</h3>
    <form class="family-form" onsubmit="acAddV();return false">
     <label for="acvt">${x('عنوان الفيديو','Video title')}</label>
     <input id="acvt" required maxlength="60" value="${esc(ST.acvt||'')}" oninput="ST.acvt=this.value">
     <label for="acvu">${x('رابط YouTube','YouTube link')}</label>
     <input id="acvu" required maxlength="200" dir="ltr" inputmode="url" placeholder="https://www.youtube.com/watch?v=…" value="${esc(ST.acvu||'')}" oninput="ST.acvu=this.value">
     <button type="submit" class="family-primary">${x('إضافة الفيديو','Add video')}</button>
    </form>
    <p class="family-caption">${x('شاهدوا الفيديو أولًا. قد يعرض YouTube اقتراحات من القناة نفسها بعد انتهائه.','Preview videos first. YouTube may show suggestions from the same channel after playback.')}</p>
    ${D.ac.v.length?`<ul class="family-list">${D.ac.v.map(video=>familyLearningItem({title:esc(video.title),shown:video.on,toggle:`acTogV('${video.id}')`,open:`acPrevV('${video.id}')`,videoId:video.id})).join('')}</ul>`:''}
   </section>
  </div>
  </details>
  ${hospitalShelf(true)}
 </div>`;
}
function insParent(){
 const x=studioWords,i=ST.lang==='ar'?0:1,patient=linkedFamilyPatient();
 const data=patient.live?insLoad():{d:{}},week=insSum(data,7,0),recent=insSum(data,14,0);
 const day=plISO(plNow()),days=Array.from({length:7},(_,index)=>{
  const date=plAdd(day,index-6),entry=data.d[date];
  return {label:plFmt(plParse(date),{weekday:'short'}),active:!!entry&&!!(insN(entry.v)+insN(entry.p)+insN(entry.k))};
 });
 const interests=INS_A.filter(activity=>recent.v[activity[0]]).sort((a,b)=>recent.v[b[0]]-recent.v[a[0]]).slice(0,3);
 const statistics=[[week.act,x('أيام نشاط من أصل 7','Active days out of 7')],[insN(week.p),x('ألعاب مكتملة','Games finished')],[insN(week.k),x('تحديات منجزة','Challenges done')]];
 return `<div class="family-section-grid" id="ins">
  <section class="family-sheet"><h3>${x('آخر سبعة أيام','Last seven days')}</h3>
   <div class="family-stats">${statistics.map(([value,label])=>`<div><b>${value}</b><span>${label}</span></div>`).join('')}</div>
   <ul class="family-week">${days.map(item=>`<li data-active="${item.active}" aria-label="${item.label}، ${item.active?x('نشاط','Active'):x('دون نشاط','No activity')}"><i aria-hidden="true"></i><span>${item.label}</span></li>`).join('')}</ul>
   ${week.act===0?`<p class="family-empty">${x('ستظهر أيام اللعب والتعلّم عندما يبدأ طفلكم.','Play and learning days will appear once your child gets started.')}</p>`:''}
   <p class="family-caption">${x('النشاط يعرض اللعب والتعلّم فقط.','Activity shows play and learning only.')}</p>
  </section>
  ${interests.length?`<section class="family-sheet">
   <h3>${x('أنشطة جرّبها مؤخرًا','Recently tried activities')}</h3>
   <ul class="family-list">${interests.map(item=>`<li class="family-item">${item[2][i]}</li>`).join('')}</ul>
  </section>`:''}
 </div>`;
}
function familyGardenView(){
 const x=studioWords,current=linkedFamilyPatient();
 if(!current)return familyGardenGate();
 const views={about:()=>myBook.shared(current,"family"),sum:insParent,plan:plParent,skl:sklParent,acd:acParent,msg:familyGardenMessages,review:familyDailyReview};
 const tab=Object.hasOwn(views,ST.ct)?ST.ct:'start';
 if(tab==='start')return `<section class="family-garden family-home" aria-labelledby="work-title">
  <div class="family-cover"><div><h1 id="work-title" tabindex="-1">${gardenAreaLabels().care}</h1>
   <div class="family-child">${ptAv(current)}<dl>
    <div><dt>${x('ملف الطفل','Child file')}</dt><dd>${ptName(current)}</dd></div>
    <div><dt>${x('عضو فريق الرعاية','Care team member')}</dt><dd>${current.nurseName?esc(current.nurseName):x('لم يُحدّد بعد','Not assigned yet')}</dd></div>
   </dl></div>
   ${window.unsFamilyDemo?`<p class="family-demo-notice">${x('معاينة بملف طفل خيالي. تنتهي التجربة عند تسجيل الخروج.','Preview with a fictional child. Sign out to end the demo.')}</p>`:''}
   ${guideCard('family')}
   <div class="family-buttons">${siteBack("welcomeAdultHome('care')",x('الرئيسية','Home'))}
    <button type="button" onclick="clearFamilySession();if(!window.unsFamilyDemo)go('home')">${x('تسجيل الخروج','Sign out')}</button></div></div>
   <img src="family-art/window.webp" width="900" height="600" alt="" fetchpriority="high">
  </div>
  <nav class="family-action-grid" aria-label="${x('أقسام منطقة الأهل','Parents area sections')}">${FAMILY_GROUPS.map(familyGroupCard).join('')}</nav>
 </section>`;
 const {label,image}=FAMILY_ACTIONS[tab];
 return `<section class="family-garden family-page" aria-labelledby="family-section-title">
  ${siteBack("familyGardenOpen('start')",x('منطقة الأهل','Parents area'),'family-back')}
  <header class="family-page-head"><img src="${image}" width="82" height="70" alt=""><h1 id="family-section-title" tabindex="-1">${x(...label)}</h1></header>
  ${familyGroupNav(tab)}
  ${views[tab]()}
 </section>`;
}

function familyDemoSignIn(){
 const demo=new URL(location.href);
 demo.searchParams.set('familyDemo','1');
 demo.hash='care';
 location.assign(demo.href);
}
