/* Psyche v32 — offline-first service worker
   FIX: v28 was cache-first for ALL files, so deployed updates never reached
   returning users without manually clearing site data. v32 is network-first
   for code (always fresh when online, cache fallback when offline) and
   cache-first only for immutable assets (icons). */
const CACHE = 'psyche-v45-1';
const CODE = ['./', './index.html', './app.js', './cloud.js', './config.js', './r.html', './manifest.webmanifest'];
const STATIC = ['./icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CODE.concat(STATIC))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // never intercept Supabase / CDN

  const isStatic = STATIC.some((s) => url.pathname.endsWith(s.slice(1)));

  if (isStatic) {
    // cache-first: icons never change
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => { try { c.put(e.request, copy); } catch (x) {} });
      return res;
    })));
    return;
  }

  // network-first: code is always fresh when online; cache serves offline
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => { try { c.put(e.request, copy); } catch (x) {} });
      return res;
    }).catch(() =>
      caches.match(e.request).then((hit) => hit || caches.match('./index.html'))
    )
  );
});
