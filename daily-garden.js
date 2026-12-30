const DG_ART={ch_feel:'mirror',ch_think:'puzzle',ch_move:'move',ch_talk:'talk',planner:'planner',family:'book'};
const DG_LINES={
 back:'M14 5l-7 7 7 7M7 12h13',
 clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
 check:'m5 12 4 4 10-9',
 undo:'m8 5-5 5 5 5m-5-5h12a5 5 0 0 1 0 10h-4',
 lock:'M8 11V7a4 4 0 1 1 8 0v4M6 11h12a2 2 0 0 1 2 2v7H4v-7a2 2 0 0 1 2-2Zm6 4v2'
};
function dgText(ar,en){return ST.lang==='ar'?ar:en}
function dgIcon(key){
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DG_LINES[key]}"/></svg>`;
}
function dgNum(value){return new Intl.NumberFormat(ST.lang==='ar'?'ar-u-nu-arab':'en').format(value)}
function dgArt(key){
 return `<img src="daily-art/${key}.webp" width="128" height="128" alt="" decoding="async">`;
}
const DG_ACTIVITY_ART={
 memory:'happy-art/memory.webp',match:'happy-art/bubbles.webp',puzzle:'daily-art/puzzle.webp',
 coloring:'happy-art/colour.webp',drawing:'happy-art/easel.webp',story:'daily-art/book.webp',
 feelings:'daily-art/mirror.webp',health:'home-garden-art/health.webp',wishes:'home-garden-art/wish.webp',
 people:'daily-art/talk.webp',pets:'home-garden-art/pets.webp',journey:'home-garden-art/jour.webp'
};
function dgActivityArtwork(activity){
 return DG_ACTIVITY_ART[activity?.id]||'daily-art/planner.webp';
}
function dgPlanArtwork(task,activity=dgPlanActivity(task)){
 if(activity)return dgActivityArtwork(activity);
 const title=dgPlanTitleKey(plRaw(task));
 if(/تلوين|coloring|colouring/.test(title))return DG_ACTIVITY_ART.coloring;
 if(/رسم|drawing/.test(title))return DG_ACTIVITY_ART.drawing;
 if(/بازل|puzzle/.test(title))return DG_ACTIVITY_ART.puzzle;
 if(/قصة|قراءة|story|reading/.test(title))return DG_ACTIVITY_ART.story;
 if(/مشي|walking|stretch/.test(title))return 'daily-art/move.webp';
 return dgActivityArtwork();
}
function dgTaskImage(src){
 const framed=/^(hospital-art\/|nurse-art\/desk\.webp$)/.test(src);
 return `<img class="task-illustration${framed?' task-illustration-photo':''}" src="${src}" width="180" height="180" alt="" decoding="async">`;
}
function dgRefreshFocus(key){
 document.querySelector(`[data-daily-focus="${CSS.escape(key)}"]`)?.focus({preventScroll:true});
}
function dgMark(id,on){
 dtMark(id,on);
 dgRefreshFocus(id);
}
function dgActions(id,finished,canOpen){
 return `<div class="dg-actions">
 ${canOpen?`<button class="dg-open" type="button" onclick="dtLaunch('${id}')">${dgText('ابدأ','Start')}</button>`:''}
 <button class="${finished?'dg-undo':'dg-mark'}" type="button" data-daily-focus="${id}" onclick="dgMark('${id}',${finished?0:1})">${dgIcon(finished?'undo':'check')}${finished?t('dt_undo'):dgText('تمّ','Done')}</button>
 </div>`;
}
function dgCard(id,{title,body,meta='',finished=false,actions='',featured=false}){
 const movie=id.startsWith('lib:')&&hospitalMovie(id.slice(4));
 const art=DG_ART[id]||DG_ART.family;
 return `<article class="dg-card" data-daily-card="${id}" data-daily-art="${art}" data-done="${finished}">
 <div class="dg-cover">${movie?dgTaskImage(hospitalPoster(movie)):dgArt(art)}${finished?`<span class="dg-status">${dgIcon('check')}${dgText('مكتمل','Done')}</span>`:''}</div>
 <div class="dg-card-content">${featured?`<p class="dg-feature-label">${dgText('بطاقة اليوم','Today’s card')}</p>`:''}<h3>${title}</h3>${body}${meta}${actions}</div></article>`;
}
function dgChallenge(id,finished,featured=false){
 const i=ST.lang==='ar'?0:1,details=dailyChallengeDetails(id);
 return dgCard(id,{title:details.title[i],body:`<p>${details.body[i]}</p>`,finished,featured,actions:dgActions(id,finished,!!details.route)});
}
function dgPlanTitleKey(value){
 return value.normalize('NFKD').replace(/[ً-ٰٟ]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
}
function dgPlanActivity(task){
 const id=task.activity||task.sk;
 if(id)return ACT.find(item=>item.id===id);
 const title=dgPlanTitleKey(plRaw(task));
 return title?ACT.find(item=>item.t.some(label=>dgPlanTitleKey(label)===title)):undefined;
}
function dgPlanIsLesson(task){return dgPlanActivity(task)?.type==='learn'}
function dgPlanTitle(task,activity=dgPlanActivity(task)){
 const title=dgPlanTitleKey(plRaw(task));
 return activity?.t.some(label=>dgPlanTitleKey(label)===title)?esc(actTitle(activity)):plTitle(task);
}
function dgFamilyEntry(id=ST.dgTaskId){
 if(!Number.isInteger(id))return;
 return plDay(plISO(plNow())).find(({k,full})=>k.id===id&&plMine(k)&&dailyFamilyTaskAvailable(k,full));
}
function dgFamilyResume(){
 go(dgFamilyEntry()?'familytask':'daily');
 document.getElementById('dg-family-task-title')?.focus({preventScroll:true});
}
function dgFamilyOpen(id){
 if(!dgFamilyEntry(id))return;
 ST.tk=null;
 ST.dgTaskId=id;
 dgFamilyResume();
}
function dgFamilyBack(){
 const key='family-open-'+ST.dgTaskId;
 ST.dgTaskId=null;
 go('daily');
 document.querySelector(`[data-daily-focus="${key}"]`)?.focus();
}
function dgFamilyLaunch(){
 const entry=dgFamilyEntry(),activity=entry&&dgPlanActivity(entry.k);
 if(activity){
  ST.tk=null;
  launch(activity.id);
 }
}
function dgFamilyMark(id,slot,on){
 const entry=dgFamilyEntry(id);
 if(ST.view!=='familytask'||entry?.k.id!==ST.dgTaskId)return;
 plMark(id,entry.iso,slot,on);
 dgRefreshFocus('family-done-'+slot);
}
function dgFamilyTaskView(){
 const entry=dgFamilyEntry();
 if(!entry)return dailyGardenView();
 const {k,sl,full}=entry,activity=dgPlanActivity(k),i=ST.lang==='ar'?0:1;
 const taskBody=activity?`<p>${activity.how[i]}</p><button type="button" class="dg-open" onclick="dgFamilyLaunch()">${dgText('ابدأ النشاط','Start the activity')}</button>`:
  `<p>${dgText('افعل ما طلبه منك أهلك، ويمكنك طلب مساعدتهم إذا احتجت.','Do the task your family asked for. You can ask them to help.')}</p>`;
 return `<section class="daily-garden dg-family-task" aria-labelledby="dg-family-task-title">
 <div class="dg-top">${siteBack('dgFamilyBack()',t('dt_t'))}</div>
 <article class="dg-family-page">
  <div class="dg-family-page-art">${dgTaskImage(dgPlanArtwork(k,activity))}</div>
  <div class="dg-family-page-copy"><h1 id="dg-family-task-title" tabindex="-1">${dgPlanTitle(k,activity)}</h1>
   ${taskBody}
   <div class="dg-family-finish">${full?`<p role="status">${dgIcon('check')} ${dgText('أُنجزت المهمة','Task complete')}</p>`:''}
   ${sl.map(({ok,s})=>`<button type="button" class="${ok?'dg-undo':'dg-complete'}" aria-pressed="${ok}" data-daily-focus="family-done-${s}" onclick="dgFamilyMark(${k.id},'${s}',${ok?0:1})">
   ${dgIcon(ok?'undo':'check')}${ok?dgText('تراجع عن الإنجاز','Undo completion'):dgText('أنجزت المهمة','I finished the task')}${s==='*'?'':` <bdi>${s}</bdi>`}</button>`).join('')}</div>
  </div>
 </article></section>`;
}
function dgFamilyPlan(finished){
 const planned=plDay(plISO(plNow())).filter(({k})=>plMine(k));
 const entries=planned.filter(({k,full})=>dailyFamilyTaskAvailable(k,full));
 const paused=planned.length>entries.length;
 const status={d:entries.filter(({full})=>full).length,n:entries.length};
 const pauseNote=paused?dgText('في مهام من أهلك خلّيناها لوقت ثاني عشان ترتاح.','Some tasks from your family can wait while you rest.'):'';

 const title=PLA.t[ST.lang==='ar'?0:1];
 if(!planned.length)return '';
 if(!entries.length)return dgCard('planner',{title,body:`<p>${pauseNote||dgText('لا توجد مهام من أهلك اليوم. استمتع بيومك.','There are no family tasks today. Enjoy your day.')}</p>`});
 const tasks=entries.map(({k,full})=>{
  const activity=dgPlanActivity(k);
  return `<li class="dg-family-item">
   <span class="dg-family-item-art">${dgTaskImage(dgPlanArtwork(k,activity))}</span>
   <div class="dg-family-item-copy"><div><b>${dgPlanTitle(k,activity)}</b>
    <span class="dg-family-state" data-done="${full}">${full?dgText('مكتملة','Done'):dgText('بانتظارك','To do')}</span></div>
    <button class="dg-open" type="button" data-daily-focus="family-open-${k.id}" onclick="dgFamilyOpen(${k.id})">${dgText('افتح المهمة','Open task')}</button>
   </div>
  </li>`;
 }).join('');
 return `<section class="dg-card dg-family-card" data-daily-card="planner" data-done="${finished}" aria-labelledby="dg-family-title">
  <div class="dg-family-card-heading"><h3 id="dg-family-title">${title}</h3>
   <span class="dg-family-total">${dgNum(status.d)} ${t('dt_of')} ${dgNum(status.n)}</span></div>
  ${paused?`<p>${pauseNote}</p>`:''}
  <ul class="dg-family-list">${tasks}</ul>
 </section>`;
}
function dgDailyActivity(id,finished){
 if(id.startsWith('lib:'))return dgCard(id,{title:acInfo(id).t,body:'<p>'+dgText('فيديو من أهلي','A video from my family')+'</p>',finished,
  actions:`<div class="dg-actions"><button type="button" class="dg-open" onclick="dtLaunch('${id}')">${finished?dgText('شاهد مجددًا','Watch again'):dgText('شغّل الفيديو','Play video')}</button></div>`});
 if(acX(id))return dgCard(id,{title:acInfo(id).t,body:`<p class="dg-note">${dgText('فيديو من أهلي','Video from my family')}</p>`,finished,actions:dgActions(id,finished,true).replace(t('dt_go'),dgText('شغّل الفيديو','Play video'))});
 const activity=dtAct(id);
 return dgCard(id,{title:actTitle(activity),body:'',finished,actions:dgActions(activity.id,finished,true)});
}
function dgEnergyLabel(value){
 return [
  dgText('بدي أرتاح','I need a rest'),
  dgText('بدي شي خفيف','Something light'),
  dgText('جاهز ألعب','Ready to play')
 ][value];
}
function dgEnergyPreview(input){
 const value=Number(input.value);
 input.setAttribute('aria-valuetext',dgEnergyLabel(value));
 document.getElementById('dg-energy-value').textContent=dgEnergyLabel(value);
}
function dgSetEnergy(value){
 dtEnsure();
 for(const id of D.dt.d){
  if(CH_IDS.includes(id)&&typeof D.dt.versions[id]!=='object'){
   D.dt.versions[id]=dailyChallengeDetails(id);
  }
 }
 D.dt.energy=value;
 dtSave();
 R();
 document.getElementById('dg-energy')?.focus({preventScroll:true});
}
function dgEnergyPicker(){
 dtEnsure();
 const value=D.dt.energy??1;
 const caption=D.dt.energy===null?dgText('حرّك النجمة','Slide the star'):dgEnergyLabel(value);
 return `<section class="dg-energy">
  <div class="dg-energy-title"><label for="dg-energy">${dgText('طاقتي اليوم','My energy today')}</label>
  <output id="dg-energy-value" for="dg-energy">${caption}</output></div>
  <input id="dg-energy" type="range" min="0" max="2" step="1" value="${value}" aria-valuetext="${caption}"
   oninput="dgEnergyPreview(this)" onchange="dgSetEnergy(Number(this.value))">
  <div class="dg-energy-choices">${[0,1,2].map(level=>`<button type="button" aria-pressed="${D.dt.energy===level}"
   onclick="dgSetEnergy(${level})">${dgEnergyLabel(level)}</button>`).join('')}</div>
 </section>`;
}
function dailyGardenView(){
 if(linkedTaskSession())dailySync();
 dtEnsure();
 plSyncDay();
 const {ids,d:finished}=D.dt;
 const review=dailyReviewRows(),done=review.filter(item=>item.done).length;
 const percent=Math.round(done*100/review.length);
 const complete=dtUnlocked();
 const sticker=progLoad().tasks%25;
 const context=dailyCareContext();
 const featured=dgChallenge('ch_feel',finished.includes('ch_feel'),true);
 const rows=ids.filter(id=>id!=='ch_feel'&&dailyVisibleTask(id,context)).map(id=>id==='planner'?dgFamilyPlan(finished.includes(id)):
  CH_IDS.includes(id)?dgChallenge(id,finished.includes(id)):dgDailyActivity(id,finished.includes(id)));
 return `<section class="daily-garden" id="dt" aria-labelledby="dtT">
 <div class="dg-top">${siteBack("go('home')")}
 <button type="button" class="dg-nav" data-daily-focus="timer" aria-pressed="${!!dtShow}" onclick="dtTog();dgRefreshFocus('timer')">${dgIcon('clock')}${dgText('وقت التجديد','Renewal timer')}</button></div>
 <div class="dg-hero">
 <div class="dg-hero-copy"><h1 id="dtT">${t('dt_t')}</h1>
 ${linkedTaskSession()?`<small id="daily-sync" role="status">${dailySyncLabel()}</small>`:''}
 <p>${dailyNeedsRest(context)?dgText('اختَر شي بسيط يناسبك وإنت بمكانك.','Pick something simple to do from where you are.'):dgText('اختَر نشاطًا يناسبك وخذ وقتك.','Pick an activity that suits you, and take your time.')}</p>
 ${dtShow?`<p class="dg-time" role="timer">${t('dt_left')} <bdi dir="ltr" id="dtc">${dtFmt(dtNextDay()-dailyTaskNow())}</bdi></p>`:''}</div>
 <div class="dg-hero-art"><img src="daily-art/garden.webp" width="1200" height="800" alt=""></div>
 </div>
 <section class="dg-progress" aria-label="${t('dt_p')}">
 <div class="dg-trail-progress"><div class="dg-stat-heading"><h2>${dgText('خطوات اليوم','Today’s steps')}</h2><b>${dgNum(done)} ${t('dt_of')} ${dgNum(review.length)}</b></div>
 <div class="dg-steps" aria-label="${t('dt_p')}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
 ${review.map((_,index)=>`<span class="${index<done?'dg-step-done':''}" aria-hidden="true">${index<done?dgIcon('check'):''}</span>`).join('')}</div></div>
 <div class="dg-sticker-progress"><div class="dg-stat-heading"><h2>${t('pg_t1')}</h2><b>${dgNum(sticker)} ${t('dt_of')} ${dgNum(25)}</b></div>
 <progress value="${sticker}" max="25" aria-label="${t('pg_t1')}"></progress></div>
 </section>
 ${dgEnergyPicker()}
 <section class="dg-board" aria-labelledby="dg-board-title">
 <h2 id="dg-board-title">${dgText('أنشطة اليوم','Today’s activities')}</h2>
 <div class="dg-cards">${featured}${rows.join('')}</div>
 </section>
 <section class="dg-reward" aria-labelledby="dg-reward-title">
 <img src="star-art/sprite-rocket.webp" width="100" height="100" alt="">
 <div><h2 id="dg-reward-title">${dgText('رحلة النجوم','Star journey')}</h2>
 <p>${complete?t('dt_unl'):dgText('بعد إكمال المهام، يراجعها وليّ أمرك ويفتح الرحلة لك.','Once you finish the tasks, your parent checks them and unlocks the journey.')}</p></div>
 ${complete?`<button type="button" class="dg-complete" onclick="go('star')">${t('dt_play')}</button>`:
 `<span class="dg-locked">${dgIcon('lock')}${dgText('مغلقة','Locked')}</span>`}</section>
 ${percent===100?`<p class="dg-finished" role="status">${dgText('أحسنت! أكملت تحدّيات اليوم.','Well done! You finished today’s challenges.')}</p>`:''}
 </section>`;
}
