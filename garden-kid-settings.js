const KID_SETTING_CHOICES={
 profile:['عنّي','About me'],
 look:['ألواني ورفيقي','My colours and buddy'],
 access:['الصوت والحركة','Sound and motion'],
 games:['ألعابي','My games']
};

function kidSettingsChoices(tab){
 return `<nav class="kid-settings-choices" aria-label="${t('n_set')}">
  ${Object.entries(KID_SETTING_CHOICES).map(([key,labels])=>`<button id="work-tab-${key}" type="button" class="kid-choice kid-choice-${key}" aria-pressed="${tab===key}" onclick="gardenWorkspaceTab('gardenSettingTab','${key}')">
   <img src="kid-settings-art/${key}.webp" width="164" height="136" alt=""><span>${studioLabel(labels)}</span>
  </button>`).join('')}
 </nav>`;
}

function kidSettingsProfile(){
 const langs=ST.lang==='ar'?0:1;
 const ro=PS.link&&PS.role==='child';
 const name=`<input type="text" id="nk" maxlength="20" value="${esc(ST.nick)}" autocomplete="off"
   aria-label="${studioWords('اسمك المفضّل','Your preferred name')}"
   placeholder="${studioWords('مثلًا: نور','For example: Robin')}" ${ro?'readonly':'onchange="deviceRename(this.value)"'}>
  <p class="work-muted">${studioWords('اكتب اسمًا تحب أن نناديك به.','Choose a name you’d like us to call you.')}</p>`;
 const ages=`<div class="kid-age-grid" role="group" aria-label="${t('pz_age')}">${AGES.map((key,i)=>{
  const text=`<bdi dir="ltr">${key.replace('-','–')}</bdi> ${studioWords(i===2?'سنة':'سنوات','years')}`;
  return `<button type="button" aria-pressed="${ST.ab===key}" ${ro?'disabled':''} onclick="setAge('${key}')">
   <img src="kid-settings-art/age-${i+1}.webp" width="164" height="136" alt=""><strong>${text}</strong>
  </button>`;
 }).join('')}</div>
  <p class="work-muted">${ST.ab?AGEP[ST.ab].desc[langs]:t('pz_unset')}</p>
  ${ro?`<p>${t('pz_ro')}</p>`:''}${PS.legacy?`<p>${t('pz_legacy')}</p>`:''}`;
 return gardenSettingPanel(studioWords('اسمي','My name'),name)+gardenSettingPanel(studioWords('عمري','My age'),ages);
}

function kidSettingsLook(){
 const themes=`<div class="kid-theme-grid" role="group" aria-label="${t('th')}">${TH.map(([key,,[light,dark]])=>`<button type="button" aria-pressed="${ST.theme===key}" onclick="setTh('${key}')">
  <i style="--theme-light:${light};--theme-dark:${dark}" aria-hidden="true"></i>
  <strong>${t('th_'+key)}</strong>
 </button>`).join('')}</div>`;
 const friend=`<div class="kid-friend-row">${studioImage(compOf(),'companion-portrait',96)}<div>
  <strong>${esc(compCName())}</strong><button class="pri" type="button" onclick="go('companion')">${t('cp_meet')}</button>
 </div></div>
 <details class="kid-swap" ${ST.kidSwapOpen?'open':''}><summary onclick="ST.kidSwapOpen=!this.parentElement.open">
  ${studioWords('اختر رفيقًا آخر','Choose another companion')}
 </summary>${compCharRow()}</details>`;
 return gardenSettingPanel(studioWords('اختر لون عالمك','Choose your world’s colours'),themes)+
  gardenSettingPanel(studioWords('رفيقي','My companion'),friend);
}

function kidSettingsAccess(){
 const toggles=`<div class="work-switch-stack">
  ${gardenSettingSwitch(!!ST.maud,'setMaud()',studioWords('تشغيل الصوت','Play sounds'))}
  ${gardenSettingSwitch(!!ST.rm,'RM()',studioWords('تقليل الحركة','Reduce motion'))}
  <button type="button" onclick="L()">${studioWords('غيّر اللغة إلى الإنجليزية','Switch to Arabic')}</button>
 </div>`;
 return gardenSettingPanel(studioWords('اللغة والصوت والحركة','Language, sound and motion'),toggles);
}

function kidSettingsGames(){
 const choice=PS.p.settings;
 const mode=`<h3>${t('pz_chal')}</h3><div class="work-option-grid">${chip(choice.challenge==='auto',"setCh('auto')",t('ch_auto'))}${chip(choice.challenge==='keep',"setCh('keep')",t('ch_keep'))}</div>
  <p class="work-muted">${choice.challenge==='auto'?t('ch_auto_n'):t('ch_keep_n')}</p>
  <h3>${t('pz_hints')}</h3><div class="work-option-grid">${chip(choice.hints==null,'setHints(null)',t('h_auto'))}${chip(choice.hints===true,'setHints(true)',t('h_on'))}${chip(choice.hints===false,'setHints(false)',t('h_off'))}</div>`;
 return gardenSettingPanel(t('set_games'),mode);
}

function gardenSettingsView(){
 const tab=ST.gardenSettingTab||'profile';
 const views={profile:kidSettingsProfile,look:kidSettingsLook,access:kidSettingsAccess,games:kidSettingsGames};
 const comp=compOf();
 return `<section class="care-workspace work-settings kid-settings" aria-labelledby="work-title">
  <div class="kid-studio">
   <div class="kid-studio-copy">${siteBack("go('home')")}<h1 id="work-title">${t('n_set')}</h1>
    <p>${studioWords('اجعل عالمك يشبهك.','Make your world your own.')}</p>
    <button type="button" class="pri" onclick="go('companion')">${t('cp_meet')}</button>
   </div>
   <div class="kid-studio-room">
    <img class="kid-studio-art" src="kid-settings-art/room.webp" width="1200" height="800" alt="" fetchpriority="high">
    <div class="kid-studio-buddy"><strong>${esc(compCName())}</strong>${homeHopButton(comp)}</div>
   </div>
  </div>
  ${kidSettingsChoices(tab)}
  <div class="work-setting-grid kid-settings-panel" aria-labelledby="work-tab-${KID_SETTING_CHOICES[tab]?tab:'profile'}">${(views[tab]||kidSettingsProfile)()}</div>
 </section>`;
}
