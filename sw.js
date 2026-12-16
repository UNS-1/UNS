/* Cache the welcome shell first. Other pages and art are cached only when used. */
const V='uns-visual-identity-v2';
const CORE=[
 './index.html','./welcome.js','./welcome.css','./welcome-art/gateway-mobile.webp',
 './welcome-art/gateway.webp','./site-back.css','./site-back.js','./theme.css','./theme.js',
 './home-garden.css','./home-garden.js','./fonts/fonts.css','./onboarding.js','./onboarding.css',
 './site-navigation.js','./site-navigation.css'
];
const scope=new URL(self.registration.scope);
const welcome=new URL('index.html',scope).href;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(V).then(cache=>Promise.allSettled(CORE.map(url=>cache.add(url)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(key=>(key.startsWith('uns-visual-identity-')||key==='uns-family-journey-v41')&&key!==V).map(key=>caches.delete(key))
 )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative=url.pathname.slice(scope.pathname.length);
 if(request.headers.has('Range')||relative.startsWith('hospital-video/')||
  relative==='app.html'||relative==='config.js'||relative.startsWith('auth/')||relative.startsWith('rest/'))return;
 event.respondWith(caches.open(V).then(async cache=>{
  try{
   const response=await fetch(request);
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
