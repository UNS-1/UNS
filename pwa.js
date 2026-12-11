/* Install-as-app helper: registers the service worker and remembers the browser's install prompt. */
(function () {
  var P = window.PWA = { ev: null, ios: /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream,
    standalone: (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true };
  function again() { try { if (typeof R === 'function' && typeof ST !== 'undefined' && ST.view === 'landing') R(); } catch (e) {} }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); P.ev = e; again(); });
  addEventListener('appinstalled', function () { P.ev = null; P.standalone = true; again(); });
  P.install = function () { if (!P.ev) return; P.ev.prompt(); P.ev.userChoice.then(function () { P.ev = null; again(); }, function () {}); };
})();
