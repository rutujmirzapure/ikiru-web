const prefix='ikiru-'+self.registration.scope,version=prefix+'-2.7.0-public';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.html','ink.css','ink.js','blade.js','assets/ronin.webp','app.js','focus.js','activity.js','assets/study.webp','assets/work.webp','assets/rutuj.webp','style.css','routine.js','studio.js','city.js','skyline.js','vendor/three.module.min.js','vendor/three.core.min.js','manifest.webmanifest','assets/city.webp','assets/icon.png','assets/small.png','assets/focus.mp3'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
   const cache=await caches.open(version);
   const response=await cache.match(req,{ignoreSearch:true});
   if(!response)return fetch(req);
   const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
   if(!range)return response;
   const buf=await response.arrayBuffer(),start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),buf.byteLength-1):buf.byteLength-1;
   if(start>end)return new Response(null,{status:416});
   return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':String(end-start+1)}});
 })())
});
