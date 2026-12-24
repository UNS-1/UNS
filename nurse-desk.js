function nurseDeskGate(){
 return `<section class="nurse-desk nurse-desk-gate" aria-labelledby="nurse-desk-title">
  <div class="nurse-gate-copy">
   ${siteBack('welcomeFirst()')}
   <h1 id="nurse-desk-title">${gardenAreaLabels().nurse}</h1>
   <p class="nurse-lede">${studioWords('افتح ملفات المرضى وراجع التقارير من مكان واحد.','Open patient files and review their reports in one place.')}</p><p class="healthcare-team-intro">${studioWords('مساحة مشتركة لأعضاء فريق الرعاية المعتمدين من الطب والتمريض والدعم النفسي والاجتماعي والصيدلة والتغذية والتأهيل، لفهم ما يهم الطفل ومتابعة مشاعره واحتياجاته بالتعاون مع أسرته.','A shared space for approved medical, nursing, psychological, social work, pharmacy, nutrition and rehabilitation professionals to understand what matters to the child and review their feelings and needs with the family.')}</p>
   ${guideCard('nurse')}
   <div class="nurse-entry-options">
    <div class="nurse-demo-entry">
     <button class="nurse-primary" type="button" onclick="nurseDemoSignIn()">${studioWords('جرّب اللوحة','Try the dashboard')}</button>
    </div>
    <div class="nurse-demo-entry">
     <a class="nurse-account-button" href="app.html?from=nurse">${studioWords('حساب الكادر الصحي','Healthcare team account')}</a>
     <p>${studioWords('دخول أو إنشاء حساب.','Sign in or create an account.')}</p>
    </div>
   </div>
   <details class="nurse-disclosure" ${ST.nerr?'open':''}><summary>${studioWords('لديّ كود الكادر الصحي','I have a healthcare team code')}</summary>
    <form class="nurse-fields" onsubmit="nurseIn();return false">
     <label for="ncode">${t('ncode')}</label>
     <div class="nurse-input-actions">
      <input id="ncode" type="text" dir="ltr" maxlength="8" autocomplete="off" autocapitalize="characters" ${ST.nerr?'aria-invalid="true" aria-describedby="nurse-code-error"':''}>
      <button type="button" onclick="pasteTo('ncode',this)">${t('paste')}</button>
     </div>
     ${ST.nerr?`<p class="nurse-error" id="nurse-code-error" role="alert">${t('cbad')}</p>`:''}
     <button class="nurse-primary" type="submit">${t('fcgo')}</button>
    </form>
   </details>
  </div>
  <img class="nurse-gate-art" src="nurse-art/desk.webp" width="1120" height="630" alt="" fetchpriority="high">
 </section>`;
}

function nurseDemoSignIn(){
 const input=document.getElementById('ncode');
 if(!input)return;
 input.value=D.ncode;
 nurseIn();
 document.getElementById('nurse-desk-title')?.focus({preventScroll:true});
}

function nurseDeskOpen(id){
 if(!D.pts.some(item=>item.id===id))return;
 ST.npt=id;
 ST.nurseDeskTab='reports';
 ST.nurseConfirmUnlink=null;
 ST.nurseUnlinked=null;
 ST.nurseReportType='all';
 ST.nurseReportDetails=null;
 ST.nurseNoteAdded=false;
 R();
 window.scrollTo(0,0);
 document.getElementById('nurse-file-title')?.focus({preventScroll:true});
}

function nurseDeskBack(){
 if(ST.nurseDeskTab==='reports'&&document.querySelector('.nurse-record-details[open]')){
  document.querySelectorAll('.nurse-record-details[open]').forEach(el=>el.open=false);
  ST.nurseReportDetails=null;return;
 }
 ST.npt=null;
 ST.nurseConfirmUnlink=null;
 R();
 document.getElementById('nurse-files')?.focus({preventScroll:true});
}

function nurseDeskSelect(tab){
 ST.nurseDeskTab=tab;
 R();
 document.getElementById('nurse-tab-'+tab)?.focus({preventScroll:true});
}

