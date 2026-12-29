/* Serve exactly the same bilingual files and chapter times as the review gallery. */
const UNS_CORE_FILMS=[];
const UNS_CORE_BY_ID=new Map();
const currentLibrary=window.UNS_POLISH_CATALOG;
const UNS_APPROVED_FEELINGS=currentLibrary.filter(m=>m.group==='feelings');
const UNS_APPROVED_FEELINGS_BY_ID=new Map(UNS_APPROVED_FEELINGS.map(m=>[m.id,m]));
const unsHealthPaths={};
for (const movie of currentLibrary) {
 const dir='video-review/comfort/';
 const {id,title,chapters,seconds,group,minAge}=movie;
 const cached=hospitalMovie(id);
 const entry={id,title,chapters,seconds,group,minAge,ask:movie.ask,poster:dir+movie.poster};
 if(cached)Object.assign(cached,entry);else HOSPITAL_MOVIES.push(entry);
 unsHealthPaths[id]={ar:dir+movie.new.ar,en:dir+movie.new.en};
 hospitalSeconds[id]=seconds;
 quickScenes[id]=chapters;
 hospitalCues[id]=chapters.map(([t,ar,en])=>[t,[ar,'',en,'']]);
}
hospitalFilmPath=movie=>unsHealthPaths[movie.id]?.[ST.lang==='en'?'en':'ar']||'';
const unsOriginalHospitalVideo=hospitalVideo;
hospitalVideo=function(movie){
 const question=movie.ask?`<details class="film-guide film-reflect"><summary>${studioWords('سؤال من أُنس إن أحببت','An optional question from Uns')}</summary><p style="padding:0 16px 16px">${esc(studioWords(...movie.ask))}</p></details>`:'';
 if(!UNS_APPROVED_FEELINGS_BY_ID.has(movie.id)){
 const film=unsOriginalHospitalVideo(movie).replace('المكتبة العلمية','مكتبة أُنس').replace('Science Library','UNS Library').replace(/<details class="film-guide film-reflect">[\s\S]*?<\/details>/,question);
 return movie.id==='xray'?film.replace('<nav class="scan-links"',unsScanPicker()+'<nav class="scan-links"'):film;
 }
 const w=studioWords,title=esc(w(...movie.title));
 return `<section class="hospital-watch" aria-labelledby="hospital-movie-title">${siteBack('hospitalReturn()')}${filmHeading(movie,title)}
 <div class="hospital-player"><div class="hospital-frame"><video controlslist="nodownload" data-movie-lang="${ST.lang}" id="hospital-player" data-movie="${movie.id}" width="1280" height="920" controls playsinline preload="metadata" poster="${hospitalPoster(movie)}" src="${hospitalFilmPath(movie)}" aria-label="${title}"></video></div>
 <nav class="scan-links" aria-label="${w('انتقل إلى مشهد','Jump to a scene')}">${movie.chapters.map(([sec,ar,en])=>`<button type="button" data-at="${sec}" onclick="hospitalChapter(${sec})">${esc(w(ar,en))}</button>`).join('')}</nav>${question}
 </div></section>`;
};
function unsLibraryNeed(){ST.unsLibraryNeed='all';R()}
function unsCoreCard(movie){return hospitalTile(movie)}
hospitalShelf=function(parent=false){
 if(!parent||ST.view!=='care'||ST.ct!=='acd'||!linkedFamilyPatient())return '';
 const w=studioWords;
 const groups=[['feelings','مشاعري ومساندتي','My feelings and support'],['body','كيف يعمل جسمي؟','How my body works'],['hospital','رحلتي في المستشفى','My hospital journey'],['habits','عاداتي كل يوم','Everyday habits']];
 return `<section class="hospital-shelf core-library" aria-labelledby="hospital-title">
 <header class="core-library-intro"><div><span class="core-eyebrow">${w('مكتبة أُنس','UNS Video Library')}</span><h2 id="hospital-title">${w('نكتشف ونعبّر مع أُنس','Explore and express with UNS')}</h2><p>${w('نفهم أجسامنا، نتعرّف إلى المستشفى ونعبّر عن مشاعرنا. اختاروا مع طفلكم ما يناسب رغبته وطاقته.','Understand our bodies, get to know the hospital and express our feelings. Choose together, following your child’s interests and energy.')}</p></div><img src="buddy-art/star.webp" alt="" width="150" height="150"></header>
 ${groups.map(([group,ar,en])=>`<section class="hospital-collection" data-group="${group}"><h3>${w(ar,en)}</h3><div class="hospital-grid">${HOSPITAL_MOVIES.filter(m=>m.group===group).map(unsCoreCard).join('')}</div></section>`).join('')}
 </section>`;
};

function unsScanPicker(){
 const w=studioWords;
 return '<div class="uns-scans"><strong>'+w('شاهد جهازي فقط','Watch just my scan')+'</strong>'+
 [[8,28,'الأشعة السينية','X-ray'],[28,43,'السونار','Ultrasound'],[43,58,'التصوير الطبقي','CT'],[58,82,'الرنين','MRI'],[0,0,'الكل','All scans']].map(([start,end,ar,en])=>'<button aria-pressed="'+(!end)+'" type="button" onclick="unsPlayScan(this,'+start+','+end+')">'+w(ar,en)+'</button>').join('')+'</div>';
}
function unsPlayScan(btn,from,until){
 const v=document.getElementById('hospital-player');
 if(!v)return;
 v.unsStopScan?.();
 const buttons=btn.parentElement.querySelectorAll('button');
 for(const b of buttons)b.setAttribute('aria-pressed',b===btn);
 hospitalChapter(from);
 if(!until)return;
 let frame,done=false;
 const controller=new AbortController(), opts={signal:controller.signal};
 function stop(){
  cancelAnimationFrame(frame);controller.abort();
  for(const b of buttons)b.setAttribute('aria-pressed',b===buttons[buttons.length-1]);
  v.unsStopScan=null;
 }
 v.unsStopScan=stop;
 function tick(){
  cancelAnimationFrame(frame);
  if(!v.isConnected)return stop();
  if(v.paused||v.seeking)return;
  if(v.currentTime>=until-.075){done=true;v.pause();return}
  frame=requestAnimationFrame(tick);
 }
 v.addEventListener('play',()=>{if(done){done=false;v.currentTime=from}tick()},opts);
 v.addEventListener('seeking',()=>{done=false;if(v.currentTime<from-.1||v.currentTime>=until)stop()},opts);
 v.addEventListener('seeked',tick,opts);
 tick();
}

// Direct-source films use native playback and do not call hospitalStart.
document.addEventListener('ended', event => {
 const player = event.target;
 if(player.id !== 'hospital-player' || !player.isConnected ||
    !UNS_APPROVED_FEELINGS_BY_ID.has(player.dataset.movie)) return;
 const box = player.closest('.hospital-player');
 const reflection = box?.querySelector('.film-reflect');
 if(reflection) reflection.open = true;
 if(ST.view !== 'acad' || ST.hospitalReturn !== 'daily' || ST.lb !== player.dataset.movie) return;
 const task = 'lib:' + ST.lb;
 dtEnsure();
 if(!D.dt.ids.includes(task) || D.dt.d.includes(task)) return;
 dtMark(task,1,false);
 if(box){
  const status = document.createElement('p');
  status.setAttribute('role','status');
  status.textContent = studioWords('✓ اكتملت مهمة الفيديو','✓ Video task complete');
  box.append(status);
 }
},true);
