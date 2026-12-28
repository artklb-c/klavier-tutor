// Offline-Start: Die App wird beim ersten Öffnen komplett auf dem Gerät abgelegt.
// Diese Datei wird beim Bauen erzeugt (vite.config.ts); __FILES__ und __VERSION__ werden dort eingesetzt.
const PREFIX = 'kt-app-';
const CACHE = PREFIX + 'ff0d01fad57b';
const FILES = ["./assets/index-BdqFQjjU.css","./assets/index-DOXe2ZO6.js","./assets/inter-latin-400-normal-BUn-TCDi.woff2","./assets/inter-latin-500-normal-Blzu4CY6.woff2","./assets/inter-latin-600-normal-Wun7TJiI.woff2","./assets/inter-latin-700-normal-BjA58v-Z.woff2","./assets/space-grotesk-latin-500-normal-teAZtytN.woff2","./assets/space-grotesk-latin-700-normal-tpkiPzVl.woff2","./assets/src-CS57pnda.js","./assets/worker-DYGfPAIY.js","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./klaenge-und-modell.txt","./lizenzen.md","./manifest.webmanifest","./models/basic-pitch/group1-shard1of1.bin","./models/basic-pitch/model.json"];

self.addEventListener('install', (e) => {
  // Bewusst ohne skipWaiting: eine offene App behält ihre Dateien, bis sie geschlossen wird.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  // Nur eigene alte Fassungen löschen – die Klang-Samples (smplr) liegen in einem anderen Cache.
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Startseite: neueste Fassung aus dem Netz, bei schlechter Verbindung nach 3 s die gespeicherte. */
async function startPage(request) {
  const cached = await caches.match('./index.html');
  // „no-cache“: immer beim Server nachfragen. GitHub Pages erlaubt sonst 10 Minuten lang die alte Startseite.
  const fresh = fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' });
  if (!cached) return fresh;
  const slow = new Promise((resolve) => setTimeout(() => resolve(cached), 3000));
  return Promise.race([fresh.then((r) => (r.ok ? r : cached)).catch(() => cached), slow]);
}

async function cacheFirst(request) {
  const hit = await caches.match(request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(CACHE)).put(request, res.clone()).catch(() => undefined);
  return res;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') return e.respondWith(startPage(request));
  if (url.origin === self.location.origin) e.respondWith(cacheFirst(request));
});
