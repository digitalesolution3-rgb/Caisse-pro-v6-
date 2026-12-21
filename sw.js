const CACHE='caisse-v3';
const CDN=['https://cdnjs.cloudflare.com','https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(['./','./index.html']);
  const html=await (await c.match('./index.html')).text();
  const urls=html.match(/https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com)\/[^"' )]+/g)||[];
  await Promise.allSettled(urls.map(async u=>c.put(u,await fetch(u,{mode:'cors'}))));
  await self.skipWaiting();
})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith('caisse-')&&k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})());});
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=='GET')return;
  const cdn=CDN.includes(u.origin);
  if(!cdn&&u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(cdn){const hit=await c.match(r); if(hit)return hit;}
    try{const res=await fetch(r); if(res.ok||res.type==='opaque')c.put(r,res.clone()); return res;}
    catch(err){return (await c.match(r))||(r.mode==='navigate'&&await c.match('./index.html'))||Response.error();}
  })());
});