function nurseDeskNameKey(name){
 return name.normalize('NFKC').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').trim();
}
function nurseDeskMatch(name,review){
 return name.includes(nurseDeskNameKey(ST.nurseSearch||''))&&(!ST.nurseOnlyReview||review);
}
function nurseDeskFilter(){
 const rows=document.querySelectorAll('.nurse-patient-row');
 let shown=0;
 for(const row of rows){
  row.hidden=!nurseDeskMatch(nurseDeskNameKey(row.querySelector('strong').textContent),row.dataset.review==='true');
  if(!row.hidden)shown++;
 }
 const counter=document.getElementById('nurse-result-count');
 if(counter)counter.textContent=studioWords('عدد الملفات المعروضة: ','Files shown: ')+shown;
 const empty=document.getElementById('nurse-no-results');
 if(empty)empty.hidden=shown!==0;
}
function nurseDeskSetFilter(button){
 ST.nurseOnlyReview=!ST.nurseOnlyReview;
 button.setAttribute('aria-pressed',String(ST.nurseOnlyReview));
 nurseDeskFilter();
}
function nurseDeskNewPatient(){
 ST.npa=document.getElementById('npa').value;
 ST.nurseDeskTab='profile';
 ST.nurseReportType='all';
 ST.nurseNoteAdded=false;
 npAdd();
}
function nurseDeskNewNote(){
 if(!$('#nn').value.trim())return;
 ST.nurseNoteAdded=true;
 addN2();
 document.querySelector('.nurse-note-saved')?.scrollIntoView({block:'nearest'});
}

function nurseDeskList(){
 const x=studioWords;
 const rows=D.pts.map(p=>{
  const reports=ptRep(p).filter(r=>!r.rev);
  const flaggedCount=reports.filter(flagged).length;
  const name=p.live?(ST.nick||x('ملف أُنس','Uns sample')):p.name;
  return {p,reports,flaggedCount,name};
 }).sort((a,b)=>b.flaggedCount-a.flaggedCount||b.reports.length-a.reports.length);
 const shown=rows.filter(item=>nurseDeskMatch(nurseDeskNameKey(item.name),item.flaggedCount>0)).length;
 const add=D.pts.length<8?`<details class="nurse-disclosure nurse-new-file" ${ST.npo?'open':''}>
  <summary>${x('إضافة ملف','Add a file')}</summary>
  <form class="nurse-fields" onsubmit="nurseDeskNewPatient();return false">
   <p>${x('أدخل اسمًا مستعارًا للطفل.','Enter a nickname for the child.')}</p>
   <label for="npn">${x('اسم مستعار','Nickname')}</label>
   <input id="npn" type="text" required maxlength="20" autocomplete="off" value="${esc(ST.npn||'')}">
   ${ST.npe?`<p class="nurse-error" role="alert">${x('اكتب اسمًا مستعارًا للملف.','Enter a nickname for this file.')}</p>`:''}
   <label for="npa">${x('الفئة العمرية','Age group')}</label>
   <select id="npa">${AGES.map(age=>`<option value="${age}" ${(ST.npa||'9-10')===age?'selected':''}>${AGEP[age].name[ST.lang==='ar'?0:1]}</option>`).join('')}</select>
   <button class="nurse-primary" type="submit">${x('إنشاء الملف','Create file')}</button>
  </form>
 </details>`:'';
 return `<section class="nurse-card nurse-directory" aria-labelledby="nurse-files">
  <div class="nurse-directory-heading"><div><h2 id="nurse-files" tabindex="-1">${x('ملفات المرضى','Patient files')}</h2>
   <p id="nurse-result-count" aria-live="polite">${x('عدد الملفات المعروضة: ','Files shown: ')}${shown}</p></div>${add}</div>
  <div class="nurse-toolbar">
   <label for="nurse-search">${x('البحث بالاسم','Find by name')}</label>
   <div class="nurse-input-actions"><input id="nurse-search" type="search" value="${esc(ST.nurseSearch||'')}" autocomplete="off"
    oninput="ST.nurseSearch=this.value;nurseDeskFilter()" placeholder="${x('اسم المريض','Patient name')}">
   <button type="button" aria-pressed="${!!ST.nurseOnlyReview}" onclick="nurseDeskSetFilter(this)">${x('بحاجة إلى مراجعة','Needs review')}</button></div>
  </div>
  <div class="nurse-patient-list">
   ${rows.map(({p,reports,flaggedCount,name})=>`<article class="nurse-patient-row" data-review="${flaggedCount>0}" ${nurseDeskMatch(nurseDeskNameKey(name),flaggedCount>0)?'':'hidden'}>
    <div class="nurse-patient-identity">${ptAv(p)}<div><strong>${esc(name)}</strong>${ptAb(p)?`<small><bdi>${ptAb(p).replace('-','–')}</bdi></small>`:''}${nurseFamilyBadge(p)}</div></div>
    <span class="nurse-pill${flaggedCount?' nurse-attention':''}">${flaggedCount?x('بحاجة إلى مراجعة','Needs review'):reports.length?x('تقارير جديدة','New reports'):x('إلى الآن دون جديد','Nothing new')}</span>
    <button class="nurse-open" type="button" onclick="nurseDeskOpen('${p.id}')">${x('فتح الملف','Open file')}</button>
   </article>`).join('')}
  </div>
  <p class="nurse-empty" id="nurse-no-results" ${shown?'hidden':''}>${x('لا توجد ملفات تطابق البحث.','No files match this search.')}</p>
 </section>`;
}

