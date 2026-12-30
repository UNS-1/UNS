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
   </div>
  </section>
  <section class="garden-paths" aria-labelledby="garden-paths-title">
   <h2 id="garden-paths-title">${studioWords('ماذا تحب أن تفعل اليوم؟','What would you like to do today?')}</h2>
   <div class="garden-path-grid">${GARDEN_PATHS[ageNow()].map(homeGardenRoom).join('')}</div>
  </section>

 </div>`;
}
