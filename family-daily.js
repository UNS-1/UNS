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
function dailyCareContext(now=Date.now()){
 const reports=dailyRecentItems(D.reports,now);
 const health=reports.filter(report=>report.k==='sym').at(-1);
 const worried=reports.filter(report=>report.k==='feel').at(-1);
 const pain=typeof health?.pain==='number'?health.pain:0;
 const confirmedZero=health?.pain===0;
 const uncertain=!!health&&(health.pain==='na'||health.pain==null);
 const needsQuiet=(health?.s||[]).some(key=>['breath','dizzy','tired'].includes(key));
 const movement=pain>=7||needsQuiet?'rest':pain>=4||uncertain?'quiet':pain>0?'easy':confirmedZero?'guided':'choose';
 return {movement,worried,wish:dailyRecentItems(D.wishes,now).at(-1)};
}
function dailyTaskOption(titleAr,titleEn,bodyAr,bodyEn,route=null){
 return {title:[titleAr,titleEn],body:[bodyAr,bodyEn],route};
}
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
  if(feelings.some(key=>['scared','sad','worried','tired','pain','lonely','angry'].includes(key))){
   return dailyTaskOption('شيء يريحني','Something that comforts me','اختر شيئًا يريحك الآن، مثل قصة أو هدوء أو وجود شخص تحبه.','Pick something comforting now, such as a story, some quiet, or time with someone you love.','feel');
  }
  if(feelings.some(key=>['happy','excited'].includes(key))){
   return dailyTaskOption('لحظة حلوة من يومي','A good moment from my day','اختر لحظة جميلة من يومك وتذكّرها بطريقتك.','Pick a good moment from today and remember it in your own way.','feel');
  }
 }
 if(id==='ch_talk'&&context.wish){
  const [ar,en,bodyAr,bodyEn,route]=DAILYWISH[context.wish.m]||DAILYWISH.custom;
  return dailyTaskOption(ar,en,bodyAr,bodyEn,route);
 }
 return null;
}
function dailyChallengeDetails(id,context){
 const option=dailyTaskVariant(id,context);
 if(option)return option;
 const challenge=CH[id],age=challenge.q[ageNow()]?ageNow():'9-10',level=D.dt.lv[id]||chLvl(id);
 return {title:challenge.t,body:chPool(id,age,level)[D.dt.vr[id]||0],route:challenge.v};
}
function dailyReviewRows(){
 dtEnsure();
 const context=dailyCareContext(),i=ST.lang==='ar'?0:1;
 const rows=D.dt.ids.filter(id=>id!=='planner').map(id=>{
  const details=CH_IDS.includes(id)?dailyChallengeDetails(id,context):null;
  return {id,title:details?details.title[i]:acInfo(id).t,done:D.dt.d.includes(id),
   version:details?details.body[1]:id,art:DG_ART[id]||'book'};
 });
 const today=plISO(plNow());
 for(const {k,full} of plDay(today).filter(item=>plMine(item.k))){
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
