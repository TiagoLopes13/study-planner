"use strict";

const prefix="study-planner:"+self.registration.scope+":";
const cacheName=prefix+"v1";
const root=new URL(self.registration.scope);
const page=new URL("index.html",root).href;
const shell=new Set([page,...["manifest.webmanifest","icon-192.png","icon-512.png",
  "icon-maskable-512.png","apple-touch-icon.png"].map(path=>new URL(path,root).href)]);

self.addEventListener("install",event=>{
  const requests=[...shell].map(url=>new Request(url,{cache:"reload",redirect:"error"}));
  // Updates wait until all clients of the previous version close.
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(requests)));
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key!==cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if (request.method!=="GET") return;
  const url=new URL(request.url);
  if (url.origin!==root.origin) return;
  const navigation=request.mode==="navigate" &&
    (url.pathname===root.pathname || url.pathname===new URL(page).pathname);
  if (!navigation && !shell.has(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(navigation?page:url.href)) || fetch(request)));
});
