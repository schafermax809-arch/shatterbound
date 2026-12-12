// Hand-lettered bitmap title
function title(){
 const glyph={
 S:[62,127,99,96,60,30,3,99,127,62],
 H:[99,99,99,99,127,127,99,99,99,99],
 A:[28,62,119,99,99,127,127,99,99,99],
 T:[127,127,28,28,28,28,28,28,28,28],
 E:[127,127,96,96,126,126,96,96,127,127],
 R:[126,127,99,99,127,126,108,102,99,99],
 B:[126,127,99,99,126,127,99,99,127,126],
 O:[62,127,99,99,99,99,99,99,127,62],
 U:[99,99,99,99,99,99,99,99,127,62],
 N:[99,115,115,123,123,111,111,103,103,99],
 D:[124,126,103,99,99,99,99,103,126,124]}
 let a=$('logo');a.width=96
 let c=a.getContext('2d')
 for(let z=3;z>=0;z--)Array.from('SHATTERBOUND').forEach((ch,i)=>{
  glyph[ch].forEach((row,y)=>{
   c.fillStyle=z?['','#7664ad','#453778','#100f2b'][z]:['#fff','#f9faff','#eeeaff','#e9eaff','#f8f6ff','#d6d3ff','#ceceff','#bfb9ee','#ada2e3','#e5dcff'][y]
   for(let j=0;j<7;j++)if(row&(64>>j))c.fillRect(i*8+j,y+z,1,1)
  })
 })
}
title()
let touching=matchMedia('(pointer:coarse)').matches, keys=new Set(),sticks={},mouse=null,shoot=false,queued=false
const controls=$('touch')
function clear(){
 keys.clear();sticks={};shoot=queued=false
 for(let id of ['move','aim'])$(id).firstChild.style.transform=''
}
function screen(next){
 mode=next;clear()
 let home=mode==='home'||mode==='help'
 document.body.classList.toggle('play',!home)
 $('home').hidden=!home;$('pause').hidden=mode!=='play'
 controls.hidden=!touching||mode!=='play'
 $('overlay').hidden=mode==='play'||mode==='home'
 $('tips').hidden=mode!=='help';$('back').hidden=mode==='help'
 document.querySelector('h2').textContent=({pause:'Pause',help:'Steuerung',win:'Vorath besiegt',lose:'Kern erloschen'})[mode]||''
 $('again').textContent=({pause:'Weiter',help:'Zurück'})[mode]||'Erneut kämpfen'
 if(home)p=null
}
function start(){
 if($('start').disabled)return
 unlock();sound('ui');mouse=null;p=null;layout();reset();screen('play');render()
}
function again(){
 if(mode==='pause')screen('play')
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
  if(mode==='play')pause();else if(['pause','help'].includes(mode))again()
 }else if(e.code==='Enter'&&mode!=='play'&&document.activeElement.tagName!=='BUTTON')again()
 if(mode!=='play')return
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
  for(let o of [p,b,...shots,...fx]){o.x*=W/oldW;o.y*=H/oldH}
  bounds(p,11);bounds(b,37)
  if(b.kind==='warn')windup(b.attack)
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
$('dash').onpointerdown=()=>queued=true
function input(){
 let x=+keys.has('KeyD')-keys.has('KeyA')+(sticks.move?.x||0)
 let y=+keys.has('KeyS')-keys.has('KeyW')+(sticks.move?.y||0)
 let a=sticks.aim,aim=angle(p,mouse||b)
 if(a)aim=Math.hypot(a.x,a.y)<.45?angle(p,b):Math.atan2(a.y,a.x)
 let dash=queued;if(stop<=0)queued=false
 return {x,y,aim,fire:shoot||!!a,dash}
}
let last=performance.now(),acc=0
function loop(now){
 acc+=Math.min(.065,(now-last)/1000);last=now
 while(acc>=1/120){
  if(mode==='play')tick(1/120,input())
  acc-=1/120
 }
 if(p)render()
 requestAnimationFrame(loop)
}
layout()
arena.decode().then(()=>{$('start').disabled=false})
requestAnimationFrame(loop)
