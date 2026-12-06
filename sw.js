/* SONDE GASOIL - Service Worker OFFLINE - ne touche pas au programme, il ne fait que mettre en cache */
const CACHE = 'sonde-gasoil-v1';
const CORE = ['./', './index.html', './manifest.json', './icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(()=>{})).then(()=> self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(()=> self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Ne jamais intercepter Firebase / Firestore : il doit passer par le réseau, sinon la synchro casse
  if (url.hostname.includes('firestore.googleapis.com') || url.hostname.includes('gstatic.com') || url.hostname.includes('googleapis.com') || url.hostname.includes('firebase')) return;
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => { if (res.ok && url.origin === location.origin) c.put(e.request, copy); }).catch(()=>{});
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
  );
});
