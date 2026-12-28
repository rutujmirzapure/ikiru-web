// Retire the old cache handler. No fetch listener: the browser owns navigation
// and sign-in redirects. Only remove caches created by this installation.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  await self.clients.claim();
  const prefix='ikiru-'+self.registration.scope+'-';
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)).map(k=>caches.delete(k)));
  await self.registration.unregister();
})()));
