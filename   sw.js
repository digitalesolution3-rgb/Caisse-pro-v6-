const C='caisse-v2';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const FILES=['./',
 CDN+'firebase/10.7.1/firebase-app-compat.min.js',CDN+'firebase/10.7.1/firebase-firestore-compat.min.js',CDN+'firebase/10.7.1/firebase-auth-compat.min.js',
 CDN+'react/18.2.0/umd/react.production.min.js',CDN+'react-dom/18.2.0/umd/react-dom.production.min.js',CDN+'babel-standalone/7.23.2/babel.min.js',
 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Outfit:wght@400;500;600;700;800;900&display=swap'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const save=(req,res)=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(req,copy));}return res;};
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>save(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./'))));return;}
  const statique=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);
  if(statique){e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>save(req,x))));return;}
  if(u.origin===location.origin)e.respondWith(fetch(req).then(r=>save(req,r)).catch(()=>caches.match(req)));
});
