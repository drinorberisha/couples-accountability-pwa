// Keeps the app itself on the phone so it opens without a connection.
// Shared data never passes through here: it lives in the app's own storage and queue.
// Other sites can share this address and its caches (GitHub Pages does that), so only touch what is under this folder.
const HOME = new URL('./', self.location).pathname
const FILES = ["","manifest.webmanifest","assets/barlow-semi-condensed-latin-500-normal-CqsxdxGU.woff2","assets/barlow-semi-condensed-latin-600-normal-D4TS_VsY.woff2","assets/barlow-semi-condensed-latin-700-normal-XJr_vWpf.woff2","assets/barlow-semi-condensed-latin-ext-500-normal-Ch6H8-jS.woff2","assets/barlow-semi-condensed-latin-ext-600-normal-D08uNMkg.woff2","assets/barlow-semi-condensed-latin-ext-700-normal-Jg73zJod.woff2","assets/gabarito-extra-wght-normal-CnmPR7Oh.woff2","assets/gabarito-latin-ext-wght-normal-M0s4hi9V.woff2","assets/gabarito-latin-wght-normal-CvFBG7FT.woff2","assets/index-D0pA6v1U.js","assets/index-DVhHUAId.css","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png"].map((f) => HOME + f)
const MINE = `twine:${HOME}@`, VERSION = "a4fd7c6a3c6c", CACHE = MINE + VERSION

async function store() {
  const cache = await caches.open(CACHE)
  await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))
  // Right after an update a host can still serve the old page. Refuse to keep a mix; the browser tries again later.
  if (!(await (await cache.match(HOME)).text()).includes(VERSION)) { await caches.delete(CACHE); throw new Error('The page and the worker are from different versions.') }
  await self.skipWaiting()
}
self.addEventListener('install', (e) => e.waitUntil(store()))
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(MINE) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const key = url.pathname === HOME + 'index.html' ? HOME : url.pathname
  if (!FILES.includes(key)) return
  e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit ?? fetch(request)))
})
