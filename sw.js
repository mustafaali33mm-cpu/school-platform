const C="platform-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./"))));
});
self.addEventListener("push",e=>{
  let d={title:"منصة تعلم",body:"لديك إشعار جديد",url:"./"};
  try{if(e.data)d=Object.assign(d,e.data.json())}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:"icon-192.png",badge:"badge-96.png",dir:"rtl",lang:"ar",data:{url:d.url||"./"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./";
  const go=new URL(url,self.registration.scope).searchParams.get("go");
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    if(l.length){const c=l[0];if(go)c.postMessage({go});return c.focus()}
    return clients.openWindow(url);
  }));
});
