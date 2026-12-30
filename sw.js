// l'app si apre anche senza internet; quando c'è rete prende sempre la versione più nuova
const CACHE='heroquest-1', FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('heroquest-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request, url=new URL(r.url);
  if(r.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE), old=await cache.match(key);
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)cache.put(key,res.clone());return res});
    if(!old)return net;
    e.waitUntil(net.catch(()=>{}));
    // con rete lenta non si aspetta: dopo 3 secondi si apre la copia salvata
    return Promise.race([net.then(res=>res.ok?res:old).catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),3000))]);
  })());
});
