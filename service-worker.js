'use strict';

const version = '__BUILD_VERSION__';
const cachePrefix = 'training-journal-' + self.registration.scope + '-';
const cacheName = cachePrefix + version;
const assets = ['index.html','app.js','app-update.js','styles.css','favicon.svg','cloud.bundle.js'];
const assetUrls = assets.map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assetUrls.map(url => new Request(url, {cache:'reload'})))));
});

self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin) return;
  const navigation = event.request.mode === 'navigate' && url.pathname === scope.pathname;
  const assetUrl = url.origin + url.pathname;
  if (!navigation && !assetUrls.includes(assetUrl)) return;
  const fallback = navigation ? assetUrls[0] : assetUrl;
  event.respondWith(fetch(event.request).catch(() => caches.open(cacheName).then(cache => cache.match(fallback))));
});
