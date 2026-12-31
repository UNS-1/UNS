/* Cache the welcome shell first. Other pages and art are cached only when used. */
const V='uns-family39-v53';
const CORE=[
 './approved-library.css?build=1','./approved-library.js?build=1','./hospital-library.js?build=approved-library1','./hospital-films.js?build=approved-library1',
 './world-colours.css?v=1','./index.html','./welcome.js?build=logo3','./welcome.css?build=clarity1','./welcome-art/gateway-mobile.webp',
 './welcome-art/gateway.webp','./site-back.css','./site-back.js','./theme.css?build=theme-menu1','./theme.js?build=theme-menu1',
 './home-garden.css?build=help-cards1','./home-garden.js?build=help-cards1','./fonts/fonts.css','./onboarding.js?build=closet2','./onboarding.css?build=20261216b',
 './site-navigation.js?build=library-return5','./site-navigation.css?build=20261216b','./wide-layout.css?build=games3','./readable-site.css?build=clarity1','./desktop-comfort.css?build=daily-width1','./room-scale.css?build=games3',
 './device-progress.js?build=cabin1','./people-room.js?build=cabinlayout1','./people-room.css?build=clarity1',
 './daily-garden.js?build=shared-tasks1','./family-daily.js?build=shared-tasks2','./catalog.js?build=20261216b'
];
const scope=new URL(self.registration.scope);
const welcome=new URL('index.html',scope).href;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(V).then(cache=>Promise.allSettled(CORE.map(url=>cache.add(url)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(key=>(key.startsWith('uns-visual-identity-')||key==='uns-family-journey-v41'||key==='uns-review37-v47'||key==='uns-guardian38-v48'||key==='uns-family39-v49'||key==='uns-family39-v50'||key==='uns-family39-v51'||key==='uns-family39-v52')&&key!==V).map(key=>caches.delete(key))
 )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative=url.pathname.slice(scope.pathname.length);
 if(request.headers.has('Range')||relative.startsWith('orientation/')||relative.startsWith('video-review/')||relative.startsWith('hospital-video/')||
  ['app.html','recovery.html','inbox.html','feedback.html'].includes(relative)||relative==='config.js'||relative.startsWith('auth/')||relative.startsWith('rest/'))return;
 event.respondWith(caches.open(V).then(async cache=>{
  try{
   const revalidate=request.mode==='navigate'||(/\.(?:js|css)$/.test(url.pathname)&&!url.searchParams.has('build'));
   const response=await fetch(request,revalidate?{cache:'no-cache'}:undefined);
   if(response.status===200){
    event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
   }
   return response;
  }catch{
   const cached=await cache.match(request);
   if(cached)return cached;
   if(request.mode==='navigate')return (await cache.match(welcome))||Response.error();
   return Response.error();
  }
 }));
});
