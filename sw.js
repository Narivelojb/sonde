// SONDE GASOIL - hors-ligne, sans modifier index.html
// Ne met JAMAIS en cache Firebase / Firestore : sinon la synchro serait fausse.
const CACHE='sonde-gasoil-v1';
const FILES=['./','./index.html','./manifest.json','./manifest.webmanifest','./icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).catch(()=>{})).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=e.request.url;
  // Firebase / Google : toujours reseau, jamais cache
  if(u.includes('firestore')||u.includes('firebase')||u.includes('gstatic')||u.includes('googleapis')){e.respondWith(fetch(e.request));return;}
  // Appli : reseau d'abord, cache si hors-ligne
  e.respondWith(fetch(e.request).then(res=>{let c=res.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c));return res;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
