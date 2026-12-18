const prefix='panda-diary-'+self.registration.scope+'-'
const version=prefix+'73a258dd923156f5c8d1531e'
const files=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./library.bin']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 url.search=''
 e.respondWith(caches.open(version).then(async c=>await c.match(url.href)||fetch(e.request)))
}
