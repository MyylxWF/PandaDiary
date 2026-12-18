'use strict'
const $=id=>document.getElementById(id)
function el(tag,t){const n=document.createElement(tag);n.textContent=t;return n}
function button(label,fn){const b=el('button',label);b.onclick=fn;return b}
function bind(id,fn){Array.from($(id).children).forEach((b,i)=>b.onclick=()=>fn(i))}
function active(id,i){Array.from($(id).children).forEach((b,j)=>b.classList.toggle('active',i===j))}
let timer
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2600)}
const sw=navigator.serviceWorker
let reg,applying=false
const mb=b=>(b/1000000).toFixed(2)+' MB'
function failure(){
 $('updateMeter').hidden=true
 $('updateState').textContent='更新未完成，保留原版。请检查网络后重试。'
 if(!sw?.controller){
  $('load').textContent='资源下载或验证失败，请重试。'
  $('retry').hidden=false;$('meter').hidden=true
 }else toast('更新未完成，继续使用当前版本')
}
function ready(){
 $('load').textContent='✓ 离线资源已就绪';$('unlock').hidden=false
 $('retry').hidden=$('meter').hidden=$('rate').hidden=true
}
function waiting(){
 $('updateState').textContent='新版本已验证。更新前请保存当前封面。'
 $('apply').hidden=false;$('updateMeter').hidden=true
 toast('新版已准备好，可在「我的」更新')
 if(!$('gate').hidden)$('load').textContent='离线资源已就绪 · 解锁后到「我的」更新'
}
function watch(w){
 if(!w)return
 w.postMessage('status')
 w.addEventListener('statechange',()=>{
  if(w.state==='redundant')failure()
  if(w.state==='installed'&&sw.controller)waiting()
 })
}
async function boot(){
 if(!sw)return failure()
 if(sw.controller)ready()
 sw.oncontrollerchange=()=>{if(applying)location.reload();else ready()}
 sw.onmessage=e=>{
  const {type,done,total,speed}=e.data||{}
  if(type==='failed')return failure()
  if(type!=='progress')return
  const pct=total?Math.floor(done*100/total):100
  const label=(pct===100?'正在验证资源':'下载中 '+pct+'%')+' · '+mb(done)+' / '+mb(total)
  if(!sw.controller){
   $('load').textContent=label;$('meter').value=pct/100;$('rate').textContent=mb(speed)+'/s'
  }else{
   $('updateState').textContent=label;$('updateMeter').hidden=false;$('updateMeter').value=pct/100
  }
 }
 try{
  reg=await sw.register('./sw.js',{updateViaCache:'none'})
  reg.onupdatefound=()=>watch(reg.installing)
  watch(reg.installing)
  if(reg.waiting)waiting()
  await sw.ready
  if(sw.controller&&!reg.waiting)ready()
 }catch{if(!sw.controller)failure()}
}
$('check').onclick=async()=>{
 try{
  if(!reg)throw Error()
  $('updateState').textContent='正在检查更新…'
  await reg.update()
  if(reg.waiting)waiting()
  else if(!reg.installing)$('updateState').textContent='暂未检测到新版，请在联网时检查。'
 }catch{$('updateState').textContent='检查失败，请联网后重试。'}
}
$('apply').onclick=()=>{if(reg?.waiting){applying=true;reg.waiting.postMessage('apply')}else location.reload()}
$('retry').onclick=()=>location.reload()
let lastHidden
function lock(){document.body.classList.add('private');location.reload()}
$('lock').onclick=lock
function privacy(){
 if(document.hidden){lastHidden=Date.now();document.body.classList.add('private')}
 else if(lastHidden&&Date.now()-lastHidden>=300000&&!$('app').hidden)lock()
 else document.body.classList.remove('private')
}
document.addEventListener('visibilitychange',privacy)
addEventListener('pageshow',privacy)
let key,names,styles,banks,urls=[]
async function openPart(name){
 const file='assets/'+name+'.bin'
 const res=await fetch(file)
 if(!res.ok)throw Error('resource')
 const d=new Uint8Array(await res.arrayBuffer())
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:new TextEncoder().encode(file)},key,d.subarray(12))
 if(name.startsWith('pic')){
  const h=String.fromCharCode(...new Uint8Array(plain,0,12))
  if(!h.startsWith('RIFF')||h.slice(8)!=='WEBP')throw Error('image')
  return URL.createObjectURL(new Blob([plain],{type:'image/webp'}))
 }
 return JSON.parse(new TextDecoder().decode(plain))
}
$('unlock').onsubmit=async e=>{
 e.preventDefault()
 const submit=e.target.querySelector('button');submit.disabled=true;submit.textContent='正在解锁…';$('error').textContent=''
 try{
  const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode($('pwd').value.trim()),'PBKDF2',false,['deriveKey'])
  $('pwd').value=''
  key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:Uint8Array.from('9d5b87a7953754fe0004ca29010c4e9e'.match(/../g),x=>parseInt(x,16)),iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt'])
  ;({names,styles}=await openPart('catalog'))
  banks=await Promise.all([openPart('market0'),openPart('market1')])
  restoreQuality()
  setup()
  $('gate').hidden=true;$('app').hidden=false
 }catch(ex){
  key=null;$('error').textContent=ex.name==='OperationError'?'密码不正确或资源已损坏':'资源不可用，请联网重试'
 }finally{submit.disabled=false;submit.textContent='打开标题库'}
}
function pic(i){return urls[i]??=openPart('pic'+i).catch(err=>{urls[i]=null;throw err})}
function cleanTestRecords(){
 try{
  for(const key of ['panda-diary-v3','panda-v2']){
   const raw=localStorage.getItem(key)
   if(!raw)continue
   let old
   try{old=JSON.parse(raw)}catch{continue}
   if(!old||![2,3].includes(old.version)||!old.marks)continue
   if(localStorage.getItem('panda-mobile-quality')===null&&[0,1,2].includes(old.quality))localStorage.setItem('panda-mobile-quality',old.quality)
   localStorage.removeItem(key)
  }
 }catch{}
}
cleanTestRecords()
function restoreQuality(){
 try{$('quality').selectedIndex=Number(localStorage.getItem('panda-mobile-quality'))||0}catch{}
}
$('quality').onchange=()=>{try{localStorage.setItem('panda-mobile-quality',$('quality').selectedIndex)}catch{}}
let market=0,limit=60,offset=0,picture=0,art,customColor
function setup(){
 for(const [id,list] of [['group',['全部主题',...names]],['style',['全部风格',...styles]]])
  $(id).replaceChildren(...list.map(t=>el('option',t)))
 $('chips').replaceChildren(...['全部',...names].map((t,i)=>button(t,()=>{$('group').selectedIndex=i;refresh()})))
 setRow(banks[0][65]);refresh()
}
function refresh(){limit=60;render()}
function clearFilters(){
 $('search').value='';for(const id of ['style','group'])$(id).selectedIndex=0
 $('chips').scrollLeft=0;refresh()
}
$('reset').onclick=clearFilters
$('search').oninput=refresh
$('filter').onclick=()=>$('filters').showModal()
$('done').onclick=()=>{$('filters').close();refresh();$('chips').children[$('group').selectedIndex].scrollIntoView({block:'nearest',inline:'center'})}
$('filters').onclose=refresh
function render(){
 const q=$('search').value.trim().toLowerCase(),g=$('group').selectedIndex,s=$('style').selectedIndex
 active('chips',g);active('markets',market)
 const order=new Map(banks[market].map((r,i)=>[r,i%20]))
 const list=banks[market].filter(([j,a,b,k,t])=>{
  return (!g||g===j+1)&&(!s||s===k+1)&&(names[j]+a+b+t+styles[k]+(j===2?'fomo':'')).toLowerCase().includes(q)
 }).sort((a,b)=>order.get(a)-order.get(b))
 $('total').textContent='文案库 · '+list.length+' 组'
 $('shuffle').disabled=!list.length
 $('shuffle').onclick=()=>edit(list[Math.floor(Math.random()*list.length)])
 $('cards').replaceChildren(...list.slice(0,limit).map(row=>{
  const [j,a,b,k]=row
  const card=el('article',''),title=button('',()=>edit(row))
  title.className='tile';title.append(el('small',names[j]+' · '+styles[k]),el('b',a),el('strong',b))
  card.append(title);return card
 }))
 if(!list.length)$('cards').append(el('p','试试其他关键词'))
 $('more').hidden=list.length<=limit
}
$('more').onclick=()=>{limit+=60;render()}
bind('markets',i=>{if(i===market)return;market=i;document.body.classList.toggle('coin',!!i);setRow(banks[i][0]);clearFilters()})
function page(n){
 if(!$('library').hidden)offset=scrollY
 $('library').hidden=n===1||n===2;$('editor').hidden=n!==1;$('settings').hidden=n!==2
 $('nav').hidden=n===1;active('nav',n)
 if(n===1){tab(0);loadPic(picture)}

 scrollTo(0,n===0?offset:0)
}
bind('nav',page)
$('back').onclick=()=>page(0)
function recommend(j){return j<24?j:[8,5,20][j-24]}
function setRow(row){
 const [j,a,b,,t]=row
 $('first').value=a;$('second').value=b;$('post').value=t
 $('column').selectedIndex=j===24?2:j===25?3:[3,4,8,26].includes(j)?0:1
 picture=recommend(j);customColor=null;sync()
}
function edit(row){setRow(row);page(1)}
$('wide').onclick=()=>save(false)
function tab(i){
 active('tabs',i)
 ;['texts','photos','design'].forEach((id,j)=>$(id).hidden=i!==j)
 if(i===1&&!$('photos').children.length)makeThumbs()
}
bind('tabs',tab)
async function makeThumbs(){
 for(let i=0;i<24;i++){
  const b=button(names[i],()=>loadPic(i)),img=new Image()
  b.prepend(img);$('photos').append(b);b.classList.toggle('chosen',i===picture)
  try{
   const full=new Image();full.src=await pic(i);await full.decode()
   const c=el('canvas','');c.width=240;c.height=220
   c.getContext('2d').drawImage(full,0,452,1086,996,0,0,240,220)
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.84))
   img.src=URL.createObjectURL(blob)
  }catch{img.alt='轻点重试'}
 }
}
const cv=$('cv'),ctx=cv.getContext('2d')
async function loadPic(i){
 picture=(i+24)%24;const n=picture
 $('mood').textContent=names[n];$('save').disabled=true;art=null
 ctx.clearRect(0,0,cv.width,cv.height)
 Array.from($('photos').children).forEach((b,k)=>b.classList.toggle('chosen',k===n))
 try{
  const img=new Image();img.src=await pic(n);await img.decode()
  if(picture!==n)return
  art=img;draw();$('save').disabled=false
 }catch{toast('图片无法载入，请联网后重试')}
}
$('prev').onclick=()=>loadPic(picture-1)
$('next').onclick=()=>loadPic(picture+1)
let touch
cv.ontouchstart=e=>touch=e.touches[0]
cv.ontouchend=e=>{
 if(!touch)return
 const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)){e.preventDefault();loadPic(picture+(x<0?1:-1))}
}
const accents=['#00fbfd','#fc4ffd','#feef01']
function color(){return customColor||accents[Math.min($('column').selectedIndex,2)]}
function sync(){
 $('custom').hidden=$('column').value!=='custom';$('issue').disabled=!$('column').value
 $('color').value=color();draw()
}
$('column').onchange=()=>{customColor=null;sync()}
$('color').oninput=e=>{customColor=e.target.value;draw()}
Array.from($('colors').querySelectorAll('button')).forEach((b,i)=>b.onclick=()=>{customColor=accents[i-1];sync()})
for(const id of ['first','second','issue','custom'])$(id).oninput=draw
function label(){return $('custom').hidden?$('column').value:$('custom').value.trim()}
function draw(){
 if(!art)return
 const a=$('first').value,b=$('second').value,name=label(),s=Math.min(156,Math.floor(936/Math.max(a.length,b.length,1)))
 ctx.drawImage(art,0,0,1086,1448);ctx.textBaseline='top';ctx.lineJoin='round'
 function line(t,y,size,c){
  ctx.font='900 '+size+'px "PingFang SC",sans-serif';ctx.fillStyle=ctx.strokeStyle=c;ctx.lineWidth=size*.032
  ctx.strokeText(t,72,y,944);ctx.fillText(t,72,y,944)
 }
 if(name)line(name+'  '+$('issue').value,54,52,color())
 line(a,name?145:92,s,'#fefefe');line(b,name?308:255,s,color())
}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('已复制')}catch{prompt('请复制',t)}}
$('copy').onclick=()=>copy($('first').value+'\n'+$('second').value)
$('copyPost').onclick=()=>copy($('post').value)
function save(share){
 if(!art)return
 const q=$('quality').selectedIndex,type=q===2?'image/png':'image/jpeg'
 const name=[market?'加密货币':'股票',label(),label()&&$('issue').value,$('first').value+$('second').value].filter(Boolean).join('-').replace(/[\\/:*?"<>|]/g,'_').slice(0,70)+(q===2?'.png':'.jpg')
 cv.toBlob(async blob=>{
  if(!blob)return toast('无法导出图片')
  try{
   const files=[new File([blob],name,{type})]
   if(share&&navigator.canShare?.({files})){await navigator.share({files});return}
  }catch(e){if(e.name==='AbortError')return}
  $('large').src=$('download').href=URL.createObjectURL(blob)
  $('download').download=name;$('preview').showModal()
 },type,q===1 ? .96 : .92)
}
$('save').onclick=()=>save(true);cv.onclick=()=>save(false)
$('close').onclick=()=>$('preview').close()
$('preview').onclose=()=>URL.revokeObjectURL($('large').src)
document.addEventListener('focusin',e=>{
 if(e.target.matches('input:not([type=color]),textarea')){
  document.body.classList.add('typing')
  setTimeout(()=>{if(document.activeElement===e.target)e.target.scrollIntoView({block:'nearest'})},320)
 }
})
document.addEventListener('focusout',()=>document.body.classList.remove('typing'))
boot()
