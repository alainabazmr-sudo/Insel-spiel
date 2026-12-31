// Speichert das Spiel auf dem Handy, damit es ohne Internet startet
const C='mallorca-spiel',F=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const nav=r.mode==='navigate',key=nav?'./':r;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(r.url,{cache:'no-cache'}).then(async n=>{if(n.ok)await c.put(key,n.clone());return n});
    if(!old)return net;
    e.waitUntil(net.catch(()=>{}));
    // Neue Version, wenn sie schnell da ist, sonst die gespeicherte
    return Promise.race([net.then(n=>n.ok?n:old).catch(()=>old),new Promise(s=>setTimeout(s,3000,old))]);
  })());
});
