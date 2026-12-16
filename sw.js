/* UNS service worker: network-first, so a new upload always shows up right away when online;
   the cached copy is used only when the device is offline. Only same-origin GET files are cached
   (never Supabase or any other site, never account data). Bump V to clear old caches. */
const V = 'uns-family-journey-v41';
const CORE = ['family-art/window.webp', 'family-daily.js', 'family-garden.js', 'family-garden.css', 'home-garden.js', 'home-garden.css', 'garden-kid-settings.js', 'garden-kid-settings.css', 'garden-workspaces.js', 'garden-workspaces.css', 'nurse-desk.js?v=4', 'nurse-desk.css?v=2', 'report-answers.js', 'companion-hop.css', 'companion-hop.js', 'companion-studio.css?v=4', 'companion-studio.js?v=6', 'companion.js?v=3', 'happy-island.css', 'happy-island.js', 'people-room.css', 'people-room.js', 'wish-post.css', 'wish-post.js', 'daily-garden.css', 'daily-garden.js', 'health-journal.css', 'health-journal.js', 'feel-mirror.css', 'feel-needs.css', 'feel-needs.js', 'feel-breathing.css', 'feel-breathing.js', './', 'index.html', 'app.html', 'theme.css', 'theme.js', 'soft.css', 'personalize.css', 'personalize.js',
  'pet-homes.js', 'pet-room-motion.js', 'habitat.js',
  'pet-homes.css', 'pet-room-motion.css', 'habitat.css', 'reactions.css',
  'bedtime.css', 'care-polish.css', 'bowl-shower.css', 'play-meal.css',
  'catalog.js', 'companion.js', 'bodymap.js', 'supabase.js', 'config.js', 'pwa.js', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png', 'draw-art/studio.webp',
  'story-art/nour-star.webp', 'story-art/sami-pillow.webp', 'story-art/maya-window.webp', 'story-art/yazan-card.webp', 'story-art/leila-colors.webp', 'story-art/rana-letter.webp', 'story-art/salma-space.webp', 'story-art/jad-poster.webp', 'story-art/dana-voice.webp'];
const PUZZLE_ART = ['orchard', 'lighthouse', 'rain', 'balloon', 'library', 'camp', 'bakery', 'coral', 'snow', 'train',
  'racetrack', 'flower-cart', 'construction', 'city-bus', 'color-bakery', 'marina', 'rocket', 'sunflowers', 'ice-cream', 'sky-balloons']
  .flatMap(id => [`puzzle-art/${id}.webp`, `puzzle-art/${id}-thumb.webp`]);
const MATCH_ART = ['street','garden','studio','beach','station','greenhouse','trail','picnic'].map(id => `match-art/${id}.webp`);
const STORY_SCENES = {
  'nour-star': ["opening", "talk", "point", "mum", "nurse", "picture"],
  'sami-pillow': ["soft", "book", "quiet", "voice", "page"],
  'maya-window': ["window", "book", "bird", "together", "picture"],
  'yazan-card': ["write", "ask", "help", "written", "steps", "together"],
  'leila-colors': ["rest", "change", "talk", "later", "team", "cloud"],
  'rana-letter': ["draw", "note", "wait", "art", "hello", "later"],
  'salma-space': ["private", "short", "pause", "listen", "boundary", "later"],
  'jad-poster': ["opening", "roles", "smaller", "rest", "shared", "simple", "later"],
  'dana-voice': ["speak", "write", "support", "signal", "clear", "ally"],
};
const STORY_ART = Object.entries(STORY_SCENES).flatMap(([story, scenes]) =>
  scenes.map(scene => `story-art/${story}/${scene}.webp`));
const DRAW_ART = ['pencil','marker','water','crayon','neon','stamp','eraser'].map(tool => `draw-art/${tool}.webp`);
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
const HEALTH_ART = [
  ...['ache','appetite','breath','burn','cramp','dizzy','help','nausea','notebook','ns','nurse','parent','sharp','sleep','tingle','tired']
    .map(key => `health-art/${key}.webp`),
  ...['7-8','9-10','11-12'].flatMap(age => ['boy','girl'].flatMap(character =>
    ['portrait','front','front-clothes','back','back-clothes'].map(pose => `health-art/map-${age}-${character}-${pose}.webp`)))
];
const WISH_ART = [
  'wish-art/ask.webp', 'wish-art/draw.webp', 'wish-art/mailbox-color.webp',
  'wish-art/mailbox.webp', 'wish-art/music.webp', 'wish-art/post-mailbox.webp',
  'wish-art/post-scarf.webp', 'wish-art/post.webp', 'wish-art/story.webp',
  'wish-art/time.webp', 'wish-art/uns-scarf.webp', 'wish-art/uns.webp',
  'wish-art/write.webp'
];
const DAILY_ART = [
  'daily-art/book.webp', 'daily-art/garden.webp', 'daily-art/mirror.webp',
  'daily-art/move.webp', 'daily-art/planner.webp', 'daily-art/puzzle.webp',
  'daily-art/talk.webp'
];
const PEOPLE_ART = [
  'reading-letter',
  'bro', 'cabin-summer-day', 'cabin-summer-night', 'cabin-winter-day', 'cabin-winter-night', 'color', 'dad', 'fr',
  'gma', 'gpa', 'letters', 'living-room', 'mom', 'music', 'nur', 'oth',
  'play', 'read', 'rel', 'self', 'sis', 'talk', 'tch', 'treehouse'
].map(name => `people-art/${name}.webp`);
const HAPPY_ART = ['book', 'bubbles', 'colour', 'easel', 'island', 'memory', 'pieces', 'rocket'].map(name => `happy-art/${name}.webp`);
const COMPANION_TYPES = ['star', 'fox', 'bunny', 'bear', 'owl', 'cloud', 'butterfly', 'whale', 'dino', 'robot'];
const COMPANION_UPDATED_COLOURS = ['star', 'fox', 'dino'];
const COMPANION_ART = [
  'buddy-art/studio.webp',
  ...COMPANION_TYPES.flatMap(type => [
    `buddy-art/${type}.webp`,
    ...[0, 1, 2].flatMap(colour => {
      const suffix = colour ? `-color-${colour}` : '';
      const revision = colour === 1 && COMPANION_UPDATED_COLOURS.includes(type) ? '-v2' : '';
      const outfits = [1, 2].map(outfit => `buddy-art/wardrobe/${type}-outfit-${outfit}${suffix}${revision}.webp`);
      return colour ? [`buddy-art/wardrobe/${type}${suffix}${revision}.webp`, ...outfits] : outfits;
    })
  ])
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled([...CORE, ...COMPANION_ART, ...HAPPY_ART, ...PEOPLE_ART, ...WISH_ART, ...DAILY_ART, ...HEALTH_ART, ...STORY_ART, ...PUZZLE_ART, ...MATCH_ART, ...STAR_ART, ...DRAW_ART, ...STICKER_ART, ...MEMORY_ART, ...COLOR_ART].map(u => c.add(u)))).then(() => self.skipWaiting()));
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
