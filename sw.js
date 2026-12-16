/**
 * Service worker: l'app deve funzionare offline, anche in metropolitana.
 *
 * Strategia network-first per i file dell'app: con la rete si prende sempre la
 * versione pubblicata, così domande e funzioni nuove compaiono alla prima
 * apertura; senza rete, o se la rete non risponde entro pochi secondi, si serve
 * la copia in cache. Con stale-while-revalidate l'aggiornamento arrivava solo
 * all'apertura successiva, e su iPhone un'app "riaperta" spesso non viene
 * nemmeno ricaricata: le novità restavano invisibili.
 *
 * Le icone restano cache-first: non cambiano mai e non vale la pena
 * rifetcharle a ogni avvio.
 */
var CACHE = 'ecba-trainer-v8';
// Oltre questo tempo una rete lenta lascia il posto alla copia in cache.
var NETWORK_TIMEOUT = 3000;

var ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/engine.js',
  './js/storage.js',
  './data/blueprint.js',
  './data/questions.js',
  './data/exam-questions.js',
  './data/topics.js',
  // La mappa concettuale: le due versioni impaginate e i loro font. I PDF non
  // sono qui, per non scaricare quasi un megabyte a ogni installazione: entrano in
  // cache la prima volta che si aprono.
  './data/concept-map/it.html',
  './data/concept-map/en.html',
  './data/concept-map/fonts.css',
  './data/concept-map/fonts/inter-400.woff2',
  './data/concept-map/fonts/inter-600.woff2',
  './data/concept-map/fonts/inter-700.woff2',
  './data/concept-map/fonts/inter-800.woff2',
  // I riassunti di studio, con il capitolo dei punti deboli. I documenti Word,
  // come i PDF della mappa, entrano in cache solo quando si aprono.
  './data/summaries/it.html',
  './data/summaries/en.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      // cache: 'reload' scavalca la cache HTTP del browser: la copia salvata è
      // quella appena pubblicata, non una rimasta in memoria per qualche minuto.
      .then(function (cache) {
        return cache.addAll(ASSETS.map(function (url) { return new Request(url, { cache: 'reload' }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (k) {
          return k === CACHE ? null : caches.delete(k);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isIcon(url) {
  return url.indexOf('/icons/') !== -1;
}

function store(request, response) {
  // Si salvano solo risposte valide dello stesso origine.
  if (response.ok && response.type === 'basic') {
    var copy = response.clone();
    caches.open(CACHE).then(function (c) { c.put(request, copy); });
  }
  return response;
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  if (isIcon(request.url)) {
    event.respondWith(caches.match(request).then(function (hit) {
      return hit || fetch(request).then(function (res) { return store(request, res); });
    }));
    return;
  }

  event.respondWith(new Promise(function (resolve, reject) {
    var done = false;
    var finish = function (response) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(response);
    };
    var fallback = function () {
      return caches.match(request).then(function (hit) {
        if (hit) return hit;
        // Navigazione offline verso una pagina non in cache: serve l'app shell.
        if (request.mode === 'navigate') return caches.match('./index.html');
        return null;
      });
    };
    // Rete lenta: se c'è una copia in cache, si usa quella.
    var timer = setTimeout(function () {
      fallback().then(function (hit) { if (hit) finish(hit); });
    }, NETWORK_TIMEOUT);

    fetch(request)
      .then(function (res) { finish(store(request, res)); })
      .catch(function () {
        fallback().then(function (hit) {
          if (hit) finish(hit);
          else if (!done) { done = true; clearTimeout(timer); reject(new Error('offline')); }
        });
      });
  }));
});
