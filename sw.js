'use strict';
/* FitParceiro — service worker: cache-first para funcionar 100% offline
   depois do primeiro acesso. */
const CACHE = 'fitparceiro-v1';
const ARQUIVOS = [
  '.',
  'index.html',
  'manifest.webmanifest',
  'icons/icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(
        nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(emCache => {
      const rede = fetch(event.request).then(resposta => {
        if (resposta && resposta.ok) {
          const copia = resposta.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copia));
        }
        return resposta;
      }).catch(() => emCache);
      // Cache primeiro (offline instantâneo), rede atualiza em segundo plano.
      return emCache || rede;
    })
  );
});