function nurseReportAge(report,patient){
 return [report.age,report.mapAge,report.bm?.fig,ptAb(patient)].find(age=>FEEL_MIRROR_AGE.includes(age))||'9-10';
}
function nurseReportFact(label,value){
 return value?`<div><dt>${label}</dt><dd>${value}</dd></div>`:'';
}
function nurseReportChoices(report,field,fallback){
 return report.answers&&Object.hasOwn(report.answers,field)?report.answers[field]:fallback;
}
function nurseChoiceList(choices){
 return choices.map(value=>esc(value)).join(studioWords('، ',', '));
}
function nurseReportCharacter(character){
 return Object.hasOwn(FEEL_MIRROR_CHARACTERS,character)?character:'boy';
}
function nurseHealthMap(report,patient){
 const x=studioWords,marks=report.bm||{},areas=(report.a||[]).filter(area=>E.a.includes(area));
 const age=nurseReportAge(report,patient),character=nurseReportCharacter(report.mapCharacter);
 const selected={front:areas.filter(area=>BM_ZONES.front.includes(area)),back:areas.filter(area=>area==='back')};
 const sides=['front','back'].filter(side=>marks[side]?.length||selected[side].length);
 if(!sides.length)return '';
 const hasMarks=sides.some(side=>marks[side]?.length);
 return `<figure class="nurse-modern-map">
  <figcaption>${hasMarks?x('خريطة الجسم كما رسمها الطفل','Body map as marked by the child'):x('خريطة الأماكن التي اختارها الطفل','Map of places the child selected')}</figcaption>
  ${hasMarks?'':`<small>${x('الدوائر تبيّن المناطق المختارة من القائمة.','Circles show the areas selected from the list.')}</small>`}
  <div>${sides.map(side=>{
   const strokes=marks[side]||[],useSelectedAreas=!strokes.length;
   return `<figure>${hjBodyFigure(age,side,strokes,{mini:true,character,areas:useSelectedAreas?selected[side]:[]})}
    <figcaption>${t('bm_'+side)}${hasMarks&&useSelectedAreas?' · '+x('من القائمة','From the list'):''}</figcaption></figure>`;
  }).join('')}</div>
 </figure>`;
}
function nurseFeelingsMirror(report,patient){
 const age=nurseReportAge(report,patient),character=nurseReportCharacter(report.character);
 const em=(report.v||[]).filter(key=>E.f.includes(key));
 const labels=nurseReportChoices(report,'feelings',reportChoiceTexts('f_',em));
 const supports=(report.w||[]).filter(key=>nurseHasSupportArt(key));
 return `<figure class="nurse-report-mirror mm-a${age.replace('-','')}">
  ${mmMirror({em,supports,age,character,action:'',labels,idPrefix:'nurse-mirror-'+report.id})}
  <figcaption>${studioWords('مرآة المشاعر','Feelings mirror')}</figcaption>
 </figure>`;
}
function nurseHasSupportArt(key){
 return Object.values(FEEL_SUPPORT_BY_AGE).some(options=>options.includes(key));
}
function nurseChoiceCards(report,field,prefix,keys,art){
 const labels=nurseReportChoices(report,field,reportChoiceTexts(prefix,keys));
 if(!labels.length)return '';
 return `<ul class="nurse-answer-cards">${labels.map((label,index)=>{
  const src=art(keys[index]);
  return `<li>${src?`<img src="feel-art/${src}.webp" width="36" height="36" alt="">`:''}<span>${esc(label)}</span></li>`;
 }).join('')}</ul>`;
}
const nurseReasonArt=key=>typeof key==='string'&&/^[a-z]+$/.test(key)?
 'reason-'+(({study:'school',change:'dream',friend:'miss'})[key]||key):'';
