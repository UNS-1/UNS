/* UNS service worker: network-first, so a new upload always shows up right away when online;
   the cached copy is used only when the device is offline. Only same-origin GET files are cached
   (never Supabase or any other site, never account data). Bump V to clear old caches. */
const V = 'uns-match-puzzle-v28';
const CORE = ['./', 'index.html', 'app.html', 'theme.css', 'theme.js', 'soft.css', 'personalize.css', 'personalize.js',
  'catalog.js', 'companion.js', 'bodymap.js', 'supabase.js', 'config.js', 'pwa.js', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png'];
const PUZZLE_ART = ['orchard', 'lighthouse', 'rain', 'balloon', 'library', 'camp', 'bakery', 'coral', 'snow', 'train',
  'racetrack', 'flower-cart', 'construction', 'city-bus', 'color-bakery', 'marina', 'rocket', 'sunflowers', 'ice-cream', 'sky-balloons']
  .flatMap(id => [`puzzle-art/${id}.webp`, `puzzle-art/${id}-thumb.webp`]);
const MATCH_ART = ['street','garden','studio','beach','station','greenhouse','trail','picnic'].map(id => `match-art/${id}.webp`);
const STICKER_ART = [['c',16],['r',12],['e',8],['l',4],['sp',5]]
  .flatMap(([prefix,count]) => Array.from({length:count},(_,i) => `sticker-art/${prefix}${i+1}.webp`));
const STAR_ART = [...['moon','mars','saturn','nebula','castle'].map(id => `star-art/world-${id}.webp`),
  ...['rocket','octo','crab','puffy','boo','dino'].map(id => `star-art/sprite-${id}.webp`)];
const MEMORY_ART = ['race-car','sunflower','rocket','cupcake','balloon','watering-can','fox','sailboat',
  'camera','butterfly','ice-cream','kite','train','cactus','umbrella','teapot'].map(id => `memory-art/${id}.webp`);
const COLOR_ART = ['race-car', 'city-bus', 'steam-train', 'bicycle', 'sailboat', 'roses', 'sunflower', 'cactus',
  'watering-can', 'butterfly', 'cupcake', 'ice-cream', 'fruits', 'tea', 'croissant', 'rocket',
  'balloon', 'castle', 'kite', 'lighthouse', 'backpack', 'rain-boots', 'pencils', 'guitar',
  'camera']
  .flatMap(id => [`color-art/${id}.webp`, `color-art/${id}-regions.png`]);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled([...CORE, ...PUZZLE_ART, ...MATCH_ART, ...STAR_ART, ...STICKER_ART, ...MEMORY_ART, ...COLOR_ART].map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' }))
      .then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('index.html')))
  );
});
