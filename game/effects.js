// Short-lived visual events use simulation time, so pause and hitstop freeze them.
let effects=[]
function effect(kind,o,life,a=0,radius=0){
 effects.push({form:formNow(),kind,x:o.x,y:o.y,born:time,life,a,radius})
}
function stroke(path,color,width){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)
}
function arcLight(r,start,end,color,w){
 ctx.beginPath();ctx.arc(0,0,r,start,end)
 ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
}
function glint(x,y,r,color,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
 ctx.fillStyle=color
 ctx.fill(new Path2D('M-1 0 Q-.09 -.04 0 -.63 Q.08 -.04 1 0 Q.08 .04 0 .63 Q-.09 .04 -1 0'))
 ctx.restore()
}
// Palettes run from shadow through reflected light to the hot edge.
const steel=['#49280f','#cd6d22','#ffce71','#fff6cf']
const ember=['#5f1006','#fa3906','#ff951d','#fff8b3']
const blood=['#420520','#dc0631','#ff4952','#ffecda']
const azure=['#13148c','#215dff','#19dfff','#f2ffff']
function palette(form){return [steel,ember,blood][form]}
function formNow(){return run.scene==='kharos'?2:b.phase-1}
// Stable variation for paused frames, independent of the combat RNG.
function noise(i){const v=Math.sin(i*102.83+2.1)*4358.1;return v-Math.floor(v)}
function aura(g,x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
}
function fleck(g,x,y,a,len,w,color){
 const u=Math.cos(a),v=Math.sin(a)
 g.fillStyle=color;g.beginPath();g.moveTo(x-u*len,y-v*len)
 g.lineTo(x-v*w,y+u*w);g.lineTo(x+u*len*.26,y+v*len*.26)
 g.lineTo(x+v*w,y-u*w);g.fill()
}
function glitter(g,x,y,r,p,a=0){
 aura(g,x,y,1+r*1.6,p[2]+'88')
 for(let j=0;j<4;j++)fleck(g,x,y,a+j*Math.PI/2,r*(j%2?.54:1),r*.096,p[3])
}
// Variable-width ink strokes. Both sides follow the tangent of a cubic.
function brushLine(g,q,width,paint,torn=0,steps=22){
 const [x,y,a,b,c,d,X,Y]=q
 g.beginPath()
 for(const sign of [-1,1])for(let i=0;i<=steps;i++){
  const t=sign===1?1-i/steps:i/steps,k=1-t
  const dx=k*k*(a-x)+2*k*t*(c-a)+t*t*(X-c),dy=k*k*(b-y)+2*k*t*(d-b)+t*t*(Y-d)
  const w=sign*width*Math.sin(Math.PI*t)*(.44+.85*t)*(1-torn*noise(i+sign))/Math.max(.1,Math.hypot(dx,dy))
  g.lineTo(k*k*k*x+3*k*k*t*a+3*k*t*t*c+t*t*t*X-dy*w,k*k*k*y+3*k*k*t*b+3*k*t*t*d+t*t*t*Y+dx*w)
 }
 g.closePath();g.fillStyle=paint;g.fill()
}
function slash(g,form,t,r,reverse=false){
 const p=palette(form),wild=form===2,k=1-t
 const sweep=1-Math.pow(1-Math.min(1,t*3+.14),2)
 g.save();g.scale(r/145,(reverse?-1:1)*r/145)
 g.globalAlpha*=Math.min(1,k*1.65)
 const lanes=wild?3:1
 for(let j=0;j<lanes;j++){
  const finish=Math.min(1,sweep*(1.12-.06*j)),start=t*t*.97
  if(start>=finish)continue
  const point=(u,off=0)=>{
   const a=-1.87+u*3.48
   const reach=92+44*Math.sin(u*2.7)+off+5*t
   return wild?[25+Math.sin(u*2.65)*72+21*j+off, -95+184*u-7*j-17*Math.sin(u*4)]:
    [Math.cos(a)*reach,Math.sin(a)*reach*.78-12+22*u]
  }
  function trail(lo,hi,offset,width,color,ragged=0){
   if(hi<=lo)return
   g.beginPath()
   for(let side of [-1,1])for(let i=0;i<=32;i++){
    const u=side<0?i/32:1-i/32
    const a=lo+(hi-lo)*u
    const w=width*Math.sin(Math.PI*u)**.74*(.57+u*.88)*(1-ragged*noise(i+31*j))
    const [x,y]=point(a,offset+side*w)
    g.lineTo(x,y)
   }
   g.closePath();g.fillStyle=color;g.fill()
  }
  if(start<.18&&finish>.42){
   const q=wild?[44,4+j*9,70,-8+j*4,84,8+j*6,101+j*16,24+j*9]:[28,-25,67,-42,104,-55,128,-2]
   brushLine(g,q,(wild?5:17)*k,p[1]+'74',.81)
   brushLine(g,q,(wild?2:4)*k,p[2]+'af',.36)
  }
  const thick=(wild?7:21)*k
  trail(start,finish,-thick*.6,thick*1.6,p[0]+'ae',.34)
  trail(start,finish,-thick*.38,thick,p[1]+'ee',.29)
  g.globalCompositeOperation='lighter'
  const [x,y]=point((finish+start)*.5)
  aura(g,x,y,wild?41:85,p[1]+'8a')
  trail(start,finish,0,thick*.57,p[2]+'ab',.24)
  trail(start,finish,thick*.12,thick*.24,p[3])
  trail(start,finish,thick*.54,1.3*k,p[3])
  for(let i=0;i<(wild?5:13);i++){
   const lo=start+noise(i+3)*(finish-start)*.78
   trail(lo,Math.min(finish,lo+.09+noise(i+11)*.23),(noise(i+5)-.64)*thick*2.6,.6+noise(i)*k*2,p[2]+'b0',.32)
  }
  g.globalCompositeOperation='source-over'
 }
 g.globalCompositeOperation='lighter'
 for(let i=0;i<38;i++){
  const u=noise(i)
  if(u>sweep)continue
  const a=-1.6+u*3.1,d=100+noise(i+42)*39+t*noise(i+4)*87
  const x=d*Math.cos(a),y=d*Math.sin(a)*.74+40*t*t
  fleck(g,x,y,a+1.12,(3+noise(i+10)*19)*k,.5+noise(i+27)*1.45*k,p[i%3+1])
 }
 const [x,y]=wild?[118,-16]:[127,0]
 glitter(g,x,y,30*Math.max(0,1-t*2.25),p,wild?-.75:.34)
 g.restore()
}
function shatter(g,form,t,r,wave=false){
 const p=palette(form),k=1-t,u=1-k**5
 g.save()
 aura(g,0,0,r*1.22,p[0]+'d9')
 for(let i=0;i<14;i++){
  g.save();g.rotate(i*tau/14+.33*noise(i))
  const length=r*(.58+.46*noise(i+12))*u
  if(!wave){
   // A dark broken seam with a narrowing vein of light inside.
   const vein=new Path2D(),lip=new Path2D()
   const count=6+Math.floor(noise(i+42)*4)
   let x=0,y=0
   function fissure(X,Y,w){
    const len=Math.max(1,Math.hypot(X-x,Y-y)),nx=(Y-y)/len*w,ny=(x-X)/len*w
    for(const shape of [lip,vein]){
     const z=shape===lip?1.9:.66
     shape.moveTo(x+nx*z,y+ny*z);shape.lineTo(X+nx*z*.41,Y+ny*z*.41)
     shape.lineTo(X-nx*z*.47,Y-ny*z*.47);shape.lineTo(x-nx*z*.8,y-ny*z*.8);shape.closePath()
    }
   }
   for(let j=1;j<=count;j++){
    const seed=i*17+j
    const X=length*j/count,Y=(noise(seed)-.5)*29
    const w=(.6+noise(seed+13)*4.3)*(1.23-j/count)
    fissure(X,Y,w)
    x=X;y=Y
    if(noise(seed+5)>.68)fissure(x+length*.16,y+(noise(seed+19)-.5)*56,w*.58)
   }
   g.fillStyle='#0e0815';g.fill(lip)
   g.fillStyle=p[2];g.fill(vein)
   aura(g,length*.55,0,37,p[1]+'55')
  }
  const edge=r*u*(wave?1:.89+.15*noise(i+31)),dy=(noise(i+3)-.5)*8
  g.globalCompositeOperation='lighter'
  const stroke=[edge-8,dy-27,edge+3,dy-16,edge+5,dy+12,edge-6,dy+32]
  brushLine(g,stroke,(4+7*noise(i))*k,p[1]+'94',.58,13)
  brushLine(g,stroke,2.1*k,p[3],.33,12)
  if(!wave&&i%3!==1){
   aura(g,length,0,42*k+4,p[1]+'80')
   const h=6+noise(i+16)*38*k
   brushLine(g,[length*.5,0,length,0,length+8,-12,length+h,4],7*k,p[2]+'93',.74,14)
  }
  g.restore()
 }
 g.globalCompositeOperation='lighter'
 aura(g,0,0,125*k+1,p[2]+'bd')
 g.restore()
}
function debris(g,form,t,r){
 const p=palette(form),k=1-t
 g.save()
 for(let i=0;i<40;i++){
  const a=noise(i+1)*tau,d=r*(.46+noise(i+88)*.62)*(1-k**3)
  const x=Math.cos(a)*d,y=Math.sin(a)*d*.78-4*t*k*(14+noise(i+13)*55)
  if(i%3){
   fleck(g,x,y,a-.38,17*k*noise(i+16),1.5*k,p[2+i%2])
  }else{
   const w=(3+noise(i+3)*8)*k
   g.save();g.translate(x,y);g.rotate(a+t*7);g.scale(w,w)
   g.fillStyle='#171323';g.fill(stoneChip)
   g.fillStyle=p[2];g.fill(chipEdge);g.restore()
  }
 }
 g.restore()
}
const stoneChip=new Path2D('M-1 0L-.4 -1.3L.8 -.6L1 .8L-.5 1Z')
const chipEdge=new Path2D('M-1 0L-.4 -1.3L.8 -.6L-.3 -.7Z')
function comet(g,p,length,width,clock){
 g.save()
 const l=length,w=width
 aura(g,0,0,w*3.6,p[1]+'ee')
 for(let j=0;j<4;j++){
  const side=j%2?1:-1,spin=Math.sin(clock*29+j*5)
  const q=[-l*(1-j*.12),side*spin*w,-l*.56,side*(j+1)*w*.54,-l*.3,-side*w*spin,4,0]
  brushLine(g,q,w*(j===0?.85:.22),p[j===0?1:2],.4,13)
 }
 g.globalCompositeOperation='lighter'
 brushLine(g,[-l,0,-l*.6,1,-l*.11,-1,6,0],w*.37,p[2],.18,13)
 aura(g,0,0,w*2,p[2])
 fleck(g,2,0,0,w*2,w*.56,p[3])
 for(let i=0;i<5;i++){
  const u=(clock*3+noise(i))%1
  fleck(g,-u*l,(i%2?-1:1)*w*(.45+u*.88),0,6*(1-u),1-u,p[2])
 }
 g.restore()
}
function projectile(s){
 const hot=s.enemy,p=hot?ember:coreDef().colors,age=time-s.born
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a)
 if(s.secondary)ctx.scale(.57,.57)
 if(hot){
  const grow=.46+.54*clamp(age*5,0,1)
  ctx.scale(grow,grow)
 }
 comet(ctx,p,Math.min(hot?37:s.plasma?42:68,age*(hot?168:520)+8),hot?10:s.plasma?8:7,time)
 if(hot||s.plasma){
  ctx.rotate(time*(hot?7:-9))
  ctx.fillStyle=hot?'#ff8b21':p[2]
  ctx.beginPath();ctx.arc(0,0,5,0,tau);ctx.fill()
  for(let i=0;i<2;i++){
   ctx.rotate(Math.PI)
   brushLine(ctx,[-10,1,-7,-13,7,-9,12,-2],1.6,p[3],.25,10)
  }
  glint(0,0,9,p[3])
 }
 ctx.restore()
}
function impactFlash(g,p,t,size){
 const k=1-t
 g.save();g.globalCompositeOperation='lighter'
 aura(g,0,0,size*k*1.7+1,p[1]+'bd')
 glitter(g,0,0,k*k*size,p,-.42)
 for(let j=0;j<17;j++){
  const a=noise(j+13)*tau,d=size*(.35+noise(j+84))*(1-k**3)
  fleck(g,Math.cos(a)*d,Math.sin(a)*d+13*t*t,a,size*.7*k*noise(j+1),2*k,p[j%3+1])
 }
 g.restore()
}
function wake(g,form,t,dash=false){
 const p=dash?coreDef().colors:palette(form),w=dash?13:31
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<5;i++){
  const side=i%2?-1:1,k=1-t,d=w*side*(.35+noise(i)*.83)
  brushLine(g,[-(40+i*12+30*t),d*1.32,-38,d*.62,-30,d*1.3,8,d*.5],(i+2)*k,p[i%2+1]+'6a',.48,12)
  fleck(g,-26-i*t*27,d+t*5,0,k*13,1.3*k,p[2])
 }
 g.restore()
}
function lance(g,form,t,r){
 const p=palette(form),k=1-t
 g.save();g.translate(r*(.74+.26*Math.min(1,t*6)),0)
 g.globalAlpha*=Math.min(1,k*1.4)
 comet(g,p,r*.85,(14+6*Math.sin(t*7))*k,time)
 for(let i=0;i<7;i++){
  const y=(noise(i)-.5)*57
  brushLine(g,[-r*.87,y,-r*.45,y*1.7,-48,y*.6,-4,0],k*2,p[2],.32,12)
 }
 glitter(g,0,0,30*k*k,p,.15)
 g.restore()
}
// Preview and combat use the same draw routines and the same contact poses.
function paintEffect(g,kind,form,t,r,floor){
 if(t<0||t>=1)return
 g.save()
 const k=1-t,p=palette(form)
 g.globalAlpha*=Math.min(1,2*k)
 if(kind==='slam'){
  if(floor)shatter(g,form,t,r)
  else debris(g,form,t,r)
 }else if(floor){
  if(kind==='wave')shatter(g,form,t,r,true)
  if(kind==='rush'||kind==='dash')wake(g,form,t,kind==='dash')
  if(kind==='echo'||kind==='tremor'){
   const blue=kind==='echo',rad=r*(blue?1-k**4:1),color=blue?coreDef().colors:blood
   for(let j=0;j<18;j++){
    g.rotate(tau/18)
    brushLine(g,[rad-5,-30,rad+3,-6,rad+2,15,rad-6,32],blue?5*k:2.6,color[2],.4,11)
    fleck(g,rad*(blue?1:1-.56*k),0,.1,10,1.5,color[3])
   }
  }
 }else if(kind==='swing'||kind==='claw'||kind==='backhand'){
  slash(g,form,t,r,kind==='backhand')
 }else if(kind==='thrust')lance(g,form,t,r)
 else if(kind==='break'||kind==='hurt'||kind==='hit'||kind==='fracture'||kind==='block'){
  const c=kind==='break'?p:kind==='block'?steel:kind==='hurt'?blood:coreDef().colors
  impactFlash(g,c,t,kind==='break'?98:kind==='hit'?25:43)
 }
 g.restore()
}
function drawEffects(ground){
 for(const e of effects){
  if(e.kind!=='slam'&&ground!==['rush','wave','dash','tremor','echo'].includes(e.kind))continue
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a)
  paintEffect(ctx,e.kind,e.form,(time-e.born)/e.life,e.radius,ground)
  ctx.restore()
 }
}
// Each tell stays close to the moving figure. No hitbox outline is needed.
function anticipation(){
 if(b.kind!=='warn')return
 const t=clamp(1-b.left/b.duration,0,1),hot=b.attack==='charge'
 ctx.save();ctx.globalCompositeOperation='lighter'
 ctx.translate(b.x,b.y)
 if(b.attack==='thrust'){
  ctx.rotate(b.a)
  stroke(new Path2D('M12 0H65'),'#ffbb64',1.7)
  glint(35+t*32,0,9+t*8,'#ffffb3')
 }else if(hot){
  ctx.rotate(b.a)
  for(let i=0;i<9;i++){
   const y=(i%2?-1:1)*(9+i*3),x=-30-(time*136+i*17)%48
   const g=ctx.createLinearGradient(x-20,y,x+22,y)
   g.addColorStop(0,'transparent');g.addColorStop(1,'#ff9b47')
   stroke(new Path2D('M'+(x-20)+' '+y+' l42 '+(-y*.2)),g,1+t)
  }
  glint(32,0,14+12*t,'#ffac51')
 }else if(b.attack==='wave'){
  for(let i=0;i<(b.phase===1?10:12);i++){
   const a=b.a+i*tau/(b.phase===1?10:12),r=40+14*t
   const x=Math.cos(a)*r,y=Math.sin(a)*r
   orb(x,y,11,'#ff4a0aca');glint(x,y,4+4*t,'#ffce87',a)
  }
 }else{
  const side=Math.cos(b.a)>.707?-1:1
  ctx.translate(0,-54)
  if(b.attack==='slam'){
   for(let i=0;i<10;i++){
    const a=i*2.4+time*3,r=(1-t)*42+4
    glint(Math.cos(a)*r,Math.sin(a)*r,6,'#ffca73',a)
   }
   orb(0,0,18+t*28,'#ff5a14de')
  }else{
   ctx.scale(side,1)
   stroke(new Path2D('M-23 -1 Q10 -9 36 -15'),'#ff7935',3)
   glint(36,-15,14+t*13,'#fff2bd',-.22)
  }
 }
 if(b.left<.19)glint(0,0,45*Math.sin(Math.PI*b.left/.19),'#fff1c7')
 ctx.restore()
}
