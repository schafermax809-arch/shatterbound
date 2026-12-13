// Standalone animation trial. A cel is always a single complete illustration.
// Banks 0–15: locomotion, 16–31: attacks, 32–47: breakdowns and charges.
const cels=[0,1,2].map(n=>['a','b','c'].map(suffix=>{
 const img=new Image()
 img.src='assets/test-'+n+suffix+'.webp'
 scenery['cel'+n+suffix]=img
 return img
}))
const restCels=[0,1,2,3,2,1]
const runCels=[4,5,6,7,8,9,10,11]
const fallen=[12,13,14,15]
const horizontal=[
 [16,32,17,33,18,34,19,35,36,37,20,38,39,21,22,23],
 [16,32,17,33,18,34,19,35,36,37,38,39,21,22,23],
 [16,32,17,33,18,34,35,19,36,37,20,21,38,39,22,23]
]
const overhead=[
 [24,25,26,27,28,40,41,42,43,29,30,31],
 [24,25,26,27,28,40,41,42,43,29,30,31],
 [24,25,40,41,28,42,43,29,30,31]
]
const dashCels=[44,45,46,47]
const jumpCels=[24,25,26,27,28,29,30,31]
function atFrame(seq,u){return seq[clamp(Math.floor(u*seq.length),0,seq.length-1)]}
function drawCel(g,form,id,x,y,size,face=1){
 const atlas=cels[form][id>>4]
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(face,1)
 g.drawImage(atlas,(id%4)*256,((id>>2)%4)*208,256,208,-128*size,-181*size,256*size,208*size)
 g.restore()
}
// Existing simulation hook. No joint solver or limb images are loaded in this build.
function stepRig(dt){
 const anim=b.flip??={face:1,walk:0,x:b.x,y:b.y}
 const dx=b.x-anim.x,dy=b.y-anim.y
 anim.x=b.x;anim.y=b.y
 if(b.kind==='seek'||b.kind==='guard'||b.kind==='warn'){
  if(Math.abs(Math.cos(b.a))>.2)anim.face=Math.sign(Math.cos(b.a))
  anim.walk+=Math.hypot(dx,dy)
 }
}
function combatCel(form,t){
 const action=b.attack,k=b.kind,monster=form===2
 if(k==='dead')return atFrame(fallen,t*1.52)
 if(k==='break')return atFrame([12,13,14,13,12,1,0],t)
 if(k==='rush')return atFrame(dashCels,t*1.45)
 if(k==='air')return atFrame([26,27,28],t)
 if(k==='guard')return atFrame([0,1,2,1],t)
 if(k==='seek'||k==='rest'){
  if(k==='rest'&&b.frenzy&&t<.65)return 25
  if(k==='seek'&&time-b.lastMove<.064)return runCels[Math.floor(b.flip.walk/(monster?10:7))%8]
  if(time-b.hit<.074)return 12
  return restCels[Math.floor(time*6)%6]
 }
 if(k==='warn'||k==='strike'){
  const prep=k==='warn'
  if(action==='leap')return prep?atFrame([0,24,25],t):atFrame([29,30,31],t)
  if(['drive','charge','thrust'].includes(action))return prep?atFrame([0,1,24,25,44,45],t):atFrame([47,46,45,44],t)
  const heavy=['crush','slam','wave'].includes(action)
  const seq=heavy?overhead[form]:horizontal[form]
  if(action==='backhand')return prep?atFrame([23,22,39,38,21,20,37],t):atFrame([36,19,18,17],t)
  const hit=seq.length-3
  // Put the extended pose on the first damage tick. Accelerate through contact.
  if(!prep)return seq[hit+Math.min(2,Math.floor(t*3))]
  const pivot=hit-(heavy?3:4)
  const cut=1-Math.min(.39,(heavy?.16:.185)/b.duration)
  const frame=t<cut?t/cut*pivot:pivot+(t-cut)/(1-cut)*(hit-pivot)
  return seq[Math.min(hit-1,Math.floor(frame))]
 }
 return 0
}
function drawEnemy(){
 const monster=run.scene==='kharos',form=monster?2:b.phase-1
 const t=clamp(1-b.left/b.duration,0,1),k=b.kind,high=k==='air'?Math.sin(t*Math.PI):0
 const y=b.y+(monster?47:54),rise=high*Math.min(116,b.y-46)
 ctx.save()
 ctx.fillStyle='#070617a6';ctx.beginPath()
 ctx.ellipse(b.x,y,49-high*20,10-high*4,0,0,tau);ctx.fill()
 if(b.phase===2)orb(b.x,b.y-rise,84,'#ff401e89')
 if(k==='dead')ctx.globalAlpha=clamp((1-t)*4,0,1)
 const id=combatCel(form,t)
 if(b.flash>0)ctx.filter='brightness(1.38)'
 drawCel(ctx,form,id,b.x,y-rise,.83,b.flip.face)
 ctx.restore()
 if(monster&&k==='warn')clawTell(t)
 if(k==='guard')label('◆ BLOCK',b.x,b.y-73,15,'#ffdfa0')
}
function clawTell(t){
 const heavy=['crush','leap'].includes(b.attack)
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a)
  if(b.attack==='drive'){
   for(let j=-1;j<=1;j++){
    const d=23+45*t
    stroke(new Path2D('M'+(-d)+' '+j*14+'L18 '+j*8),'#ff6549',2)
   }
   glint(24,0,17+12*t,'#fff8ce')
  }else if(heavy){
   ctx.rotate(-b.a)
   const top=b.attack==='leap'?34:-62
   for(let j=0;j<10;j++){
    const a=j*tau/10+time*3
    glint(Math.cos(a)*(47-t*31),top+Math.sin(a)*(22-13*t),5+t*8,'#ffb56e',a)
   }
   orb(0,top,10+24*t,'#ff3220')
  }else for(let i=-1;i<=1;i++){
   const l=43+t*25
   stroke(new Path2D('M22 '+i*11+' L'+l+' '+i*17),'#ff5846',1+t)
   glint(l,i*17,6+t*t*16,'#ffe7ba')
  }
  ctx.restore()
}
function landing(){
 const {x,y}=b.goal,u=1-b.left/b.duration
 ctx.save();ctx.translate(x,y)
 orb(0,0,50+40*u,'#28000fe8')
 for(let i=0;i<8;i++){ctx.rotate(tau/8);glint(49-28*u,0,8,'#ff8065')}
 if(showZones)arcLight(b.range,0,tau,'#ff8971',2)
 ctx.restore()
}
