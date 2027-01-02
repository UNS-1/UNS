const HJ_TABS = [
 ['المكان','Where'], ['الخريطة','Body map'], ['شدّة الألم','Pain level'],
 ['نوع الألم','How it feels'], ['أعراض أخرى','Other symptoms'], ['المساعدة','Support']
];
const HJ_ICONS = {
 other:'<circle cx="20" cy="20" r="14"/><path d="M13 20h.01m7 0h.01m7 0h.01" stroke-width="3.5"/>',
 arrow:'<path d="M24 10 14 20l10 10M15 20h14"/>',
 check:'<path d="m11 20 6 6 12-12"/>',
 note:'<path d="M28 33H12V7h12l5 5v13m-13-8h9m-9 5h9m0 8 3 3 6-7"/>',
 alert:'<path d="M18 7c1-2 3-2 4 0l12 22c1 2 0 4-2 4H8c-2 0-3-2-2-4ZM20 15v7m0 5h.01"/>',
 dot:'<circle cx="20" cy="20" r="10"/><circle cx="20" cy="20" r="3" fill="currentColor"/>',
 draw:'<path d="M10 29l2-7L26 8l6 6-14 14-8 1zm12-17 6 6M9 34h22"/>',
 undo:'<path d="m17 11-7 7 7 7m-7-7h14a7 7 0 0 1 0 14h-4"/>',
 clear:'<path d="M11 13h18m-16 0 2 19h10l2-19m-10 0V8h6v5m-5 5v9m4-9v9"/>',
 lock:'<rect x="11" y="18" width="18" height="15" rx="4"/><path d="M15 18v-4a5 5 0 0 1 10 0v4m-5 6v4"/>',
 audio:'<path d="M8 17h6l7-6v18l-7-6H8zm17-1a5 5 0 0 1 0 8m3-12a10 10 0 0 1 0 16"/>'
};
function hjText(ar,en){return ST.lang==='ar'?ar:en}
function hjIcon(key){
 return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+HJ_ICONS[key]+'</svg>';
}
function hjArt(name){
 return '<img src="health-art/'+name+'.webp" width="110" height="100" decoding="async" alt="">';
}
function hjButton(label,action,cls='',key=''){
 return '<button type="button" class="hj-button '+cls+'" onclick="'+action+'"'+(key?' data-hj-focus="'+key+'"':'')+'>'+label+'</button>';
}
function hjUrgentText(){
 const breath=ST.s?.includes('breath');
 if(!breath&&!(Number(ST.pain)>=7))return '';
 return breath?hjText('نفسي صعب. بدي مساعدة هلّأ.','I’m having trouble breathing. I need help now.'):hjText('الوجع قوي. بدي مساعدة هلّأ.','It hurts a lot. I need help now.');
}
function hjSafetyNow(){
 if(!hjUrgentText())return '';
 return '<div role="alert" tabindex="-1" id="hj-urgent" style="scroll-margin:110px;background:#fff3dc;border:2px solid #bb7837;color:#55351b;padding:14px 18px;border-radius:18px;margin:12px 0;line-height:1.6"><strong>'+
 hjText('نادِ شخصًا كبيرًا أو الممرّض الآن','Call an adult or nurse now')+'</strong><div>'+
 hjText('احكِ لهم أو فرجيهم الشاشة. لا تنتظر ردّ التطبيق.','Tell them or show them this screen. Don’t wait for the app.')+'</div><b>«'+hjUrgentText()+'»</b><div>'+
 hjText('في المستشفى، اضغط زرّ النداء.','In hospital, press the call button.')+' '+
 (ST.s?.includes('breath')?hjText('في البيت، اتصلوا بالطوارئ الآن.','At home, call emergency services now.'):hjText('في البيت، تواصلوا مع فريق الرعاية الآن.','At home, contact your care team now.'))+'</div>'+
 (ST.s?.includes('breath')?'<div data-urgent-delivery="health" aria-live="polite"></div>':'')+'</div>';
}
function hjSymptom(key){
 tg(ST.s,key);
 if(key==='breath'&&ST.s.includes(key)&&!ST.healthBreathAlert){
  ST.healthBreathAlert=UNSBreathAlert.start('health');
 }
}
function hjRefresh(key){
 R();
 const alert=document.getElementById('hj-urgent');
 if(alert&&(key==='breath'||key==='pain8'||key==='pain10')){
  alert.focus({preventScroll:true});alert.scrollIntoView({block:'center'});
  if(ST.maud)mmSay(alert.innerText);
  return;
 }
 document.querySelector('[data-hj-focus="'+key+'"]')?.focus({preventScroll:true});
}
function hjJump(step){
 if(ST.step===6){
  if(!confirm(hjText('هل تريد بدء بلاغ جديد؟','Start a new report?')))return;
  ST.healthBreathAlert=null;ST.a=[];ST.pain=null;ST.q=null;ST.s=[];ST.h=[];ST.bm=newBm();
 }
 hjGo(step);
}
function hjGo(step){
 hlGo(step);
 document.getElementById('hj-title')?.focus({preventScroll:true});
}
function hjChoices(group,options,chosen,action,art){
 return '<div class="hj-choices hj-grid-'+group+'">'+options.map(key=>{
  const value=chosen(key);
  return '<button type="button" class="hj-choice" aria-pressed="'+value+'" data-hj-focus="'+key+'" onclick="'+action(key)+';hjRefresh(\''+key+'\')"><span class="hj-check">'+(value?hjIcon('check'):'')+'</span><span class="hj-choice-art">'+art(key)+'</span><span>'+t(group+'_'+key)+'</span></button>';
 }).join('')+'</div>';
}
function hjToggleTool(label,selected,action,key){
 return '<button type="button" data-hj-focus="'+key+'" class="hj-button hj-tool" aria-pressed="'+selected+'" onclick="'+action+';document.querySelector(\'[data-hj-focus='+key+']\')?.focus({preventScroll:true})">'+label+'</button>';
}
function hjCharacterPicker(age){
 const name=hjText('اختر شخصية الخريطة','Choose a character for the map');
 const choices=Object.keys(FEEL_MIRROR_CHARACTERS).map(character=>{
  const label=character==='boy'?hjText('ولد','Boy'):hjText('بنت','Girl');
  return `<button type="button" data-hj-focus="hj-character-${character}" aria-pressed="${feelMirrorCharacter===character}" onclick="hjChooseCharacter('${character}')"><img src="health-art/map-${age}-${character}-portrait.webp" width="72" height="72" alt=""><span>${label}</span></button>`;
 }).join('');
 return '<div class="hj-character-picker" role="group" aria-label="'+name+'">'+choices+'</div>';
}
function hjChooseCharacter(character){
 if(feelSaveMirrorCharacter(character))hjRefresh('hj-character-'+character);
}
function hjFigureImages(age,side,character=feelMirrorCharacter){
 const base='health-art/map-'+age+'-'+character+'-'+side;
 return '<image href="'+base+'.webp" width="200" height="400"/><image class="hj-figure-clothes" href="'+base+'-clothes.webp" width="200" height="400"/>';
}
function hjChooseArea(area,focus){
 tg(ST.a,area);
 if(!BM_ZONES[ST.bm.view].includes(area)&&area!=='other'){
  ST.bm.view=area==='back'?'back':'front';
  ST.bm.touched=1;
 }
 hjRefresh(focus);
}
// Positions in the 200 × 400 artwork, measured against each character's clothes and pose.
const HJ_BODY_LANDMARKS={
 '7-8':{
  boy: {head:45,chest:141,stomach:181,back:151,arms:[51,178],legs:[78,308]},
  girl:{head:45,chest:139,stomach:175,back:150,arms:[54,176],legs:[78,303]}
 },
 '9-10':{
  boy: {head:44,chest:136,stomach:180,back:149,arms:[55,180],legs:[81,308]},
  girl:{head:44,chest:122,stomach:166,back:146,arms:[52,168],legs:[78,306]}
 },
 '11-12':{
  boy: {head:39,chest:126,stomach:173,back:145,arms:[57,171],legs:[85,306]},
  girl:{head:38,chest:110,stomach:144,back:128,arms:[61,156],legs:[80,305]}
 }
};
const HJ_ZONE_ART={
 head:[50,6,100,29,23],
 chest:[64,0,72,22,11],
 stomach:[65,0,70,19,10],
 back:[15,14,170,25,18],
 arms:[23,103,154,9,21],
 legs:[18,232,164,10,25]
};
function hjZonePoints(age,side,area,character=feelMirrorCharacter){
 if(!BM_ZONES[side].includes(area))return [];
 const landmark=HJ_BODY_LANDMARKS[age][character][area];
 if(typeof landmark==='number')return [[100,landmark]];
 const [x,y]=landmark;
 return [[x,y],[200-x,y]];
}
function hjZoneHighlights(age,side,area,character=feelMirrorCharacter){
 const [,,,rx,ry]=HJ_ZONE_ART[area];
 return hjZonePoints(age,side,area,character).map(([cx,cy])=>
  `<ellipse class="hj-zone-highlight" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`
 ).join('');
}
function hjZoneThumbnail(age,area,character=feelMirrorCharacter){
 if(area==='other')return hjIcon('other');
 const side=area==='back'?'back':'front';
 const [x,cropY,size]=HJ_ZONE_ART[area];
 const y=area==='chest'||area==='stomach'?hjZonePoints(age,side,area,character)[0][1]-size/2:cropY;
 return `<svg class="hj-zone-thumb" viewBox="${x} ${y} ${size} ${size}" aria-hidden="true">${hjFigureImages(age,side,character)}${hjZoneHighlights(age,side,area,character)}</svg>`;
}
function hjChoosePin(event){
 const clicked=event.currentTarget;
 let pin=clicked;
 // Two generous touch targets can overlap on small screens. Use the closest visible
 // centre for a pointer activation; a keyboard activation uses its focused button.
 if(event.detail>0){
  let closest=Infinity;
  for(const candidate of clicked.parentElement.querySelectorAll('.hj-zone-pin')){
   const rect=candidate.getBoundingClientRect();
   const distance=Math.hypot(event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2);
   if(distance<closest){closest=distance;pin=candidate}
  }
 }
 hjChooseArea(pin.dataset.zone,pin.dataset.hjFocus);
}
function hjZonePicker(){
 const age=ageNow(), side=ST.bm.view;
 const toggles=['front','back'].map(value=>hjToggleTool(t('bm_'+value),side===value,"bmView('"+value+"')",'zone-'+value)).join('');
 const pins=BM_ZONES[side].flatMap(area=>
  hjZonePoints(age,side,area).map(([x,y],i)=>{
   const key='zone-pin-'+area+'-'+i;
   const on=ST.a.includes(area);
   return '<button type="button" class="hj-zone-pin" data-hj-focus="'+key+'" data-zone="'+area+'" aria-label="'+t('a_'+area)+'" aria-pressed="'+on+'" style="--pin-x:'+x/2+'%;--pin-y:'+y/4+'%" onclick="hjChoosePin(event)"><span>'+
    (on?hjIcon('check'):'')+'</span></button>';
  })
 ).join('');
 const buttons=E.a.map(area=>{
  const on=ST.a.includes(area);
  return '<button type="button" class="hj-zone-option'+(area==='other'?' hj-zone-other':'')+'" data-hj-focus="'+area+'" aria-pressed="'+on+'" onclick="hjChooseArea(\''+area+'\',\''+area+'\')"><span class="hj-zone-symbol">'+hjZoneThumbnail(age,area)+'</span><span>'+t('a_'+area)+'</span>'+(on?'<span class="hj-zone-selected">'+hjIcon('check')+'</span>':'')+'</button>';
 }).join('');
 const highlights=BM_ZONES[side].filter(area=>ST.a.includes(area)).map(area=>hjZoneHighlights(age,side,area)).join('');
 const count=ST.a.length;
 const formattedCount=new Intl.NumberFormat(ST.lang==='ar'?'ar-u-nu-arab':'en').format(count);
 return hjCharacterPicker(age)+'<div class="hj-zone-layout"><div class="hj-zone-scene"><div class="hj-zone-switch">'+toggles+'</div>'+
  '<div class="hj-zone-figure"><svg class="hj-zone-art" viewBox="0 0 200 400" aria-hidden="true">'+hjFigureImages(age,side)+highlights+'</svg>'+pins+'</div></div>'+
  '<section class="hj-zone-panel" aria-label="'+hjText('أماكن الإحساس','Places to choose')+'">'+
  '<div class="hj-zone-list">'+buttons+'</div>'+
  '<p class="hj-zone-count" role="status">'+(count?hjIcon('check')+hjText('عدد الأماكن المختارة','Places selected')+' <b>'+formattedCount+'</b>':hjText('يمكنك اختيار أكثر من مكان.','You can pick more than one place.'))+'</p></section></div>'+
  '<aside class="hj-zone-privacy">'+hjIcon('lock')+'<div><b>'+hjText('خصوصيتك مهمة','Your privacy matters')+'</b><p>'+t('bm_priv')+'</p></div></aside>';
}
function hjBodyFigure(age,side,strokes,{mini=false,areas=[],character=feelMirrorCharacter}={}){
 const label=bmEsc(t('bm_fig')+' · '+t('bm_'+side));
 const markers=areas.flatMap(area=>hjZonePoints(age,side,area,character).map(([x,y])=>
  `<circle class="hj-area-halo" cx="${x}" cy="${y}" r="13"/><circle class="hj-area-ring" cx="${x}" cy="${y}" r="7"/>`
 )).join('');
 return '<svg '+(mini?'':'id="bmsvg" tabindex="0" focusable="true"')+' class="hj-figure" viewBox="0 0 200 400" role="img" aria-label="'+label+'">'+
  hjFigureImages(age,side,character)+'<g aria-hidden="true">'+markers+'</g><g '+(mini?'':'id="bmst"')+'>'+strokesSvg(strokes,FIGP[age],'var(--hj-mark)')+'</g>'+
  (mini?'':'<circle id="bmcur" cx="100" cy="200" r="5" fill="none" stroke="var(--hj-deep)" stroke-width="1.5" style="display:none"/>')+'</svg>';
}
function hjMarkCount(bm){
 const marks=bm.front.length+bm.back.length;
 return marks?hjText('العلامات','Marks')+' '+marks:hjText('لا توجد علامات بعد','No marks yet');
}
function hjBody(){
 const bm=ST.bm;
 if(!bm.touched)bm.view=ST.a.length&&ST.a.every(key=>key==='back')?'back':'front';
 const sides=['front','back'].map(side=>hjToggleTool(t('bm_'+side),bm.view===side,"bmView('"+side+"')",side)).join('');
 const tools=['dot','draw'].map(tool=>hjToggleTool(hjIcon(tool)+t('bm_'+tool),bm.tool===tool,"bmTool('"+tool+"')",tool)).join('');
 const areas=ST.a.length?'<div class="hj-map-areas"><b>'+hjText('الأماكن التي اخترتها','Places you chose')+'</b><ul>'+ST.a.map(key=>'<li><span class="hj-zone-symbol">'+hjZoneThumbnail(ageNow(),key)+'</span>'+t('a_'+key)+'</li>').join('')+'</ul></div>':'';
 const guidance=bm.tool==='dot'?hjText('المس المكان على الرسم لتضع نقطة.','Tap a place on the figure to add a dot.'):
  hjText('مرّر إصبعك على الرسم لتحدّد المكان بخط.','Trace the place on the figure with your finger.');
 return '<div class="hj-bodymap"><div class="hj-map-picker"><div><b>'+hjText('أيّ جهة؟','Which side?')+'</b><div class="hj-map-switch">'+sides+'</div></div>'+
  '<div><b>'+hjText('كيف تريد التحديد؟','How would you like to mark it?')+'</b><div class="hj-tools">'+tools+'</div></div></div>'+
  '<div class="hj-map-stage"><p class="hj-map-hint">'+hjIcon(bm.tool)+guidance+'</p><div class="hj-map-portrait">'+
  hjBodyFigure(ageNow(),bm.view,bm[bm.view],{areas:ST.a})+'</div>'+
  '<div class="hj-map-footer"><span class="hj-mark-count" role="status">'+hjMarkCount(bm)+'</span>'+
  '<div class="hj-map-edit">'+hjButton(hjIcon('undo')+t('bm_undo'),'bmUndo()','hj-text')+hjButton(hjIcon('clear')+hjText('مسح الجهة','Clear this side'),'bmClear()','hj-text')+'</div></div>'+
  (bm[bm.view].length>=BM_MAX_STROKES||bmTotal(bm)>=BM_MAX_TOTAL?'<p class="hj-map-limit" role="status">'+t('bm_full')+'</p>':'')+
  '</div><aside class="hj-map-notes">'+areas+'<details><summary>'+hjText('مساعدة في استخدام الخريطة','Help with the map')+'</summary><p>'+t('bm_note')+'</p><p>'+t('bm_kbd')+'</p></details><p>'+t('bm_priv')+'</p></aside></div>';
}
function hjFace(index){
 const palette=['#b9ddbc','#dce2ac','#f3d48d','#efb383','#ea9a88','#e78783'];
 const eyes=index===5?'<path d="m19 27 7 4-7 3m22-7-7 4 7 3"/>':'<circle cx="22" cy="30" r="2" fill="#493d38"/><circle cx="38" cy="30" r="2" fill="#493d38"/>';
 const eyebrows=index<3?'':'<path d="m18 23 8-3m16 3-8-3"/>';
 const mouths=['M21 36Q30 47 39 36','M23 36Q30 42 37 36','M25 39h10','M23 42Q30 35 37 42','M22 44Q30 33 38 44','M21 45Q30 31 39 45'];
 return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="hj-face-fill" cx="30" cy="30" r="23" style="--hj-face-base:'+palette[index]+'" stroke="#483e36" stroke-opacity=".3" stroke-width="1.2"/><circle cx="17" cy="36" r="4" fill="#dc7269" opacity=".4"/><circle cx="43" cy="36" r="4" fill="#dc7269" opacity=".4"/><g fill="none" stroke="#493d38" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+eyes+eyebrows+'<path d="'+mouths[index]+'"/></g></svg>';
}
function hjPain(){
 return '<div class="hj-pain" dir="ltr">'+[0,2,4,6,8,10].map((value,i)=>
  '<button type="button" data-hj-focus="pain'+value+'" aria-pressed="'+(ST.pain===value)+'" aria-label="'+value+' / 10" onclick="ST.pain='+value+';hjRefresh(\'pain'+value+'\')">'+hjFace(i)+'<b>'+value+'</b></button>'
 ).join('')+'</div>'+hjButton(t('fpsn'),"ST.pain='na';hjRefresh('unsure')",ST.pain==='na'?'hj-text active':'hj-text','unsure');
}
function hjReview(){
 const entries=[...ST.a.map(key=>t('a_'+key))];
 if(typeof ST.pain==='number')entries.push(hjText('الألم','Pain')+' '+ST.pain+' / 10');
 if(ST.pain==='na')entries.push(t('fpsn'));
 if(ST.q)entries.push(t('q_'+ST.q));
 entries.push(...ST.s.map(key=>t('s_'+key)),...ST.h.map(key=>t('h_'+key)));
 const bm=packMarks(ageNow(),ST.bm);
 if(!entries.length&&!bm)return '';
 const mini=bm?['front','back'].filter(side=>bm[side].length).map(side=>'<figure>'+
  hjBodyFigure(bm.fig,side,bm[side],{mini:true})+
  '<figcaption>'+t('bm_'+side)+'</figcaption></figure>').join(''):'';
 return '<section class="hj-review"><h3>'+hjIcon('note')+t('hl_prev')+'</h3><ul>'+entries.map(value=>'<li>'+value+'</li>').join('')+'</ul>'+(mini?'<div class="hj-mini">'+mini+'</div>':'')+'</section>';
}
function healthJournalView(){
 const step=ST.step;
 const final=step===6;
 const stageTitles=[
  hjText('أين تشعر بالألم؟','Where does it hurt?'),
  hjText('أشِر إلى المكان','Show us the spot'), ...['hm','q','os','wl'].map(t)
 ];
 const descriptions=[
  hjText('المس دائرة على الرسم أو اختر مكانًا من القائمة.','Tap a circle on the picture or pick a place from the list.'),
  hjText('ضع نقطة أو ارسم خطًّا على المكان.','Put a dot or draw a line where it hurts.'),t('fpsr'),
  hjText('اختر الوصف الأقرب لما تشعر به.','Choose what sounds closest to how it feels.'),
  hjText('يمكنك اختيار أكثر من عرض.','You can choose more than one symptom.'),
  hjText('اختر ما تحتاج إليه، ثم راجع اختياراتك.','Choose what you need, then review your choices.')
 ];
 const forward=(label=t('next'))=>hjButton(label,'hjGo('+(step+1)+')','hj-primary');
 const skip=(label=t('skip'))=>hjButton(label,'hjGo('+(step+1)+')','hj-text');
 const illustration=[null,null,'ache','cramp','tired','help','notebook'][step];
 let content='', actions='';
 switch(step){
  case 0:
   content=hjZonePicker();
   actions=forward()+hjButton(hjIcon('check')+t('hl_ok'),'hlNoPain();document.getElementById(\'hj-title\')?.focus({preventScroll:true})','hj-soft');
   break;
  case 1:
   content=hjBody();
   actions=forward()+skip(t('bm_skip'));
   break;
  case 2:
   content=hjPain();
   actions=forward();
   break;
  case 3:
   content=hjChoices('q',E.q,key=>ST.q===key,key=>"ST.q='"+key+"'",hjArt);
   actions=forward()+skip();
   break;
  case 4:
   content=hjChoices('s',E.s,key=>ST.s.includes(key),key=>"hjSymptom('"+key+"')",key=>hjArt(key==='other'?'ns':key));
   actions=forward()+skip();
   break;
  case 5:
   content=hjChoices('h',E.h,key=>ST.h.includes(key),key=>"tg(ST.h,'"+key+"')",key=>hjArt(key==='rest'?'sleep':key))+hjReview();
   actions=hjButton(t('sendb'),'sendSym();document.getElementById(\'hj-title\')?.focus({preventScroll:true})','hj-primary');
   break;
  default:
   content=hjReview();
   actions=hjButton(t('home'),"go('home')",'hj-primary')+hjButton(t('n_f'),"go('feel')",'hj-soft');
 }
 if(step>0&&!final)actions=hjButton(hjText('السابق','Previous'),"hjGo("+(step-1)+")",'hj-soft step-previous')+actions;
 const progress=HJ_TABS.map(([ar,en],i)=>{
  const label=hjText(ar,en);
  const icon=i<step?hjIcon('check'):i+1;
  return `<li class="${i<step?'done':i===step?'current':''}" style="padding:0">
    <button type="button" data-hj-step="${i}" aria-label="${i+1}. ${label}" ${i===step?'aria-current="step"':''}
      onclick="hjJump(${i})" style="display:flex;align-items:center;justify-content:center;gap:4px;width:100%;min-width:0;min-height:44px;font:inherit;color:inherit;cursor:pointer;padding:2px;border-radius:inherit;background:transparent;border:0;box-shadow:none">
      <span aria-hidden="true">${icon}</span><b>${label}</b>
    </button></li>`;
 }).join('');
 const safety='<aside class="hj-safety">'+hjIcon('alert')+'<div><b>'+hjText('إذا كنت تحتاج مساعدة الآن','If you need help now')+'</b><p>'+t('safe')+'</p></div></aside>';
 return '<section class="health-journal" data-health-step="'+step+'" data-health-age="'+ageNow()+'"><div class="hj-top">'+
  siteBack(step>0?(final?"go('home')":"hjGo("+(step-1)+")"):"go('home')",'','hj-back')+
  '<span class="hj-brand">'+hjIcon('note')+t('n_h')+'</span>'+
  (mmCan()?'<button type="button" class="hj-button hj-audio" aria-pressed="'+!!ST.maud+'" aria-label="'+t('mm_audon')+'" onclick="hlAudT()">'+hjIcon('audio')+'</button>':'<span aria-hidden="true"></span>')+
  '</div><div class="hj-quick-needs">'+quickNeedsButton()+'</div><ol class="hj-progress" aria-label="'+hjText('خطوات صحتي','My Health steps')+'">'+progress+'</ol>'+
  '<div class="hj-layout">'+(step<2?'':'<div class="hj-illustration"><div class="hj-drawing">'+hjArt(illustration)+'</div>'+
  '<div class="hj-art-caption"><strong>'+hjText('دفتر العناية','My care journal')+'</strong><span>'+
  (final?hjText('تمت المشاركة','Shared'):hjText('خطوة ','Step ')+'<bdi dir="ltr">'+(step+1)+' / 6</bdi>')+'</span></div></div>')+
  '<div class="hj-page"><div class="hj-heading"><h1 id="hj-title" tabindex="-1">'+(final?hjText('شكرًا لأنك أخبرتنا كيف حالك','Thank you for telling us how you feel'):stageTitles[step])+'</h1><p>'+(final?t('saved'):descriptions[step])+'</p></div>'+
  hjSafetyNow()+content+'<div class="hj-actions">'+actions+'</div></div></div>'+
  ([0,1,6].includes(step)?safety:'')+'</section>';
}
