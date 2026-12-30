// Opens from the phone's saved copy if the signal is slow or drops out. Picks up new versions when online.
const C='golf-card-v2',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('golf-card-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r});
  const slow=new Promise(ok=>setTimeout(ok,2500));
  net.catch(()=>{});
  e.respondWith(Promise.race([net.catch(()=>null),slow]).then(async r=>r||await caches.match(e.request,{ignoreSearch:true})||net));
});
