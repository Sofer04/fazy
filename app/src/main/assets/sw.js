'use strict';
const cacheName='fazy-shell-v12';
const publicAssets=['./','./index.html','./style.css?v=12','./content.js?v=12','./model.js?v=12','./views.js?v=12','./app.js?v=12','./cover.jpg','./cycle-art.svg?v=12','./mascot.svg?v=12','./favicon.png?v=12','./apple-touch-icon.png?v=12','./app-icon-192.png','./app-icon-512.png','./manifest.webmanifest?v=12'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(publicAssets)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('fazy-shell-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const url=new URL(req.url);
  const allowed=publicAssets.some(path=>new URL(path,self.registration.scope).href===url.href);
  if(!allowed&&req.mode!=='navigate')return;
  event.respondWith(fetch(req,{cache:'no-cache'}).catch(async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(req)??(req.mode==='navigate'?await cache.match('./index.html'):Response.error());
  }));
});

