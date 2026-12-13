// Crown & Citadel — Offline PWA Service Worker (Phase 8.2)
// Compatible with GitHub Pages subpath hosting (base: './').

const CACHE_VERSION = 'v10.0.0';
const SHELL_CACHE = `crown-citadel-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `crown-citadel-runtime-${CACHE_VERSION}`;
const AUDIO_CACHE = `crown-citadel-audio-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './title-keyart.jpg',
];

const AUDIO_EXT_RE = /\.(mp3|ogg|wav|m4a)(\?.*)?$/i;
const STATIC_ASSET_RE = /\.(js|css|svg|png|jpg|jpeg|webp|woff2?)(\?.*)?$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, RUNTIME_CACHE, AUDIO_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('crown-citadel-') && !keep.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 1. HTML navigations: network-first, fall back to cached shell offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // 2. Audio tracks: cache-first for full 200 responses (skip 206 partial range caching)
  if (AUDIO_EXT_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.status === 200 && !request.headers.has('range')) {
              cache.put(request, response.clone());
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // 3. JS/CSS chunks, sprites, portraits, theater maps: stale-while-revalidate
  if (STATIC_ASSET_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const networkPromise = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      )
    );
  }
});