function nurseFeelingsSummary(report,patient){
 const age=nurseReportAge(report,patient);
 const character=nurseReportCharacter(report.character);
 const labels=nurseReportChoices(report,'feelings',reportChoiceTexts('f_',report.v));
 return `<div class="nurse-report-pills">${labels.map((label,index)=>{
  const key=report.v[index];
  const portrait=E.f.includes(key)?`feel-art/people/${age}/${character}/${key}.webp`:'';
  return `<span>${portrait?`<img src="${portrait}" width="29" height="29" alt="">`:''}${esc(label)}</span>`;
 }).join('')}</div>`;
}

function nurseHealthChoices(labels,art){
 if(!labels.length)return `<span class="nurse-answer-empty">${studioWords('لم يُسجّل اختيار','No answer recorded')}</span>`;
 return `<ul class="nurse-answer-cards nurse-health-choices">${labels.map((label,index)=>
  `<li>${art(index)}<span>${esc(label)}</span></li>`
 ).join('')}</ul>`;
}
function nurseHealthDetails(report,patient,{places,pain,kind}){
 const x=studioWords,age=nurseReportAge(report,patient),character=nurseReportCharacter(report.mapCharacter);
 const symptoms=report.s||[], help=report.h||[];
 const choices=(label,labels,art)=>nurseReportFact(label,nurseHealthChoices(labels,art));
 const showArt=(key,options,path=key)=>options.includes(key)?
  `<img src="health-art/${path}.webp" width="46" height="46" alt="">`:'';
 const levels=[0,2,4,6,8,10];
 const painVisual=pain?`<div class="nurse-pain">
  ${levels.includes(report.pain)?`<div class="nurse-pain-scale" aria-hidden="true" dir="ltr">${levels.map((value,index)=>
   `<span data-selected="${report.pain===value}">${hjFace(index)}<b>${value}</b></span>`
  ).join('')}</div>`:''}
  <span class="nurse-pain-answer"><bdi>${esc(pain)}</bdi></span>
 </div>`:'';
 return choices(x('أماكن الألم أو الانزعاج','Places of pain or discomfort'),places,index=>{
  const place=report.a?.[index];
  return E.a.includes(place)?`<span class="nurse-zone-thumb">${hjZoneThumbnail(age,place,character)}</span>`:'';
 })+
 nurseReportFact(x('شدّة الألم','Pain level'),painVisual||nurseHealthChoices([],()=>''))+
 choices(x('نوع الألم','Type of pain'),kind?[kind]:[],()=>showArt(report.q,E.q))+
 choices(x('الأعراض الأخرى','Other symptoms'),nurseReportChoices(report,'symptoms',reportChoiceTexts('s_',symptoms)),
  index=>showArt(symptoms[index],E.s,symptoms[index]==='other'?'ns':symptoms[index]))+
 choices(x('المساعدة التي طلبها الطفل','Help requested by the child'),nurseReportChoices(report,'support',reportChoiceTexts('h_',help)),
  index=>showArt(help[index],E.h,help[index]==='rest'?'sleep':help[index]));
}
function nurseDeskReport(report,patient){
 const x=studioWords, priority=flagged(report)&&!report.rev, feelings=report.k==='feel';
 const name=feelings?x('تقرير المشاعر','Feelings report'):x('بلاغ صحي','Health report');
 const at=report.ts&&report.ts!=='DEMO'?esc(report.ts):'';
 const pain=nurseReportChoices(report,'pain',typeof report.pain==='number'?`${report.pain}/10`:report.pain==='na'?t('fpsn'):'');
 const places=nurseReportChoices(report,'places',reportChoiceTexts('a_',report.a||[]));
 const kind=nurseReportChoices(report,'kind',report.q?t('q_'+report.q):'');
 const summary=feelings?nurseFeelingsSummary(report,patient):
  `<div class="nurse-report-pills">
  ${places.map(label=>`<span>${esc(label)}</span>`).join('')}
  ${pain?`<span>${x('الألم','Pain')} <bdi>${esc(pain)}</bdi></span>`:''}
  ${kind?`<span>${esc(kind)}</span>`:''}</div>`;
 const choices=(field,prefix,values)=>nurseChoiceList(nurseReportChoices(report,field,reportChoiceTexts(prefix,values||[])));
 const shareKeys=[...(report.sh||'')].filter(key=>key==='n'||key==='c');
 const facts=feelings?
  nurseReportFact(x('ما الذي قد يكون السبب؟','Possible reasons'),nurseChoiceCards(report,'reasons','mm_c_',report.c||[],nurseReasonArt))+
  nurseReportFact(x('ما يساعد الطفل','What helps'),nurseChoiceCards(report,'support','mm_w_',report.w||[],key=>nurseHasSupportArt(key)?'support-'+feelSupportArt(key):''))+
  nurseReportFact(x('الأشخاص الذين اختارهم','People selected'),choices('people','pr_',report.rl))+
  nurseReportFact(x('شارك مع','Shared with'),nurseChoiceCards(report,'sharing','mm_',shareKeys.map(key=>key==='n'?'nurse':'care'),key=>key==='nurse'?'share-n':'share-c')):
  nurseHealthDetails(report,patient,{places,pain,kind});
 const map=feelings?'':nurseHealthMap(report,patient);
 const mirror=feelings?nurseFeelingsMirror(report,patient):'';
 const note=feelings&&report.txt?`<blockquote class="nurse-child-note"><strong>${x('بكلمات الطفل','In the child’s words')}</strong><p>${esc(report.txt)}</p></blockquote>`:'';
 return `<article class="nurse-record nurse-checkin${priority?' nurse-record-attention':''}">
  <div class="nurse-record-head"><div><h3>${name}</h3>${at?`<small>${at}</small>`:''}</div><span class="nurse-pill${priority?' nurse-attention':''}">
   ${report.rev?x('تمت المراجعة','Reviewed'):priority?x('بحاجة إلى مراجعة','Needs review'):x('جديد','New')}</span></div>
  ${summary}
  ${facts||map||note||mirror?`<details class="nurse-disclosure nurse-record-details" ${ST.nurseReportDetails===report.id?'open':''}>
   <summary onclick="ST.nurseReportDetails=this.parentElement.open?null:${report.id}">${feelings?x('تفاصيل التقرير','Report details'):x('تفاصيل البلاغ الصحي','Health report details')}</summary>
   <div class="${feelings?'nurse-feeling-detail':'nurse-health-detail'}">${feelings?mirror:map}
    ${facts?`<dl class="nurse-facts">${facts}</dl>`:''}${note}</div>
  </details>`:''}
  ${report.rev?'':`<button class="nurse-quiet-review" type="button" onclick="repRev(${report.id})">${x('تمت المراجعة','Mark reviewed')}</button>`}
 </article>`;
}

