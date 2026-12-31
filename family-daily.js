const dailyTaskNow=()=>Date.now();
const dailyStartRotation=now=>dtCalendarDay(now);
const DAILYWISH={
 wm1:['اختيار قصة','Pick a story','اختر قصة قصيرة تحب أن تستمع إليها أو تقرأها مع أحد.','Pick a short story to listen to or read with someone.','story'],
 wm2:['ألوان اليوم','Today’s colors','اختر لونًا يعجبك ولوّن جزءًا صغيرًا من رسمة.','Pick a color you like and color a small part of a picture.','album'],
 wm3:['اختيار صوت هادئ','Pick a calm sound','اختر صوتًا أو مقطوعة تحب أن تستمع إليها قليلًا.','Choose a sound or piece of music you’d like to listen to for a little while.','feel'],
 wm4:['لحظة مع شخص أحبّه','A moment with someone I love','اختر شيئًا بسيطًا تحب أن تفعله مع أحد أحبّائك.','Choose something simple you’d like to do with someone you love.','people'],
 wm5:['سؤال أريد أن أطرحه','A question I’d like to ask','اختر سؤالًا تحب أن تطرحه على ممرضك، واحتفظ به إلى أن تلتقيه.','Think of a question for your nurse and save it until you see them.',null],
 custom:['خطوة صغيرة لأمنيتي','A little step toward my wish','فكّر في طريقة بسيطة يمكنك بها الاقتراب من أمنيتك، أو تحدّث عنها مع شخص تثق به.','Think of a small step toward your wish, or talk about it with someone you trust.',null]
};
function dailyRecentItems(items,now){
 return items.filter(item=>!item.demo&&item.loggedAt>=now-DT_MS&&item.loggedAt<=now);
}
// Save only the fields that tailor activities, locally for this child.
// All devices linked to a child use the same 24-hour cycle.
function linkedTaskSession(){
 const key=window.guardianMode&&sessionStorage.getItem('ga-session');
 return typeof key==='string'&&key.length===72?key:null;
}
function dailySharedCycle(now){
 if(!linkedTaskSession())return null;
 const rotation=Math.floor(now/DT_MS);
 return {start:rotation*DT_MS,rotation};
}
const sharedTaskFocus={locate:'pain',pause:'tired',ask:'scared',support:'worried',slow:'angry',comfort:'sad',connect:'lonely',explain:'confused',color:'calm',anticipate:'excited',draw:'happy',explore:'dk'};
const localTaskReports={};
let sharedTasks=null,sharedTaskError=false,lastTaskFetch=0,taskFetchId=0;
function dailySyncLabel(){
 if(sharedTaskError)return dgText('تعذّر تحديث المهام. بنحاول مرة ثانية.','Could not refresh tasks. Retrying.');
 if(!sharedTasks)return dgText('بنجهّز مهامك…','Getting your tasks ready…');
 if(localTaskReports.feel||localTaskReports.sym)return dgText('حسب اختياراتك على هالجهاز','Using your choices on this device');
 return sharedTasks.focus||sharedTasks.movement!=='choose'?dgText('حسب آخر بلاغاتك المشتركة','Based on your latest shared reports'):'';
}
async function dailySync(force=false, savedReport=null){
 const key=linkedTaskSession();
 if(!key||!GA.child||!SBC||(!force&&Date.now()-lastTaskFetch<8000))return;
 lastTaskFetch=Date.now();
 const id=++taskFetchId,child=GA.child;
 const isCurrent=()=>id===taskFetchId&&child===GA.child&&key===linkedTaskSession();
 const before=JSON.stringify([sharedTasks,sharedTaskError]);
 if(savedReport&&localTaskReports[savedReport.k]===savedReport)delete localTaskReports[savedReport.k];
 try{
  const {data,error}=await SBC.rpc('uns_daily_task_context',{session_key:key}).abortSignal(AbortSignal.timeout(8000));
  if(!isCurrent())return;
  if(error||!data||!['rest','quiet','easy','guided','choose'].includes(data.movement))throw Error('Unable to load daily tasks');
  sharedTasks=data;
  sharedTaskError=false;
 }catch{
  if(!isCurrent())return;
  sharedTasks=null;
  sharedTaskError=true;
 }
 if(['daily','home'].includes(ST.view)&&(savedReport||before!==JSON.stringify([sharedTasks,sharedTaskError])))R();
}
addEventListener('online',()=>dailySync(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dailySync(true)});
const dailyReportKey=()=>dtKey()+'_reports';
function dailySavedReports(){
 try{return JSON.parse(localStorage.getItem(dailyReportKey())||'{}')||{}}catch{return {}}
}
function dailyRecordReport(report){
 const reports=dailySavedReports();
 if(report.k==='feel'){
  const feelings=report.v.filter(key=>Object.hasOwn(DAILY_FEELING_OPTIONS,key));
  if(!feelings.length)return;
  reports.feel={v:feelings,loggedAt:report.loggedAt};
 }else if(report.k==='sym'){
  reports.sym={s:report.s.filter(key=>['breath','dizzy','tired'].includes(key)),pain:report.pain,loggedAt:report.loggedAt};
 }else return;
 if(linkedTaskSession())localTaskReports[report.k]=report;
 try{localStorage.setItem(dailyReportKey(),JSON.stringify(reports))}catch{}
}
function dailyCareContext(now=dailyTaskNow()){
 const reports=dailySavedReports();
 const health=reports.sym?.loggedAt<=now?reports.sym:null;
 let worried=reports.feel?.loggedAt<=now?reports.feel:null;
 if(linkedTaskSession()&&!localTaskReports.feel){
  const key=sharedTaskFocus[sharedTasks?.focus];
  worried=key?{v:[key]}:null;
 }
 const pain=typeof health?.pain==='number'?health.pain:0;
 const confirmedZero=health?.pain===0;
 const uncertain=!!health&&(health.pain==='na'||health.pain==null);
 const feelings=worried?.v||[];
 const needsQuiet=feelings.includes('tired')||feelings.includes('pain')||
  (health?.s||[]).some(key=>['breath','dizzy','tired'].includes(key));
 let movement=pain>=7||needsQuiet?'rest':pain>=4||uncertain?'quiet':pain>0?'easy':confirmedZero?'guided':'choose';
 if(linkedTaskSession()){
  if(!sharedTasks)movement='rest';
  else if(!localTaskReports.sym)movement=sharedTasks.movement;
  if(feelings.includes('tired')||feelings.includes('pain')||['pause','locate'].includes(sharedTasks?.focus))movement='rest';
 }
 return {movement,worried,wish:dailyRecentItems(D.wishes,now).at(-1)};
}
function dailyTaskOption(titleAr,titleEn,bodyAr,bodyEn,route=null){
 return {title:[titleAr,titleEn],body:[bodyAr,bodyEn],route};
}
const DAILY_FEELING_OPTIONS={
 pain:['بدي أحكي وين بيوجعني','Show where it hurts','فرجي شخصًا كبيرًا بتثق فيه وين بتتوجّع، أو اطلب منه يقعد معك.','Show a grown-up you trust where it hurts, or ask them to sit with you.',null],
 tired:['بدي أرتاح شوي','I need a break','اختَر طريقة مريحة ترتاح فيها. إذا بتحب، اطلب من شخص يقعد جنبك.','Find a comfortable way to rest. You can ask someone to sit with you.',null],
 scared:['سؤال يطمنّي','A question to help me feel ready','اختَر سؤالًا عن اللي خايف منه واسأله لشخص بتثق فيه.','Pick a question about what scares you and ask someone you trust.',null],
 worried:['شو بيساعدني هسّا؟','What would help right now?','اختَر شي صغير بيساعدك، مثل الهدوء أو إنك تحكي مع شخص قريب.','Pick one small thing that might help, like some quiet or talking with someone close.','feel'],
 angry:['لحظة قبل ما أحكي','A moment before I speak','خذ وقتك. ولما تكون جاهز، جرّب تقول: أنا معصّب وبدي شويّة هدوء.','Take your time. When you are ready, try saying: I am angry and I need a little quiet.',null],
 sad:['راحة بطريقتي','Comfort my way','اختَر قصة قصيرة أو اطلب من شخص بتحبه يقعد جنبك شوي.','Pick a short story or ask someone you love to sit with you.','story'],
 lonely:['تحيّة لحد بحبّه','Say hello to someone I miss','اختَر شخصًا اشتقتله. إذا بتحب، فرجيه رسمة أو ابعثله تحيّة.','Think of someone you miss. If you like, show them a drawing or send a hello.','people'],
 confused:['اشرحولي مرّة ثانية','Please explain it again','اختَر إشي مش واضح واطلب من شخص يحكيلك عنه بكلمات أبسط.','Pick one thing that is unclear and ask someone to explain it in simpler words.',null],
 calm:['لحظة هدوء بحبها','A calm moment I enjoy','اختَر لون أو قصة صغيرة بتناسب لحظتك.','Pick a color or a little story that suits your quiet moment.','album'],
 happy:['لحظة حلوة','A good moment','اختَر لحظة فرّحتك اليوم. إذا بتحب، ارسمها.','Pick a moment that made you happy today. Draw it if you like.','draw'],
 excited:['شي متحمّس إله','Something I look forward to','اختَر شي متحمّس إله وشارك حماسك مع حدا بتحبه إذا بتحب.','Pick something you look forward to and share it with someone you love if you like.','people'],
 dk:['لسه مش عارف','I am still figuring it out','إذا بتحب، اختَر لونًا يعبّر عن يومك أو ارجع للمشاعر بعدين.','If you like, choose a color for your day or come back to feelings later.','album']
};
const DAILY_FEELING_PRIORITY=Object.keys(DAILY_FEELING_OPTIONS);
function dailyTaskVariant(id,context=dailyCareContext()){
 if(id==='ch_move'){
  const key=context.movement;
  if(key==='rest')return dailyTaskOption('وقت للراحة','Time to rest','خذ وقتًا للراحة بالطريقة المريحة لك. يمكنك طلب وجود شخص معك.','Rest in a way that feels comfortable. You can ask someone to stay with you.');
  if(key==='quiet')return dailyTaskOption('لحظة هادئة','A quiet moment','استمع إلى قصة قصيرة أو اختر شيئًا هادئًا تحبه.','Listen to a short story or choose something quiet you enjoy.','story');
  if(key==='easy')return dailyTaskOption('نشاط من مكاني','An activity from my spot','اختر صورة في الألبوم ولوّن منها ما تحب بينما تبقى في مكانك المريح.','Pick a picture to color from a comfortable spot and do as much as you like.','album');
  return dailyTaskOption('نشاط على راحتي','An activity at my pace',
   'إذا اختار لك فريق الرعاية حركة مناسبة، جرّبها معه عندما تكون مرتاحًا. ويمكنك اختيار قصة هادئة بدلها.',
   'If your care team has chosen a movement for you, try it with them when you feel comfortable. You can choose a quiet story instead.','story');
 }
 if(id==='ch_feel'){
  const feelings=context.worried?.v||[];
  const key=DAILY_FEELING_PRIORITY.find(feeling=>feelings.includes(feeling));
  if(key)return dailyTaskOption(...DAILY_FEELING_OPTIONS[key]);
 }
 if(id==='ch_talk'&&context.wish){
  const [ar,en,bodyAr,bodyEn,route]=DAILYWISH[context.wish.m]||DAILYWISH.custom;
  return dailyTaskOption(ar,en,bodyAr,bodyEn,route);
 }
 return null;
}
// The child chooses how much to do. Recorded symptoms still take priority.
const DAILY_ENERGY_OPTIONS={
 ch_think:[
  ['شي لونه حلو','A color I like','شوف حواليك من مكانك واختَر لونًا بيعجبك.','From where you are, look around and pick a color you like.',null],
  ['خمن الشي','Guess the object','فكّر بشي موجود بالغرفة. إذا في حدا جنبك، اعطيه تلميح ليخمنه.','Think of something in your room. If someone is with you, give them a clue.',null],
  ['صوت حولي','A sound around me','إذا الجو مريح، اسمع لحظة واختَر صوتًا لاحظته.','If it feels comfortable, listen for a moment and notice one sound.',null]
 ],
 ch_talk:[
  ['تحيّة صغيرة','A little hello','إذا حبيت، احكِ تحيّة قصيرة لشخص بتحبه.','If you like, say a quick hello to someone you love.','people'],
  ['شي بحبّه','Something I like','اختَر لعبة أو أكلة بتحبها. ممكن تشارك اختيارك مع حدا قريب منك.','Pick a game or food you like. You can share your choice with someone nearby.',null],
  ['مين ببالي؟','Who am I thinking of?','اختَر شخصًا اشتقتله. إذا بتحب، خَلّي حدا يوصّله سلامك.','Think of someone you miss. If you like, ask someone to pass along a hello.','people']
 ],
 ch_move:[
  ['استراحة على راحتي','A break at my pace','خذ لحظة راحة بالطريقة اللي بتريحك.','Take a break in a way that feels comfortable.',null],
  ['قصة من مكاني','A story from my spot','اختَر قصة قصيرة واقرأ منها قد ما بتحب.','Pick a short story and read as much as you like.','story'],
  ['رسمة من مكاني','A picture from my spot','اختَر رسمة ولوّن منها قد ما بتحب.','Pick a picture and color as much as you like.','album']
 ],
 ch_feel:[
  ['لون لمشاعري','A color for my feelings','اختَر لونًا يشبه شعورك هسّا.','Pick a color that fits how you feel right now.','album'],
  ['وجهي اليوم','My face today','اختَر وجهًا يشبه شعورك.','Pick a face that looks like how you feel.','feel'],
  ['شيء بيريّحني','Something comforting','فكّر بشيء صغير بيريّحك هسّا.','Think of one small thing that would comfort you.',null]
 ]
};
function dailyEnergyDetails(id,context){
 const choices=DAILY_ENERGY_OPTIONS[id];
 const lowEffort=D.dt.energy===0||['rest','quiet','easy'].includes(context.movement);
 if(!choices||!lowEffort||D.dt.d.includes(id))return null;
 if(id==='ch_feel'&&context.worried?.v?.length)return null;
 if(id==='ch_feel'&&dailyNeedsRest(context))return dailyTaskOption(...DAILY_FEELING_OPTIONS.tired);
 if(id==='ch_move'&&['rest','quiet'].includes(context.movement))return null;
 return dailyTaskOption(...choices[D.dt.vr[id]||0]);
}
// Each lane rotates independently, so tasks can introduce the child to
// different parts of UNS while still using the existing completion slots.
const DAILY_ROUTES={
 ch_think:[
  ['puzzle','ركّب جزءًا من صورة','Build part of a picture','اختَر بازل بعدد قطع مريح إلك.','Pick a puzzle with a comfortable number of pieces.'],
  ['match','فقاعات السحر','Magic bubbles','جرّب مطابقة كم فقاعة من اختيارك.','Try matching a few bubbles of your choice.'],
  ['mem','ذاكرة البطاقات','Memory cards','جرّب تلاقي زوج بطاقات. كمّل إذا بتحب.','Find a matching pair. Keep playing if you like.'],
  ['five-line','خمسة على خط','Five in a row','إذا في حدا جنبك وحاب يلعب، جرّبوا جولة سوا.','If someone is with you and wants to play, try a round together.'],
  ['chess','شطرنج أُنس','UNS chess','جرّب كم نقلة مع شخص بتحبه.','Try a few moves with someone you like.'],
  ['puzzle','ركّب كم قطعة','Fit a few puzzle pieces','اختَر صورة بتحبها وركّب منها كم قطعة على راحتك.','Pick a picture you like and fit a few pieces at your own pace.'],
  ['story','حكاية جديدة','A new story','اختَر حكاية وكمل منها قد ما بتحب.','Pick a story and read as much as you like.']
 ],
 ch_talk:[
  ['people','حدا بحبّه','Someone I care about','اختَر حدا من «ناسي» تحب تتواصل معه.','Pick someone from My People you would like to connect with.'],
  ['pets','وقت مع حيواني','Time with my pet','اختَر شي واحد تعمله لحيوانك داخل اللعبة.','Pick one thing to do for your pet in the game.'],
  ['draw','رسمة بدي أشاركها','A drawing to share','ارسم شي بسيط وفرجيه لشخص بتحبه إذا بتحب.','Draw something simple and show someone you love if you like.'],
  ['wish','أمنية صغيرة','A little wish','فكّر بأمنية، وإذا بتحب شاركها مع أهلك.','Think of a wish and share it with your family if you like.'],
  ['about','شيء عنّي','Something about me','اختَر شي واحد بتحب الناس يعرفوه عنك.','Pick one thing you would like others to know about you.']
 ],
 ch_feel:[
  ['feel','مرآة المشاعر','Feelings mirror','اختَر الوجه اللي بشبه شعورك هسّا.','Pick a face that looks like how you feel right now.'],
  ['album','لون اليوم','Color of the day','اختَر لونًا بشبه يومك.','Pick a color that feels like your day.'],
  ['jar','مرطبان النجوم','Star jar','اختَر نجمة وفكّر بلحظة بتحب تتذكرها.','Pick a star and think of a moment you want to remember.'],
  ['jour','شي عملته قبل','Something I made before','شوف شي عملته في رحلتك واختَر جزءًا بتحبه.','Look back through My Journey and pick something you liked making.'],
  ['health','كيف حاسس بجسمي؟','How does my body feel?','إذا في شيء مضايقك، ممكن تختار كيف تحكي عنه لشخص بتثق فيه.','If something is bothering you, you can choose how to tell someone you trust.'],
  ['feel-quiet','لحظة هدوء','A quiet moment','اختَر لحظة قصيرة تقضيها بهدوء.','Take a little time for a quiet moment.']
 ]
};
function dailyRotatingActivity(id){
 let choices=DAILY_ROUTES[id];
 if(!choices)return null;
 if(id==='ch_think'){
  choices=choices.filter(([route])=>route!=='mem'||ageNow()!=='11-12');
  if(D.dt.energy===2)choices=choices.filter(([route])=>route!=='story');
 }
 const [route,ar,en,bodyAr,bodyEn]=choices[D.dt.rotation%choices.length];
 return dailyTaskOption(ar,en,bodyAr,bodyEn,route);
}
function dailyChallengeDetails(id,context=dailyCareContext()){
 const saved=D.dt.versions[id];
 if(D.dt.d.includes(id)&&saved&&typeof saved==='object'&&saved.route!=='star-together')return saved;
 const option=dailyEnergyDetails(id,context)||dailyTaskVariant(id,context)||dailyRotatingActivity(id);
 if(option)return option;
 const challenge=CH[id],age=challenge.q[ageNow()]?ageNow():'9-10',level=D.dt.energy===2&&['guided','choose'].includes(context.movement)?Math.min(3,(D.dt.lv[id]||chLvl(id))+1):D.dt.lv[id]||chLvl(id);
 return {title:challenge.t,body:chPool(id,age,level)[D.dt.vr[id]||0],route:challenge.v};
}
function dailyNeedsRest(context=dailyCareContext()){
 return D.dt?.energy===0||['rest','quiet'].includes(context.movement);
}
function dailyFamilyTaskAvailable(task,done){
 if(done||!dailyNeedsRest())return true;
 const activity=dgPlanActivity(task);
 // A free-text task may ask for physical effort. Keep it for later when
 // its effort cannot be inferred from a known in-app activity.
 return activity?.id==='story';
}
function dailyVisibleTask(id,context=dailyCareContext()){
 // Assigned videos may include physical instructions. On a rest day the
 // child can stick to the built-in suggestions and finished tasks.
 return (id!=='ch_move'&&!acX(id))||!dailyNeedsRest(context);
}
function dailyReviewRows(){
 dtEnsure();
 const context=dailyCareContext(),i=ST.lang==='ar'?0:1;
 const rows=D.dt.ids.filter(id=>id!=='planner'&&dailyVisibleTask(id,context)).map(id=>{
  const details=CH_IDS.includes(id)?dailyChallengeDetails(id,context):null;
  return {id,title:details?details.title[i]:acInfo(id).t,done:D.dt.d.includes(id),
   version:details?details.body[1]:id,art:DG_ART[id]||'book'};
 });
 const today=plISO(plNow());
 for(const {k,full} of plDay(today).filter(item=>plMine(item.k)&&dailyFamilyTaskAvailable(item.k,item.full))){
  rows.push({id:'plan-'+k.id,title:dgPlanTitle(k),done:full,version:plRaw(k)+'|'+plSlots(k).join(','),image:dgPlanArtwork(k)});
 }
 return rows;
}
function dailyReviewSignature(rows){
 return JSON.stringify([dtKey(),D.dt.s,plISO(plNow()),ageNow(),rows.map(item=>[item.id,item.version])]);
}
function dailyReady(rows){return rows.length>0&&rows.every(item=>item.done)}
function dailyReviewed(rows=dailyReviewRows()){
 const approval=D.dailyApproval;
 return !!approval&&D.pts.some(patient=>patient.live&&patient.used&&patient.code===approval.code)&&
  dailyReady(rows)&&dailyReviewSignature(rows)===approval.signature;
}
function dtUnlocked(){
 return !!D.dailyApproval&&!D.dailyApproval.closed&&dailyReviewed();
}
function familySetJourney(open){
 const patient=linkedFamilyPatient();
 if(ST.view!=='care'||ST.ct!=='review'||!patient?.live||D.dailyApproval?.code!==patient.code||!dailyReviewed())return;
 D.dailyApproval.closed=!open;
 if(!open)spStop();
 R();
 document.getElementById('family-journey-toggle')?.focus({preventScroll:true});
}
function familyPlanSuggestions(){
 const options=sklPool().filter(activity=>activity.type==='creative'),day=plISO(plNow());
 const used=new Set(plDay(day).map(({k})=>dgPlanActivity(k)?.id));
 const fresh=options.filter(activity=>!used.has(activity.id));
 return fresh.length?fresh:options;
}
function familyPlanSuggestion(){
 const choices=familyPlanSuggestions();
 const dayNumber=Math.floor(plNow().getTime()/DT_MS);
 return choices[(dayNumber+(ST.familyIdeaIndex||0))%choices.length];
}
function familyPlanSuggestionView(){
 const activity=familyPlanSuggestion();
 if(!activity)return '';
 const x=studioWords,i=ST.lang==='ar'?0:1;
 return `<section class="family-sheet family-plan-idea" id="family-plan-idea" aria-labelledby="family-plan-idea-title">
  <div class="family-plan-idea-art">${dgTaskImage(dgActivityArtwork(activity))}</div>
  <div class="family-plan-idea-copy"><h3 id="family-plan-idea-title">${x('اقتراح اليوم','Today’s suggestion')}</h3>
   <div aria-live="polite"><h4>${esc(actTitle(activity))}</h4><p>${esc(activity.how[i])}</p></div>
   <div class="family-buttons"><button type="button" onclick="familyUsePlanIdea()">${x('استخدموا الاقتراح','Use this suggestion')}</button>
   ${familyPlanSuggestions().length>1?`<button type="button" data-family-next-idea onclick="familyNextPlanIdea()">${x('اقتراح آخر','Another suggestion')}</button>`:''}</div>
  </div>
 </section>`;
}
function familyNextPlanIdea(){
 const current=document.getElementById('family-plan-idea');
 if(!current)return;
 ST.familyIdeaIndex=(ST.familyIdeaIndex||0)+1;
 current.outerHTML=familyPlanSuggestionView();
 document.querySelector('[data-family-next-idea]')?.focus({preventScroll:true});
}
function familyUsePlanIdea(){
 const activity=familyPlanSuggestion(),title=document.getElementById('pqt');
 if(!activity||!title)return;
 title.value=actTitle(activity);
 title.dataset.activity=activity.id;
 title.focus();
}
function familyApproveStars(form){
 const patient=linkedFamilyPatient();
 if(ST.view!=='care'||ST.ct!=='review'||!patient?.live)return;
 const rows=dailyReviewRows(),checked=new Set(new FormData(form).getAll('verified'));
 if(!dailyReady(rows)||rows.some(item=>!checked.has(item.id)))return;
 D.dailyApproval={code:patient.code,signature:dailyReviewSignature(rows)};
 R();
 document.getElementById('family-star-open')?.focus({preventScroll:true});
}
function familyDailyReview(){
 const x=studioWords,patient=linkedFamilyPatient();
 if(!patient?.live)return `<section class="family-sheet"><p>${x('ستظهر هنا مهام هذا الطفل عندما يبدأ يومه في مساحة أُنس المرتبطة.','This child’s tasks will appear when they start using their linked Uns space.')}</p></section>`;
 const rows=dailyReviewRows(),completed=rows.filter(item=>item.done),remaining=rows.filter(item=>!item.done);
 const done=completed.length,ready=dailyReady(rows),reviewed=dailyReviewed(rows),open=reviewed&&!D.dailyApproval.closed;
 const renderItems=(items,allowChecks)=>`<ul class="family-list family-review-list">${items.map(item=>`<li class="family-item">
  <div>${item.image?dgTaskImage(item.image):dgArt(item.art)}<strong>${item.title}</strong></div>
  ${allowChecks?`<label><input type="checkbox" name="verified" value="${item.id}" required>${x('تحقّقتُ من الإنجاز','I verified this')}</label>`:''}</li>`).join('')}</ul>`;
 return `<div class="family-review-progress">
  <p>${x(`أنجز طفلي <b>${dgNum(done)}</b> من أصل <b>${dgNum(rows.length)}</b>. تبقّى <b>${dgNum(remaining.length)}</b>.`,
   `My child finished <b>${dgNum(done)}</b> of <b>${dgNum(rows.length)}</b>. <b>${dgNum(remaining.length)}</b> left.`)}</p>
  <progress max="${rows.length}" value="${done}" aria-label="${x('المهام التي أنجزها الطفل','Tasks the child marked done')}"></progress>
 </div>
 <form class="family-review-form" onsubmit="familyApproveStars(this);return false">
  <div class="family-section-grid">
   <section class="family-sheet"><h3>${x('أنجز طفلي','My child finished')}</h3>
    ${done?renderItems(completed,ready&&!reviewed):`<p class="family-empty">${x('ما زالت كل المهام بانتظار الإنجاز.','All tasks are still to do.')}</p>`}
   </section>
   <section class="family-sheet"><h3>${x('تبقّى على طفلي','Still to do')}</h3>
    ${remaining.length?renderItems(remaining,false):`<p class="family-empty">${x('لا توجد مهام متبقّية.','No tasks left.')}</p>`}
   </section>
  </div>
  <section class="family-sheet family-unlock">
   <div class="family-star-review"><img src="star-art/sprite-rocket.webp" width="65" height="65" alt="">
    <div><h3>${x('رحلة النجوم','Star Journey')}</h3>
    ${open?`<p id="family-star-open" role="status" tabindex="-1">${x('اللعبة مفتوحة لهذا اليوم.','Game unlocked for today.')}</p>`:
    reviewed?`<p id="family-star-open" role="status" tabindex="-1">${x('الرحلة مغلقة بقرارك.','You have closed the journey.')}</p>`:
    ready?`<p>${x('أكّدي المهام اللي أنجزها طفلك، وبعدها افتحي له اللعبة.','Verify your child’s completed tasks, then unlock the game.')}</p>`:
    `<p>${x('بتقدري تفتحي اللعبة بعد ما تكتمل المهام وتراجعيها.','You can unlock the game once the tasks are done and you’ve verified them.')}</p>`}</div>
   </div>
   ${reviewed?`<button id="family-journey-toggle" type="button" class="${open?'':'family-primary'}" onclick="familySetJourney(${!open})">${open?x('إغلاق رحلة أُنس','Close the Uns Journey'):x('فتح رحلة أُنس من جديد','Reopen the Uns Journey')}</button>`:
    ready?`<button type="submit" class="family-primary">${x('افتحي اللعبة لطفلي','Unlock the game for my child')}</button>`:''}
  </section>
 </form>`;
}
