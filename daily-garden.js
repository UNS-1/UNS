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
function dgRefreshFocus(key){
 document.querySelector(`[data-daily-focus="${CSS.escape(key)}"]`)?.focus({preventScroll:true});
}
function dgMark(id,on){
 dtMark(id,on);
 dgRefreshFocus(id);
}
function dgActions(id,finished,canOpen){
 return `<div class="dg-actions">
 ${canOpen?`<button class="dg-open" type="button" onclick="dtLaunch('${id}')">${t('dt_go')}</button>`:''}
 <button class="${finished?'dg-undo':'dg-complete'}" type="button" data-daily-focus="${id}" onclick="dgMark('${id}',${finished?0:1})">${dgIcon(finished?'undo':'check')}${t(finished?'dt_undo':'dt_ok')}</button>
 </div>`;
}
function dgCard(id,{title,body,meta='',finished=false,actions=''}){
 const art=DG_ART[id]||DG_ART.family;
 return `<article class="dg-card" data-daily-card="${id}" data-daily-art="${art}" data-done="${finished}">
 <div class="dg-cover">${dgArt(art)}${finished?`<span class="dg-status">${dgIcon('check')}${dgText('مكتمل','Done')}</span>`:''}</div>
 <div class="dg-card-content"><h3>${title}</h3>${body}${meta}${actions}</div></article>`;
}
function dgChallenge(id,finished){
 const challenge=CH[id],i=ST.lang==='ar'?0:1;
 const level=D.dt.lv[id]||chLvl(id);
 const age=challenge.q[ageNow()]?ageNow():'9-10';
 const [ar,en]=chPool(id,age,level)[D.dt.vr[id]||0];
 const meta=`<div class="dg-level"><span>${dgText('المستوى','Level')} ${dgNum(level)} ${t('dt_of')} ${dgNum(3)}</span><span>${dgText('مرات الإنجاز','Times completed')} ${dgNum(chLoad()[id])}</span></div>`;
 const note=id==='ch_move'?`<p class="dg-note">${CHM[i]}</p>`:'';
 return dgCard(id,{title:challenge.t[i],body:`<p>${dgText(ar,en)}</p>${note}`,meta,finished,actions:dgActions(id,finished,!!challenge.v)});
}
function dgFamilyPlan(finished){
 const day=plISO(plNow());
 const entries=plDay(day).filter(item=>plMine(item.k));
 const status=plDayStat(day);
 const tasks=entries.map(({k,sl})=>`<div class="dg-family-item"><b>${plTitle(k)}</b>
 <div class="dg-slots" role="group" aria-label="${esc(plRaw(k))}">${sl.map(({ok,s})=>`<button type="button" aria-pressed="${ok}" data-daily-focus="planner-${k.id}-${s}" onclick="plMark(${k.id},'${day}','${s}',${ok?0:1});dgRefreshFocus('planner-${k.id}-${s}')">
 ${ok?dgIcon('check'):''}${s==='*'?t('pl_done'):`<bdi dir="ltr">${s}</bdi>`}</button>`).join('')}</div></div>`).join('');
 const body=entries.length?`<p>${t('pl_fam1')}</p><p class="dg-family-total">${dgNum(status.d)} ${t('dt_of')} ${dgNum(status.n)}</p>${tasks}`:`<p>${dgText('لا توجد مهام من أهلك اليوم. استمتع بيومك.','There are no family tasks today. Enjoy your day.')}</p>`;
 return dgCard('planner',{title:PLA.t[ST.lang==='ar'?0:1],body,finished:finished&&entries.length>0});
}
function dgDailyActivity(id,finished){
 if(acX(id))return dgCard(id,{title:acInfo(id).t,body:`<p class="dg-note">${dgText('من أهلي','From my family')}</p>`,finished,actions:dgActions(id,finished,true)});
 const activity=dtAct(id);
 return dgCard(id,{title:actTitle(activity),body:'',finished,actions:dgActions(activity.id,finished,true)});
}
function dailyGardenView(){
 dtEnsure();
 plSyncDay();
 const {ids,d:finished}=D.dt;
 const percent=dtPct();
 const complete=dtUnlocked();
 const sticker=progLoad().tasks%25;
 const rows=ids.map(id=>id==='planner'?dgFamilyPlan(finished.includes(id)):
  CH_IDS.includes(id)?dgChallenge(id,finished.includes(id)):dgDailyActivity(id,finished.includes(id)));
 return `<section class="daily-garden" id="dt" aria-labelledby="dtT">
 <div class="dg-top"><button type="button" class="dg-nav" onclick="go('home')">${dgIcon('back')}${t('back')}</button>
 <button type="button" class="dg-nav" data-daily-focus="timer" aria-pressed="${!!dtShow}" onclick="dtTog();dgRefreshFocus('timer')">${dgIcon('clock')}${dgText('وقت التجديد','Renewal timer')}</button></div>
 <div class="dg-hero">
 <div class="dg-hero-copy"><h1 id="dtT">${t('dt_t')}</h1>
 <p>${t('dt_n')}</p>
 ${dtShow?`<p class="dg-time" role="timer">${t('dt_left')} <bdi dir="ltr" id="dtc">${dtFmt(D.dt.s+DT_MS-Date.now())}</bdi></p>`:''}</div>
 <div class="dg-hero-art"><img src="daily-art/garden.webp" width="1200" height="800" alt=""></div>
 </div>
 <section class="dg-progress" aria-label="${t('dt_p')}">
 <div class="dg-trail-progress"><div class="dg-stat-heading"><h2>${dgText('خطوات اليوم','Today’s steps')}</h2><b>${dgNum(finished.length)} ${t('dt_of')} ${dgNum(ids.length)}</b></div>
 <div class="dg-steps" aria-label="${t('dt_p')}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
 ${ids.map((_,index)=>`<span class="${index<finished.length?'dg-step-done':''}" aria-hidden="true">${index<finished.length?dgIcon('check'):''}</span>`).join('')}</div></div>
 <div class="dg-sticker-progress"><div class="dg-stat-heading"><h2>${t('pg_t1')}</h2><b>${dgNum(sticker)} ${t('dt_of')} ${dgNum(25)}</b></div>
 <progress value="${sticker}" max="25" aria-label="${t('pg_t1')}"></progress></div>
 </section>
 <section class="dg-board" aria-labelledby="dg-board-title">
 <h2 id="dg-board-title">${dgText('اختر تحدّيك','Choose a challenge')}</h2><div class="dg-cards">${rows.join('')}</div>
 </section>
 <section class="dg-reward" aria-labelledby="dg-reward-title">
 <img src="star-art/sprite-rocket.webp" width="100" height="100" alt="">
 <div><h2 id="dg-reward-title">${dgText('رحلة النجوم','Star journey')}</h2>
 <p>${complete?t('dt_unl'):t('dt_lockn')}</p></div>
 ${complete?`<button type="button" class="dg-complete" onclick="go('star')">${t('dt_play')}</button>`:
 `<span class="dg-locked">${dgIcon('lock')}${dgText('مغلقة','Locked')}</span>`}</section>
 ${percent===100?`<p class="dg-finished" role="status">${dgText('أحسنت! أكملت تحدّيات اليوم.','Well done! You finished today’s challenges.')}</p>`:''}
 </section>`;
}