function nurseDeskReports(reports,patient){
 const x=studioWords, filter=ST.nurseReportType||'all';
 const filtered=reports.filter(r=>filter==='all'||r.k===filter)
  .slice().reverse().sort((a,b)=>Number(!b.rev&&flagged(b))-Number(!a.rev&&flagged(a))||Number(!!a.rev)-Number(!!b.rev));
 const counts=[['feel',x('المشاعر','Feelings')],['sym',x('الصحة','Health')]];
 return `<section class="nurse-card nurse-file-content" aria-labelledby="nurse-reports-title">
  <h2 id="nurse-reports-title">${x('التقارير','Reports')}</h2>
  <div class="nurse-report-filters" role="group" aria-label="${x('نوع التقرير','Report type')}">
   ${[['all',x('الكل','All')],...counts].map(([key,label])=>`<button type="button" id="nurse-report-${key}" aria-pressed="${filter===key}" onclick="nurseDeskReportType('${key}')">${label}</button>`).join('')}
  </div>
  ${filtered.length?`<div class="nurse-record-list">${filtered.map(report=>nurseDeskReport(report,patient)).join('')}</div>`:`<p class="nurse-empty">${x('لا توجد تقارير في هذا القسم بعد.','No reports in this section yet.')}</p>`}
 </section>`;
}
function nurseDeskReportType(type){
 ST.nurseReportType=type;
 ST.nurseReportDetails=null;
 R();
 document.getElementById('nurse-report-'+type)?.focus({preventScroll:true});
}

