const GARDEN_PATHS={
 '7-8':['feel','health','daily','happy','pets','wish','people','jour'],
 '9-10':['feel','health','daily','happy','wish','pets','people','jour'],
 '11-12':['feel','health','daily','happy','wish','people','pets','jour']
};
const GARDEN_ROOMS={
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
 const progress=key==='daily'?(plSyncDay(),dtPct()):0;
 return `<button type="button" class="garden-room garden-room-${key}" onclick="go('${key}')">
  <img src="home-garden-art/${key}.webp" width="260" height="208" alt="">
  <span class="garden-room-copy">
   <strong>${t(title)}</strong><small>${studioWords(ar,en)}</small>
   ${progress?`<span class="garden-progress" role="progressbar" aria-label="${t('dt_t')}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></span>`:''}
  </span>
  <span class="garden-arrow" aria-hidden="true"></span>
 </button>`;
}

function homeGardenNextIdea(){
 compNext();
 document.querySelector('.garden-next-idea')?.focus({preventScroll:true});
}

function homeGardenSuggestion(){
 const suggestion=compTalk()==='off'?null:ST.cs.sug;
 if(!suggestion)return '';
 const speaker=studioWords('اقتراح من ','A suggestion from ')+compCName();
 const activity=ACT.find(item=>item.id===suggestion.id);
 const name=activity?actTitle(activity):'';
 const message=name?studioWords(`هل نجرّب ${name}؟`,`Shall we try ${name}?`):suggestion.text;
 return `<aside class="garden-suggestion" aria-label="${esc(speaker)}">
  <p role="status">${esc(message)}</p>
  <div class="garden-suggestion-actions"><button type="button" class="garden-action" onclick="launch('${suggestion.id}')">${t('cp_try')}</button>
  <button type="button" class="garden-action garden-quiet garden-next-idea" onclick="homeGardenNextIdea()">${t('cp_other')}</button></div>
 </aside>`;
}

function homeGardenView(){
 const welcome=ST.nick?studioWords('أهلًا يا ','Hello, ')+esc(ST.nick):studioWords('أهلًا بك!','Welcome!');
 const greeting=compTalk()!=='off'&&ST.cs.line?(ST.nick?ST.cs.line:studioWords(
  `أنا ${compCName()}. يمكنك استكشاف ما تحب هنا. وإذا احتجت إلى مساعدة، أخبر ممرضك أو شخصًا كبيرًا تثق به.`,
  `I’m ${compCName()}. Explore what you like here. If you need help, tell your nurse or a grown-up you trust.`
 )):'';
 return `<div class="home-garden">
  <section class="garden-welcome" aria-labelledby="garden-title">
   <div class="garden-intro">
    ${siteBack("go('landing')")}
    <h1 id="garden-title" tabindex="-1">${welcome}</h1>
    <p class="garden-lede">${studioWords('ماذا تحب أن تفعل اليوم؟','What would you like to do today?')}</p>
    ${greeting?`<p class="garden-greeting">${esc(greeting)}</p>`:''}
    <div class="garden-actions">
     <button type="button" class="garden-action" onclick="go('companion')">${t('cp_meet')}</button>
     ${ST.ab?'':`<button type="button" class="garden-action garden-quiet" onclick="go('settings')">${studioWords('اختر فئتك العمرية','Choose your age group')}</button>`}
    </div>
   </div>
   <div class="garden-world">
    <img class="garden-world-art" src="home-garden-art/garden.webp" width="1350" height="900" alt="" fetchpriority="high">
    <div class="garden-companion">
     ${homeHopButton(compOf())}
     <strong class="garden-companion-name">${esc(compCName())}</strong>
    </div>
   </div>
   ${homeGardenSuggestion()}
  </section>
  <section class="garden-paths" aria-labelledby="garden-paths-title">
   <h2 id="garden-paths-title">${studioWords('إلى أين نذهب؟','Where shall we go?')}</h2>
   <div class="garden-path-grid">${GARDEN_PATHS[ageNow()].map(homeGardenRoom).join('')}</div>
  </section>

 </div>`;
}
