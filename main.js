let useQueued=false
let touching=matchMedia('(pointer:coarse)').matches, keys=new Set(),sticks={},mouse=null,shoot=false,queued=false
const controls=$('touch')
// Safari can recognize native gestures independently of the viewport scale limits.
// Only cancel default browser behavior. Pointer events still drive both sticks.
function protectGameViewport(){
 const options={capture:true,passive:false}
 const cancel=e=>{if(e.cancelable)e.preventDefault()}
 for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){
  document.addEventListener(type,cancel,options)
 }
 document.addEventListener('touchmove',e=>{
  if(e.touches.length>1||e.target.closest('#field,#touch'))cancel(e)
 },options)
 // Menu buttons need their normal tap-to-click. Suppress only a repeated tap
 // at the same spot, never a separate finger lifting from another control.
 let last=null
 document.addEventListener('touchend',e=>{
  if(e.touches.length||e.changedTouches.length!==1){last=null;return}
  const {clientX:x,clientY:y}=e.changedTouches[0],now=performance.now()
  const button=e.target.closest('button')
  if(last&&now-last.at<360&&Math.hypot(x-last.x,y-last.y)<42){
   if(!button||last.button===button)cancel(e)
  }
  last={at:now,x,y,button}
 },options)
 document.addEventListener('touchcancel',()=>{last=null},options)
}
protectGameViewport()
function clear(){
 useQueued=false;keys.clear();sticks={};shoot=queued=false
 for(let id of ['move','aim'])$(id).firstChild.style.transform=''
}
let showZones=false
try{showZones=localStorage.getItem('shatterbound.guides')==='on'}catch{}
function guideLabel(){
 $('guides').textContent='Bodenwarnungen '+(showZones?'an':'aus')
 $('guides').setAttribute('aria-pressed',String(showZones))
}
$('guides').onclick=()=>{
 showZones=!showZones;guideLabel();sound('ui')
 try{localStorage.setItem('shatterbound.guides',showZones?'on':'off')}catch{}
}
guideLabel()
function screen(next){
 $('guides').hidden=next!=='pause'
 mode=next;clear();report(next)
 let home=mode==='home'||mode==='help'
 document.body.classList.toggle('play',!home)
 $('home').hidden=!home;$('pause').hidden=mode!=='play'
 controls.hidden=!touching||mode!=='play'
 $('overlay').hidden=mode==='play'||mode==='home'
 $('tips').hidden=mode!=='help';$('back').hidden=['help','reward'].includes(mode)
 document.querySelector('h2').textContent=({pause:'Pause',help:'Steuerung',reward:'Gabe des Siegels',win:'Zwei Siegel erwacht',lose:'Kern erloschen'})[mode]||''
 $('again').textContent=({pause:'Weiter',help:'Zurück',reward:'Zur Halle'})[mode]||'Neuer Run'
 if(home)p=null
 else if(p&&mode!=='play')render()
}
function start(){
 if($('start').disabled)return
 unlock();sound('ui');mouse=null;p=null;layout();reset();screen('play');render()
}
function again(){
 if(mode==='pause'||mode==='reward')screen('play')
 else if(mode==='help')screen('home')
 else start()
}
function pause(){if(mode==='play')screen('pause')}
$('start').onclick=start;$('again').onclick=again
$('back').onclick=()=>screen('home')
$('pause').onclick=pause
$('help').onclick=()=>{unlock();sound('ui');screen('help')}
function volumeIcon(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h5l6-6v18l-6-6H2z"/><path fill="none" stroke="currentColor" stroke-width="2" d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
}
volumeIcon()
$('sound').onclick=()=>{unlock();muted=!muted;volumeIcon();sound('ui')}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='Escape'){
  if(mode==='play')pause();else if(['pause','help','reward'].includes(mode))again()
 }else if(e.code==='Enter'&&mode!=='play'&&document.activeElement.tagName!=='BUTTON')again()
 if(mode!=='play')return
 if(e.code==='KeyE'){useQueued=true;e.preventDefault()}
 keys.add(e.code)
 if(['Space','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();queued=true}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('resize',()=>{
 if(p&&(innerWidth/innerHeight<1.07)!==(W===600)){
  pause()
  let oldW=W,oldH=H,hero=p
  p=null;layout();p=hero
  for(let o of [azur,shell,b,...shots,...fx,...effects,...azur.path,...[b.origin,b.goal,b.quake].filter(Boolean),...(bond.transition?[bond.transition,bond.transition.dest].filter(Boolean):[])]){o.x*=W/oldW;o.y*=H/oldH}
  bounds(shell,shell.radius);bounds(azur,7);bounds(b,37)
  if(b.kind==='warn'&&run.scene==='vorath')b.a=angle(b,p)
  if(training()){b.x=W*.813;b.y=H*.49}
  mouse=null
 }else layout()
 if(p)render()
})
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touching){touching=true;controls.hidden=mode!=='play';layout()}
 if(e.target.closest('button'))document.activeElement?.blur()
},{capture:true})
field.onpointermove=e=>{
 if(e.pointerType!=='touch')mouse={x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale}
}
field.onpointerdown=e=>{
 if(e.pointerType==='touch'||e.button!==0)return
 field.setPointerCapture(e.pointerId);field.onpointermove(e);shoot=true
}
field.onlostpointercapture=()=>shoot=false
field.oncontextmenu=e=>e.preventDefault()
for(let id of ['move','aim']){
 let el=$(id)
 el.onpointerdown=e=>{
  if(sticks[id])return
  el.setPointerCapture(e.pointerId);sticks[id]={pid:e.pointerId};el.onpointermove(e)
 }
 el.onpointermove=e=>{
  let s=sticks[id];if(s?.pid!==e.pointerId)return
  let r=el.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
  let mag=Math.hypot(dx,dy),limit=r.width*.32
  s.x=dx/Math.max(limit,mag);s.y=dy/Math.max(limit,mag)
  el.firstChild.style.transform='translate('+s.x*limit+'px,'+s.y*limit+'px)'
 }
 el.onlostpointercapture=e=>{
  if(sticks[id]?.pid===e.pointerId){delete sticks[id];el.firstChild.style.transform=''}
 }
}
$('bind').onpointerdown=()=>{if(canSwitch())useQueued=true}
$('dash').onpointerdown=()=>queued=true
function input(){
 let x=+keys.has('KeyD')-keys.has('KeyA')+(sticks.move?.x||0)
 let y=+keys.has('KeyS')-keys.has('KeyW')+(sticks.move?.y||0)
 let a=sticks.aim,aim=angle(p,mouse||b)
 if(a)aim=Math.hypot(a.x,a.y)<.45?angle(p,b):Math.atan2(a.y,a.x)
 if(inHall()&&!training()&&!mouse&&!a)aim=x||y?Math.atan2(y,x):Math.PI/2
 let dash=queued,use=useQueued;if(stop<=0){queued=false;useQueued=false}
 return {x,y,aim,fire:shoot||!!a,dash,use}
}
let last=performance.now(),acc=0
let slowFrames=0
function loop(now){
 // Downsample only after sustained pressure. Physics and touch use world units.
 if(mode==='play'&&pixelBudget>760000){
  slowFrames=Math.max(0,slowFrames+(now-last>46?1:-1))
  if(slowFrames>=12){
   pixelBudget=Math.max(760000,Math.floor(pixelBudget*.55));slowFrames=0;layout()
  }
 }
 acc+=Math.min(.095,(now-last)/1000);last=now
 while(acc>=1/120){
  if(mode==='play')tick(1/120,input())
  acc-=1/120
 }
 if(p&&mode==='play')render()
 requestAnimationFrame(loop)
}
layout()
Promise.all([arena.decode(),cast.decode(),motion.decode(),...Object.values(scenery).map(img=>img.decode())]).then(()=>{$('start').disabled=false})
requestAnimationFrame(loop)

