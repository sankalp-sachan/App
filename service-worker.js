
const CACHE_NAME = 'portfolio-cache-v1';
const URLs_TO_CACHE = [
  "Portfolio/index.html",
  "Portfolio/script.js",
  "Portfolio/style.css",
  "Portfolio/.vscode/settings.json",
  "Portfolio/Assets/Education Image/CSJMU.jpg",
  "Portfolio/Assets/Education Image/Durgaprasad Vidyaniketan.jpg",
  "Portfolio/Assets/My-Photots/Background.jpg",
  "Portfolio/Assets/My-Photots/Photo.jpg",
  "Portfolio/Assets/My-Photots/Sankalp.jpg",
  "Portfolio/Assets/Project/Amazon.png",
  "Portfolio/Assets/Project/Calculator.png",
  "Portfolio/Assets/Project/Clock.png",
  "Portfolio/Assets/Project/E-Comeerce Website.png",
  "Portfolio/Assets/Project/Guess-the-word.png",
  "Portfolio/Assets/Project/Netflix.jpg",
  "Portfolio/Assets/Project/Portfolio.png",
  "Portfolio/Assets/Project/Tic tac toe.png",
  "Portfolio/Assets/Project/To-Do List.png",
  "Portfolio/Assets/Skills/9_2022_04_15!10_30_10_PM.pdf",
  "Portfolio/Assets/Skills/C++.png",
  "Portfolio/Assets/Skills/vscode.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(URLs_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => {
        if (k !== CACHE_NAME) return caches.delete(k);
      })
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        // optionally cache fetched files (here we avoid caching POSTs and external requests)
        return resp;
      }).catch(() => {
        // fallback to index.html for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('index.html');
        }
      });
    })
  );
});
