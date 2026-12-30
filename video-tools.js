/* Shared by the parent shelf, player, private review and team inbox. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src || document.baseURI);
  const preview = location.hostname.endsWith('--preview.chatgpt.site') ||
    ['localhost', '127.0.0.1'].includes(location.hostname);
  const live = location.origin === 'https://uns-1.github.io' && location.pathname.startsWith('/UNS/');
  const assets = new Map((window.UNS_POLISH_CATALOG || []).map(f => [f.id, f.title]));
  const guides = { child:'تعرّف على أُنس', family:'كيف أساند طفلي مع أُنس؟', nurse:'دليل الكادر الصحي' };
  for (const [key,title] of Object.entries(guides)) assets.set('guide-'+key,[title]);
  const icon = '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
  const dots = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  const safe = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function link(id,lang,path,label) {
    if(!assets.has(id)||!['ar','en'].includes(lang)||!path)return '';
    const url=new URL(path,document.baseURI);
    if(url.origin!==location.origin || !url.pathname.endsWith('.mp4'))return '';
    if(preview && !id.startsWith('guide-') && url.pathname.includes('/video-review/studio/')){
      url.href=new URL('video-downloads/'+lang+'/'+id+'.mp4',base).href;
    }
    return '<a class="uns-film-file" href="'+safe(url.href)+'" download="UNS-'+id+'-'+lang+'.mp4" data-video-file="'+id+'" data-file-lang="'+lang+'">'+icon+'<span>'+safe(label||(lang==='ar'?'تحميل الفيديو':'Download video'))+'</span></a>';
  }
  function menu(id,title,html,lang='ar'){
    if(!html)return '';
    const label=(lang==='en'?'Video options':'خيارات الفيديو')+' · '+title;
    return '<details class="uns-movie-menu" dir="'+langDir(lang)+'"><summary aria-label="'+safe(label)+'">'+dots+'</summary><div>'+html+'</div></details>';
  }
  function langDir(l){return l==='en'?'ltr':'rtl'}
  async function record(id,lang,kind) {
    if(!assets.has(id)||!['ar','en'].includes(lang)||!['view','download'].includes(kind))return;
    const body=JSON.stringify({film_id:id,film_lang:lang,event_kind:kind});
    const options={method:'POST',body,headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true};
    try {
      if(preview)await fetch(new URL('api/video-event',base),options);
      else if(live&&!navigator.webdriver&&!window.unsFamilyDemo&&new URLSearchParams(location.search).get('familyDemo')!=='1'){
        const c=[window.UNS_CONFIG,window.UNS_MAIL_CONFIG].find(config=>config?.url&&config.key);
        if(!c?.url||!c.key)return;
        options.headers.apikey=c.key;
        await fetch(new URL('/rest/v1/rpc/uns_record_video_event',c.url),options);
      }
    } catch { /* An unavailable counter must never interrupt playback. */ }
  }
  async function summary(db){
    if(!preview)return db.rpc('uns_team_video_summary');
    const {data:{session},error}=await db.auth.getSession();
    if(error)return {error};
    if(!session)return {error:{code:'42501'}};
    const response=await fetch(new URL('api/video-summary',base),{method:'POST',body:'{}',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!response.ok)return {error:{code:[401,403].includes(response.status)?'42501':'unavailable'}};
    return {data:await response.json()};
  }
  // A pause, seek, chapter jump or transient buffering can each emit playing again.
  const seen=new WeakSet();
  function countPlayback(event){
    const v=event.target;
    if(!(v instanceof HTMLVideoElement)||!v.dataset.movie||v.paused||seen.has(v)||v.closest('.compare'))return;
    seen.add(v);
    record(v.dataset.movie,v.dataset.movieLang||document.documentElement.lang,'view');
  }
  document.addEventListener('playing',countPlayback,true);
  document.addEventListener('timeupdate',event=>{
    if(event.target.currentTime>.25)countPlayback(event);
  },true);
  document.addEventListener('ended',event=>seen.delete(event.target),true);
  document.addEventListener('click',e=>{
    const file=e.target.closest?.('a[data-video-file][download]');
    if(file&&!e.defaultPrevented){
      record(file.dataset.videoFile,file.dataset.fileLang,'download');
      const panel=file.closest('details');
      if(panel){panel.open=false;panel.querySelector('summary').focus({preventScroll:true})}
    }
    for(const node of document.querySelectorAll('.uns-movie-menu[open]'))if(!node.contains(e.target))node.open=false;
  });
  document.addEventListener('toggle',e=>{
    const menu=e.target;
    if(!menu.matches?.('.film-options[open],.uns-movie-menu[open]'))return;
    const popup=menu.querySelector('div');
    if(popup && popup.getBoundingClientRect().bottom>innerHeight-12)popup.scrollIntoView({block:'nearest',behavior:'instant'});
  },true);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const open=document.querySelector('.uns-movie-menu[open]');
    if(open){e.preventDefault();open.open=false;open.querySelector('summary').focus({preventScroll:true})}
  },true);
  window.UNSVideo={assets,menu,link,record,summary,preview};
})();
