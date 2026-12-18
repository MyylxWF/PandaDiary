const files=[["index.html",4984,"8f7cf9e9c5c9b4a3ca5219910ea08627aa13e77be6ff955544b6a437b0ec0e38"],["mobile.js",12762,"f97aee847fc386f673db6e8a0fd7b9f0223c3d77f46f6e0ba4d32c07e6e02583"],["mobile.css",5514,"c99b53c640356c7512894f606637e91282e1eb9bb27372256e24ef505cce11c3"],["manifest.webmanifest",333,"426ae8f46b5de3f75547fe20f599ba98284d8fac773dc36f213be1ba6b0cb297"],["icon-180.png",9638,"8bdd38e9f917216dd4c51d0a94fc53d677fe2de925fe4bdb06572d5b5349d4c2"],["icon-192.png",9883,"40c37f36c46396d34995dba2beecdfc1c73149b4f92b8c9b2196e258a2f86145"],["icon-512.png",31379,"a89ca8477f0f02d220bdafce395c8db07f8e3ccc736b1664f7bfb5bb6bfc1d05"],["assets/catalog.bin",500,"5f1dacbfb9e187e67dacdb5ee41669cfc583503121a861696a0df90fe06679d8"],["assets/market0.bin",49209,"5fbc2f3f9c1db992030f924806857b68fcef7d6f2214b2b080299b52ffe2a888"],["assets/market1.bin",49321,"0eb83dd09ea700f42946c30444f48a49c7c98b8adbf50620442d2ea503d78334"],["assets/pic0.bin",214532,"4dc5e7ffbd72045514611eeca152a1a996aa9885ed06ce21134cdb922ec5de29"],["assets/pic1.bin",272784,"171b91ec3b21bb29607146a8f15123fa3df3ea417c9c4a7a009cad5402cde710"],["assets/pic2.bin",208090,"1f396a40caa84c6214fea837887bd1493814613b22e39913e0c061edb6e47647"],["assets/pic3.bin",228506,"2de384b9ace2ece218b56bdd81f7ef8c149ad02da8d9aa8a156207e56c1dd82e"],["assets/pic4.bin",230636,"f3ac4924fda9deaba6f9b9de1a59b3bafa4106828a3aff41c42a405c050180ab"],["assets/pic5.bin",222180,"69eac82d6bdccf7e74e18ac547bc088344288dc5589c201bf3e0f9ecadf2d429"],["assets/pic6.bin",271098,"a74f9f4c2b374be1c2e22f5478ea4355c55914031a955a9de0166709eb99ef81"],["assets/pic7.bin",248090,"bdd5edff228cfb1d521977585c71770f8bbe5234889c5f4fbaeb385a9aae2da0"],["assets/pic8.bin",221626,"eaf1db8582f2a53a07b2f28b31d4ebe878856e7d5b93d25913272d36288e73aa"],["assets/pic9.bin",306488,"54b45231283d4186af478d2ced337b6f5315685244b3e132eafe02c539bafe10"],["assets/pic10.bin",257182,"382644bf88ee998dd6f7f0b4ed98eed70153f9d8008cab9f18bae631f7c0a29d"],["assets/pic11.bin",254368,"7f78460d29730f486684e53f60d90ff6b5b306e923f96195b75590898e4c65da"],["assets/pic12.bin",209206,"cb9f40882fbecb6db10c36372e171a570a2873adcdca6f1a043c1b4e14f3f270"],["assets/pic13.bin",292238,"1d0afb8a2c85a06722d0e14480cd42398ce199e72260d0983211796fd20ebd49"],["assets/pic14.bin",217884,"d53a4e1a2dcc100ac5bbb31c1a72909bc35ebbf150bd2de8fb681c779eb0fa87"],["assets/pic15.bin",239226,"2a7d2aac58a042284620d1675861be7bd99e8483924a3bc67eda345b7fb798c8"],["assets/pic16.bin",235316,"87024d5f1436690d719352c30bd49b8094da24302fd8b31fc17af575d79371da"],["assets/pic17.bin",305346,"7da16c4fe38207de72089600789b0edde4e96b38162104af4d2bb4c03f756339"],["assets/pic18.bin",342194,"7f4288e0430dac677579eb980bbf915c77be74fdcdf2e6ca33671491acbc42c7"],["assets/pic19.bin",266672,"097caf671f7c91cf68931a5ba468a9f66a2d942e82ee3aba796fd9c1ea67a804"],["assets/pic20.bin",251336,"725cd70d708e157c044017ef92347f657d9904e02b5f06ae52b73b410ee0765f"],["assets/pic21.bin",238474,"43f56bef693299f3d8d37fc51a775f31e24580bb66ffd8aa798baca9653be8bf"],["assets/pic22.bin",318264,"7169a622c263a313750b285252f70ff3405b9a98bb4b754df5ff1b602e037a99"],["assets/pic23.bin",280302,"62e77018896a0ccfafde5a158009f7adba93bac99861c9657c625d63fe1a1c9e"]]
const prefix='panda-diary-'+self.registration.scope+'-',version=prefix+'11d94199f98b762c14e5fb62'
const bytes=new TextEncoder()
let latest={}
async function tell(info){
 latest=info
 for(const c of await clients.matchAll({type:'window',includeUncontrolled:true}))
  if(c.url.startsWith(self.registration.scope))c.postMessage(info)
}
async function valid(buf,hash){
 const digest=await crypto.subtle.digest('SHA-256',buf)
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===hash
}
async function install(){
 const alg={name:'ECDSA',namedCurve:'P-256'}
 const key=await crypto.subtle.importKey('jwk',{"kty":"EC","x":"CNgt68oAttb0LWTsOkeDOLh-OzkYjE7D9y3w0jWEoLc","y":"BpjlNm5EGcI8ZEJ0lqc72pe7KPQrIdB1BgglmAfq5zA","crv":"P-256"},alg,false,['verify'])
 const sig=Uint8Array.from(atob('8hnLnLvj40XTiWQVl2ruky4AlJO+y1TiazaJlH0GgbBlfoDg/1SrwCjhnolz1gRRjALWhgAGgtCE8sargW82kA=='),c=>c.charCodeAt(0))
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,sig,bytes.encode(JSON.stringify(files))))throw Error('signature')
 const cache=await caches.open(version)
 const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version)
 const queue=[]
 for(const item of files){
  const [file,size,hash]=item
  let hit=false
  for(const name of [version,...previous]){
   const saved=await (await caches.open(name)).match(file)
   if(saved&&await valid(await saved.clone().arrayBuffer(),hash)){
    if(name!==version)await cache.put(file,saved)
    hit=true;break
   }
  }
  if(!hit)queue.push(item)
 }
 const total=queue.reduce((n,r)=>n+r[1],0),start=Date.now()
 let done=0,last=0
 function progress(force=false){
  const now=Date.now()
  if(force||now-last>120){last=now;return tell({type:'progress',done,total,speed:done*1000/Math.max(now-start,1)})}
 }
 await progress(true)
 async function run(){
  while(queue.length){
   const [file,size,hash]=queue.shift()
   const res=await fetch(file,{cache:'no-store',redirect:'error'})
   if(!res.ok)throw Error('network')
   const reader=res.body.getReader(),buf=new Uint8Array(size)
   let pos=0
   while(true){
    const chunk=await reader.read()
    if(chunk.done)break
    buf.set(chunk.value,pos);pos+=chunk.value.length;done+=chunk.value.length;await progress()
   }
   if(pos!==size||!await valid(buf,hash))throw Error('integrity')
   await cache.put(file,new Response(buf,{headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream'}}))
  }
 }
 const results=await Promise.allSettled([run(),run(),run()])
 const bad=results.find(r=>r.status==='rejected')
 if(bad)throw bad.reason
 await progress(true)
}
self.oninstall=e=>e.waitUntil(install().catch(async err=>{
 await tell({type:'failed',reason:err.message})
 throw err
}))
self.onactivate=e=>e.waitUntil((async()=>{
 await clients.claim()
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
})())
self.onmessage=e=>{
 if(!e.source?.url.startsWith(self.registration.scope))return
 if(e.data==='status')e.source.postMessage(latest)
 if(e.data==='apply')e.waitUntil(self.skipWaiting())
}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 const name=new URL(e.request.url).pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 const entry=files.find(x=>x[0]===name)
 if(!entry)return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  let res=await c.match(name)
  if(res&&await valid(await res.clone().arrayBuffer(),entry[2]))return res
  res=await fetch(name,{cache:'no-store',redirect:'error'})
  if(!res.ok||!await valid(await res.clone().arrayBuffer(),entry[2]))return Response.error()
  await c.put(name,res.clone());return res
 })())
}