function nurseDeskWish(wish){
 const x=studioWords, stamp=WP_STAMPS.find(item=>item[0]===wish.m)||WP_STAMPS.at(-1);
 const at=wish.ts&&wish.ts!=='DEMO'?esc(wish.ts):'';
 return `<article class="nurse-record nurse-letter">
  <div class="nurse-letter-head">
   ${wpArt(stamp)}
   <div><span class="nurse-letter-type">${x(stamp[2],stamp[3])}</span><h3>${wishText(wish)}</h3>${at?`<small>${at}</small>`:''}</div>
   <span class="nurse-pill">${wish.reply?x('تم الرد','Replied'):wish.rev?x('تمت المراجعة','Reviewed'):x('جديدة','New')}</span>
  </div>
  ${wish.reply?`<blockquote class="nurse-child-note"><strong>${t('wr_from')}</strong><p>${t('wr'+wish.reply)}</p></blockquote>`:''}
  <details class="nurse-disclosure nurse-reply-options">
   <summary>${wish.reply?x('تغيير الردّ','Change reply'):x('اختيار ردّ','Choose a reply')}</summary>
   <div class="nurse-reply-list" aria-label="${x('ردود جاهزة','Quick replies')}">${[1,2,3,4,5].map(i=>`<button type="button" aria-pressed="${wish.reply===i}" onclick="wReply(${wish.id},${i})">${t('wr'+i)}</button>`).join('')}</div>
  </details>
  ${wish.rev?'':`<button class="nurse-quiet-review" type="button" onclick="wsRev(${wish.id})">${x('تمت المراجعة','Mark reviewed')}</button>`}
 </article>`;
}

function nurseDeskWishes(patient){
 const x=studioWords;
 const wishes=ptWish(patient).slice().reverse().sort((a,b)=>Number(!!a.rev)-Number(!!b.rev));
 return `<section class="nurse-card nurse-file-content">
  <h2>${x('بريد الأمنيات','Wish mail')}</h2>
  ${wishes.length?`<div class="nurse-record-list">${wishes.map(nurseDeskWish).join('')}</div>`:`<p class="nurse-empty">${x('لا توجد أمنيات بعد.','No wishes yet.')}</p>`}
 </section>`;
}

function nurseDeskNotes(patient){
 const x=studioWords;
 const notes=ptNotes(patient).slice().reverse();
 return `<section class="nurse-card nurse-file-content">
  <h2>${x('ملاحظات فريق الرعاية','Care team notes')}</h2>
  ${ST.nurseNoteAdded?`<p role="status" class="nurse-note-saved">${x('حُفظت الملاحظة في هذا الملف.','Note saved in this file.')}</p>`:''}
  <details class="nurse-disclosure nurse-note-compose">
   <summary>${x('إضافة ملاحظة','Add a note')}</summary>
   <form class="nurse-fields" onsubmit="nurseDeskNewNote();return false">
    <label for="nn">${t('notes')}</label><textarea id="nn" rows="3" required placeholder="${t('nph')}"></textarea>
    <label for="nf">${t('fup')}</label><input id="nf" type="text">
    <button class="nurse-primary" type="submit">${x('حفظ الملاحظة','Save note')}</button>
   </form>
  </details>
  ${notes.length?`<div class="nurse-record-list">${notes.map(note=>`<article class="nurse-record nurse-note">
   <p>${esc(note.m)}</p>${note.f?`<p class="nurse-note-followup"><b>${t('fup')}</b> ${esc(note.f)}</p>`:''}<small>${esc(note.ts)}</small>
  </article>`).join('')}</div>`:`<p class="nurse-empty">${x('لا توجد ملاحظات محفوظة.','No saved notes.')}</p>`}
 </section>`;
}

const FAMILY_SHARING=[
 {key:'f',label:()=>studioWords('المشاعر التي شاركها الطفل مع الأسرة','Feelings the child shared with the family')},
 {key:'h',label:()=>studioWords('عدد البلاغات الصحية','Number of health reports')},
 {key:'p',label:()=>t('c3')}
];
function nurseFamilySharing(patient){
 return patient.sharing||{f:false,h:false,p:false};
}
function nurseFamilyBadge(patient){
 const x=studioWords;
 return `<span class="nurse-family-badge" data-linked="${!!patient.used}">${patient.used?x('الأسرة مرتبطة','Family linked'):x('الأسرة غير مرتبطة','Family not linked')}</span>`;
}
function nurseSetFamilyPermission(key){
 const patient=ptCur();
 if(ST.view!=='nurse'||!ST.nok||!patient||!FAMILY_SHARING.some(setting=>setting.key===key))return;
 const permissions=nurseFamilySharing(patient);
 patient.sharing={...permissions,[key]:!permissions[key]};
 ST.nurseSharingOpen=true;
 R();
 document.getElementById('nurse-family-permission-'+key)?.focus({preventScroll:true});
}
function nurseRequestUnlink(confirm){
 const patient=ptCur();
 if(ST.view!=='nurse'||!ST.nok||!patient?.used)return;
 ST.nurseConfirmUnlink=confirm?patient.id:null;
 R();
 document.getElementById(confirm?'nurse-confirm-unlink':'nurse-unlink')?.focus({preventScroll:true});
}
function nurseUnlinkFamily(){
 const patient=ptCur();
 if(ST.view!=='nurse'||!ST.nok||!patient?.used||ST.nurseConfirmUnlink!==patient.id)return;
 if(!myBook.unlink(patient))return;
 patient.used=0;
 let newCode;
 do { newCode=ncGen(); } while(D.pts.some(item=>item.code===newCode));
 patient.code=newCode;
 delete patient.sharing;
 if(ST.cpt===patient.id)clearFamilySession();
 ST.nurseConfirmUnlink=null;
 ST.nurseUnlinked=patient.id;
 R();
 document.getElementById('nurse-link-result')?.focus({preventScroll:true});
}

