// The studio is independent of the combat clock and never mutates a live encounter.
const film=$('film'),brush=film.getContext('2d')
let selected=0,frame=0,playing=true,then=0,elapsed=0,painted=''
function sequence(){
 return [horizontal[selected],overhead[selected],runCels,dashCels,restCels,fallen,jumpCels][$('clip').selectedIndex]
}
function selectForm(i){
 selected=i
 document.querySelectorAll('#forms button').forEach((el,j)=>{
  el.setAttribute('aria-pressed',String(i===j));el.onclick=()=>selectForm(j)
 })
 $('clip').options[6].hidden=i!==2
 if(i!==2&&$('clip').selectedIndex===6)$('clip').selectedIndex=0
 frame=elapsed=0;painted=''
}
function playFilm(on){
 playing=on;$('freeze').textContent=on?'Ⅱ':'▶'
 $('freeze').setAttribute('aria-label',on?'Animation anhalten':'Animation abspielen')
}
function jog(step){
 playFilm(false)
 const n=sequence().length
 frame=(frame+step+n)%n;elapsed=.024
}
selectForm(0)
$('prev').onclick=()=>jog(-1);$('next').onclick=()=>jog(1)
$('freeze').onclick=()=>playFilm(!playing)
$('clip').onchange=()=>{frame=elapsed=0;painted='';playFilm(true)}
function studio(now){
 requestAnimationFrame(studio)
 const dt=Math.min(.09,(now-then)/1000);then=now
 if(mode!=='home'||$('start').disabled)return
 const seq=sequence(),index=$('clip').selectedIndex
 const fps=[15,13,12,12,6,6,10][index]
 if(playing){
  elapsed+=dt*Number($('speed').value)
  const hold=frame===seq.length-1&&[0,1,5,6].includes(index)?.38:0
  if(elapsed>=1/fps+hold){elapsed-=1/fps+hold;frame=(frame+1)%seq.length}
 }
 const age=frame+elapsed*fps
 const hit=seq.length-3
 const fxKind=index===0?(selected===2?'claw':'swing'):index===1||index===6?'slam':index===3?'rush':index===5?'break':''
 const progress=index===3?(age%1)*.52+.08:index===5?age/4:(age-hit+.46)/(index===0?.37:.47)/fps
 const phase=fxKind&&progress>=0&&progress<1?Math.floor(progress*24):-1
 const key=[selected,index,frame,phase,film.clientWidth,film.clientHeight].join('/')
 if(key===painted)return
 painted=key
 const dpr=Math.min(devicePixelRatio,2),w=Math.round(film.clientWidth*dpr),h=Math.round(film.clientHeight*dpr)
 if(film.width!==w||film.height!==h){film.width=w;film.height=h}
 const bg=selected===2?scenery.wrath:arena
 const zoom=Math.max(w/bg.width,h/bg.height)
 brush.drawImage(bg,(w-zoom*bg.width)/2,(h-zoom*bg.height)/2,zoom*bg.width,zoom*bg.height)
 const light=brush.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.64)
 light.addColorStop(0,'#090d2014');light.addColorStop(1,'#040615df')
 brush.fillStyle=light;brush.fillRect(0,0,w,h)
 const size=Math.min(w/362,h/294),feet=h*.72
 const x=w*(index===0?.42:.5)
 function layer(ground){
  if(phase<0)return
  brush.save()
  brush.translate(x,feet-(selected===2?47:54)*size/.83)
  brush.scale(size/.83,size/.83)
  if(fxKind==='slam'){brush.translate(0,20);brush.scale(1,.74)}
  paintEffect(brush,fxKind,selected,progress,index===6?94:136,ground)
  brush.restore()
 }
 layer(true)
 const jump=index===6?[0,0,25,48,29,0,0,0][frame]:0
 brush.fillStyle='#080613ac';brush.beginPath();brush.ellipse(x,feet,55*size,9*size,0,0,tau);brush.fill()
 drawCel(brush,selected,seq[frame],x,feet-size*jump,size)
 layer(false)
 $('count').textContent=String(frame+1).padStart(2,'0')+' / '+seq.length
}
requestAnimationFrame(studio)
const startTrial=start
start=$('start').onclick=()=>{
 if($('start').disabled)return
 startTrial()
 p=azur.vessel=shell;shell.status='occupied';bond.started=true
 enterScene(selected===2?'kharos':'vorath')
 if(selected===1){b.phase=2;b.hp=b.max/2}
 render()
}
$('back').textContent='Zur Vorschau'
// A test duel finishes at the preview, without unlocking any seals.
const activeEncounter=encounter
encounter=dt=>{
 if(b.kind==='dead'&&b.left<=dt){screen('home');return}
 activeEncounter(dt)
}