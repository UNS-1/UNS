const GARDEN_PATHS={
 '7-8':['feel','health','about','daily','happy','pets','wish','people','jour'],
 '9-10':['feel','health','about','daily','happy','wish','pets','people','jour'],
 '11-12':['feel','health','about','daily','happy','wish','people','pets','jour']
};
const GARDEN_ROOMS={
 jar:[null,'اختر نجمة وافتح رسالتها','Pick a star for a little note'],
 about:[null,'ما أحبّه، ما يريحني ويومياتي','My likes, what helps me and my diary'],
 feel:['n_f','عبّر عن شعورك','Explore how you feel'],
 health:['n_h','أخبرنا كيف حال جسمك','Tell us how your body feels'],
 daily:['dt_t','جرّب نشاطًا صغيرًا اليوم','Try a small activity today'],
 happy:['n_s','ارسم، لوّن أو العب','Draw, colour or play'],
 wish:['n_w','أرسل شيئًا تتمناه','Send something you wish for'],
 pets:['n_pt','اعتنِ بحيوانك الأليف','Care for your pet'],
 people:['n_p','اجمع أحبّاءك في بيت الشجرة','Gather loved ones at your treehouse'],
 jour:['n_j','شاهد ما أنجزته','See what you’ve done']
};

function homeGardenRoom(key){
 const [title,ar,en]=GARDEN_ROOMS[key];
 const image=({daily:'home-garden-art/daily-v2.webp',about:'kid-settings-art/profile.webp',jar:'star-jar.svg'})[key]||'home-garden-art/'+key+'.webp';
 const progress=key==='daily'?(plSyncDay(),dtPct()):0;
 return `<button type="button" class="garden-room garden-room-${key}" onclick="go('${key}')">
  <img src="${image}" width="260" height="208" alt="">
  <span class="garden-room-copy">
   <strong>${key==='jar'?studioWords('مرطبان النجوم','Star jar'):key==='about'?myBook.intro():t(title)}</strong><small>${studioWords(ar,en)}</small>
   ${progress?`<span class="garden-progress" role="progressbar" aria-label="${t('dt_t')}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></span>`:''}
  </span>
  <span class="garden-arrow" aria-hidden="true"></span>
 </button>`;
}

function homeGardenView(){
 const welcome=ST.nick?studioWords('أهلًا يا ','Hello, ')+esc(ST.nick):studioWords('أهلًا بك!','Welcome!');
 const greeting=compTalk()!=='off'&&ST.cs.line?(ST.nick?ST.cs.line:studioWords(
  `أنا ${compCName()}. إذا احتجت إلى مساعدة، أخبر ممرّضك أو شخصًا كبيرًا تثق به.`,
  `I’m ${compCName()}. If you need help, tell your nurse or a grown-up you trust.`
 )):'';
 return `<div class="home-garden">
  <section class="garden-welcome" aria-labelledby="garden-title">
   <div class="garden-intro">
    <div class="garden-toolbar">
     ${siteBack("go('landing')")}
     ${ST.ab?'':`<button type="button" class="garden-action garden-quiet" onclick="go('settings')">${studioWords('اختر فئتك العمرية','Choose your age group')}</button>`}
    </div>
    <h1 id="garden-title" tabindex="-1">${welcome}</h1>
    ${greeting?`<p class="garden-greeting">${esc(greeting)}</p>`:''}
   </div>
   <div class="garden-world">
    ${homeHopButton(compOf(),{fullScene:true})}
    <strong class="garden-companion-name">${esc(compCName())}</strong>
    <button type="button" class="garden-edit" onclick="go('companion')"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/></svg>${t('cp_meet')}</button>
   </div>
   <div class="garden-options">
    ${guideCard('child')}
    ${quickNeedsButton()}
   </div>
  </section>
  <section class="garden-paths" aria-labelledby="garden-paths-title">
   <h2 id="garden-paths-title">${studioWords('ماذا تحب أن تفعل اليوم؟','What would you like to do today?')}</h2>
   <div class="garden-path-grid">${GARDEN_PATHS[ageNow()].map(homeGardenRoom).join('')}</div>
  </section>

 </div>`;
}

const quickNeeds=[
 ['health-art/help.webp','بدي مساعدة الآن','I need help now',true],
 ['feel-art/pain.webp','أنا بتوجّع','I’m in pain',true],
 ['health-art/breath.webp','نفسي صعب','I’m having trouble breathing',true],
 ['feel-art/support-fam.webp','خليك جنبي','Please stay with me'],
 ['feel-art/support-talk.webp','اشرحولي قبل ما نبدأ','Please explain before we start'],
 ['feel-art/support-quiet.webp','بدي استراحة شوي','I need a break'],
 ['feel-art/support-nurse.webp','نادوا الممرّض','Please call my nurse'],
 ['feel-art/calm.webp','بدي شوي هدوء','I need some quiet']
];

function quickNeedsButton(){
 return `<button class="quick-needs-entry" type="button" aria-haspopup="dialog" onclick="openQuickNeeds(this)">
 <img src="health-art/help.webp" width="36" height="36" alt="">
 <span>${studioWords('بطاقات المساعدة','Help cards')}</span></button>`;
}

function openQuickNeeds(trigger){
 if(document.getElementById('quick-needs'))return;
 const dialog=document.createElement('dialog');
 dialog.id='quick-needs';
 dialog.className='quick-needs';
 dialog.dir=ST.lang==='ar'?'rtl':'ltr';
 dialog.setAttribute('aria-labelledby','quick-needs-title');
 const say=studioWords;
 function render(choice){
  const selected=Number.isInteger(choice);
  const card=selected?quickNeeds[choice]:null;
  const breathing=card?.[0]==='health-art/breath.webp';
  dialog.innerHTML=`
   <header class="quick-needs-header">
    <h2 id="quick-needs-title">${say('بطاقات المساعدة','Help cards')}</h2>
    <button type="button" data-close>${say('إغلاق','Close')}</button>
   </header>
   ${selected?`<div class="quick-needs-display" data-urgent="${Boolean(card[3])}">
     <p>${say('ممكن تورّي البطاقة للي جنبك','Show this card to someone near you')}</p>
     <img src="${card[0]}" width="144" height="144" alt="">
     <h3 tabindex="-1">${say(card[1],card[2])}</h3>
     ${card[3]?`<p>${say('نادِ شخصًا كبيرًا قريبًا أو استخدم زر النداء إذا كان متاحًا.','Call a nearby grown-up or use the call button if one is available.')}</p>`:''}
     ${breathing?'<div data-urgent-delivery="help-card" aria-live="polite"></div>':''}
    </div>
    <button type="button" data-back>${say('كل البطاقات','All cards')}</button>`:
    `<p>${say('اختَر البطاقة اللي بتعبّر عن اللي بتحتاجه.','Pick a card and show it to someone near you.')}</p>
    <div class="quick-needs-grid">${quickNeeds.map(([art,ar,en,urgent],i)=>`
    <button type="button" data-need="${i}" data-urgent="${Boolean(urgent)}"><img src="${art}" width="64" height="64" alt=""><span>${say(ar,en)}</span></button>`).join('')}</div>`}
    <p class="quick-needs-note">${say('ورّي البطاقة للي جنبك. إذا اخترت «نفسي صعب» وكان ملفك مربوط، بنحفظ بلاغ وبيشوفه الكادر. لا تستنّى الرد.','Show your card to someone nearby. On a linked file, choosing “I’m having trouble breathing” also saves a report for your care team. Don’t wait for a reply.')}</p>`;
  if(breathing){UNSBreathAlert.start('help-card');UNSBreathAlert.renderStatuses()}
  if(selected)dialog.querySelector('h3').focus();
 }
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-close'))dialog.close();
  else if(button.hasAttribute('data-need'))render(Number(button.dataset.need));
  else if(button.hasAttribute('data-back')){
   const previous=dialog.dataset.previous;
   render();
   dialog.querySelectorAll('[data-need]')[Number(previous)]?.focus();
  }
  if(button.hasAttribute('data-need'))dialog.dataset.previous=button.dataset.need;
 });
 dialog.addEventListener('close',()=>{
  dialog.remove();
  if(trigger.isConnected)trigger.focus();
 },{once:true});
 render();
 document.body.append(dialog);
 dialog.showModal();
}