function nurseSaveName(input){
 const patient=ptCur();
 if(ST.view!=='nurse'||!ST.nok||!patient||!input)return;
 patient.nurseName=input.value.trim().slice(0,48);
 ST.nurseNameSaved=patient.id;
 R();
 document.getElementById('nurse-name-result')?.focus({preventScroll:true});
}
function nurseDeskProfile(patient){
 const x=studioWords,age=ptAb(patient);
 const row=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
 return `<div class="nurse-profile-grid"><section class="nurse-card nurse-file-content">
  <h2>${x('ملف الطفل','Child profile')}</h2>
  <div class="nurse-profile-companion">${patient.live?compAv(64):ptAv(patient)}<div><strong>${patient.live?esc(compCName()):ptName(patient)}</strong>${patient.live?`<small>${x('الرفيق المختار','Selected companion')}</small>`:''}</div></div>
  <dl class="nurse-facts">
   ${row(t('pz_age'),age?`<bdi>${age.replace('-','–')}</bdi>`:'—')}
   ${patient.live?row(t('th'),t('th_'+ST.theme))+row(t('pf1'),ST.fa.length?ST.fa.map(k=>t('ac_'+k)).join('، '):t('pf1v')):''}
  </dl>
  <details class="nurse-disclosure nurse-family-permissions" ${ST.nurseSharingOpen?'open':''}>
   <summary onclick="ST.nurseSharingOpen=!this.parentElement.open">${x('التفضيلات والمشاركة','Preferences and sharing')}</summary>
   <p>${x('حدّد ما يظهر للأسرة في منطقة الأهل.','Choose what the family can access in the parents area.')}</p>
   <div class="nurse-permission-list">${FAMILY_SHARING.map(({key,label})=>{
    const enabled=nurseFamilySharing(patient)[key];
    return `<div><span id="nurse-family-label-${key}">${label()}</span>
     <button type="button" id="nurse-family-permission-${key}" role="switch" aria-labelledby="nurse-family-label-${key}" aria-checked="${enabled}" onclick="nurseSetFamilyPermission('${key}')">${enabled?x('مسموح','Allowed'):x('متوقف','Off')}</button></div>`;
   }).join('')}</div>
   ${patient.live?`<p><b>${t('msgs')}</b> · ${D.msgs.length}</p>
   ${D.msgs.map(m=>`<p>${esc(m[ST.lang]||m.m)}</p>`).join('')}
   <p><b>${t('fam')}</b> · ${D.fam.map(person=>pName(person)+(person.name?' ('+t('pr_'+person.rel)+')':'')).join('، ')||'—'}</p>
   `:''}
  </details>
 </section>
 <section class="nurse-card nurse-file-content nurse-family-box">
  <h2>${x('ربط الأسرة','Family link')}</h2>
  <form class="nurse-fields" onsubmit="nurseSaveName(this.elements.assignedNurse);return false">
   <label for="nurse-assigned-name">${x('اسم عضو فريق الرعاية','Care team member’s name')}</label>
   <input id="nurse-assigned-name" name="assignedNurse" type="text" maxlength="48" value="${esc(patient.nurseName||'')}">
   <button type="submit">${x('حفظ الاسم','Save name')}</button>
   ${ST.nurseNameSaved===patient.id?`<p id="nurse-name-result" tabindex="-1" role="status">${x('تم حفظ الاسم.','Name saved.')}</p>`:''}
  </form>
  <p>${patient.used?x('تم ربط الأسرة بهذا الملف.','The family is linked to this file.'):
    x('شارك هذا الكود مع الأسرة ليستخدموه مرة واحدة في منطقة الأهل.','Share this one-time code so the family can link this file in the parents area.')}</p>
  ${nurseFamilyBadge(patient)}
  ${ST.nurseUnlinked===patient.id&&!patient.used?`<p id="nurse-link-result" tabindex="-1" role="status">${x('تم فصل الأسرة وإنشاء كود جديد.','The family was unlinked and a new code was created.')}</p>`:''}
  ${patient.used?ST.nurseConfirmUnlink===patient.id?`<div class="nurse-unlink-confirm">
   <p>${x('سيُغلق وصول الأسرة لهذا الملف، وتُعاد صلاحيات المشاركة إلى وضع الإيقاف.','The family will lose access to this file and sharing permissions will be disabled.')}</p>
   <div class="nurse-record-foot"><button class="nurse-unlink" id="nurse-confirm-unlink" type="button" onclick="nurseUnlinkFamily()">${x('تأكيد الفصل','Confirm unlink')}</button>
   <button type="button" onclick="nurseRequestUnlink(false)">${x('إلغاء','Cancel')}</button></div>
  </div>`:`<div><button id="nurse-unlink" class="nurse-unlink" type="button" onclick="nurseRequestUnlink(true)">${x('فصل الأسرة','Unlink family')}</button></div>`:`<code class="nurse-code" dir="ltr">${patient.code}</code>
   <div class="nurse-record-foot"><button class="nurse-primary" type="button" data-c="${patient.code}" onclick="copyTxt(this.dataset.c,this)">${x('نسخ الكود','Copy code')}</button>
   <button type="button" onclick="npNewCode('${patient.id}')">${x('إنشاء كود جديد','New code')}</button></div>`}
 </section></div>`;
}

