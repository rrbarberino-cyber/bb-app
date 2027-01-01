const C="bb2-v1";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","shim.js"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bb2-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.pathname.startsWith("/_blob/"))return;
 e.respondWith(caches.open(C).then(async c=>{const guarda=x=>{if(x&&(x.ok||x.type==="opaque"))c.put(r,x.clone());return x};
  if(u.origin===location.origin){const lim=new Promise((_,no)=>setTimeout(no,4000));const net=fetch(r).then(guarda);try{return await Promise.race([net,lim])}catch(x){return(await c.match(r,{ignoreSearch:true}))||net}}
  const hit=await c.match(r);return hit||fetch(r).then(guarda)}))});