function nurseDeskFile(patient){
 const x=studioWords,reports=ptRep(patient),pending=reports.filter(r=>!r.rev).length;
 const tabs=[
  ['reports',x('التقارير','Reports'),pending,()=>nurseDeskReports(reports,patient)],
  ['wishes',x('الأمنيات','Wishes'),ptWish(patient).filter(w=>!w.rev).length,()=>nurseDeskWishes(patient)],
  ['notes',x('الملاحظات','Notes'),0,()=>nurseDeskNotes(patient)],
  ['about',myBook.intro(),0,()=>myBook.shared(patient,'nurse')],
  ['profile',x('الملف والربط','Profile & link'),0,()=>nurseDeskProfile(patient)]
 ];
 const selected=tabs.find(([key])=>key===ST.nurseDeskTab)||tabs[0];
 return `<div class="nurse-file">
  ${siteBack('nurseDeskBack()',x('ملفات المرضى','Patient files'),'nurse-back')}
  <div class="nurse-file-heading">${ptAv(patient)}<div><h2 id="nurse-file-title" tabindex="-1">${patient.live&&!ST.nick?x('ملف أُنس','Uns sample'):ptName(patient)}</h2>
   ${ptAb(patient)?`<p><bdi>${ptAb(patient).replace('-','–')}</bdi></p>`:''}</div></div>
  <nav class="nurse-file-tabs" aria-label="${x('أقسام الملف','Patient file sections')}">
   ${tabs.map(([key,label,count])=>`<button type="button" id="nurse-tab-${key}" aria-pressed="${selected[0]===key}" onclick="nurseDeskSelect('${key}')">
    <img src="${key==='about'?'kid-settings-art/profile':'nurse-art/'+key}.webp" width="104" height="80" alt=""><span>${label}</span>${count?`<span class="nurse-tab-badge" aria-label="${x('عدد العناصر الجديدة:','New items:')} ${count}">${count}</span>`:''}</button>`).join('')}
  </nav>
  ${selected[3]()}
 </div>`;
}

function nurseDeskView(){
 return `<section class="nurse-desk" aria-labelledby="nurse-desk-title">
  <div class="nurse-desk-header"><div><h1 id="nurse-desk-title" tabindex="-1">${gardenAreaLabels().nurse}</h1>
   </div>
   <button type="button" onclick="nurseLock()">${studioWords('قفل لوحة الكادر الصحي','Lock dashboard')}</button></div>
  ${ptCur()?nurseDeskFile(ptCur()):siteBack('welcomeFirst()')+nurseDeskList()}
 </section>`;
}
