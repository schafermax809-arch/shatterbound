// Local joint coordinates in the original paintings. Cut each piece once.
function cut(img,ox,oy,x,y,w,h,outline){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 g.translate(-x,-y);g.clip(new Path2D(outline))
 g.drawImage(img,-ox,-oy)
 return {c,x,y,w,h}
}
function part(piece,x,y,px,py,a=0,sx=1,sy=1){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy)
 ctx.drawImage(piece.c,piece.x-px,piece.y-py);ctx.restore()
}
function link(x,y,X,Y,width,color){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineCap='round'
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function ease(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function blend(a,z,u){return a+(z-a)*u}
// A support foot stays fixed in world coordinates during each step.
// The other foot travels from its last contact to a point ahead of the hip.
function footwork(r,dt,beast){
 const dx=b.x-r.x,dy=b.y-r.y,d=Math.hypot(dx,dy)
 r.x=b.x;r.y=b.y
 const walking=d>.001&&d<3&&['seek','guard','warn'].includes(b.kind)
 const stride=beast?23:20
 if(walking){
  for(const foot of r.feet){foot.x-=dx;foot.y-=dy}
  if(!r.step){
   const f=r.feet[r.next]
   r.step={startX:f.x,startY:f.y,distance:0}
  }
  const f=r.feet[r.next],step=r.step
  step.distance+=d
  const t=clamp(step.distance/stride,0,1)
  const reach=stride*.5
  f.x=blend(step.startX,dx/d*reach,ease(t))
  f.y=blend(step.startY,dy/d*reach,ease(t))
  f.lift=Math.sin(Math.PI*t)**2
  if(t===1){r.next=1-r.next;r.step=null}
 }else{
  r.step=null
  for(const f of r.feet){
   const settle=Math.exp(-dt*13)
   f.x*=settle;f.y*=settle;f.lift*=settle
  }
 }
 for(const f of r.feet){
  const limit=Math.max(1,Math.hypot(f.x,f.y)/(stride*.67))
  f.x/=limit;f.y/=limit
 }
 r.weight=r.feet[0].lift-r.feet[1].lift
 r.sway=blend(r.sway,r.weight,1-Math.exp(-13*dt))
 r.stride=(r.feet[0].x-r.feet[1].x)*r.yaw/stride+(r.feet[0].y-r.feet[1].y)*Math.sin(b.a)/stride
}
function stepRig(dt){
 const beast=run.scene==='kharos',k=b.kind,age=b.duration-b.left
 const r=b.rig??={face:1,turn:1,yaw:0,up:0,hit:0,x:b.x,y:b.y,
  feet:[{x:0,y:0,lift:0},{x:0,y:0,lift:0}],next:0,sway:0}
 const dx=Math.cos(b.a),dy=Math.sin(b.a)
 const follow=(key,value,speed)=>r[key]=blend(r[key]??0,value,1-Math.exp(-dt*speed))
 follow('yaw',dx,14);follow('up',ease((-dy-.22)*1.8),11)
 if(Math.abs(dx)>.22)r.face=Math.sign(dx)
 r.turn+=clamp(r.face-r.turn,-dt*13,dt*13)
 footwork(r,dt,beast)
 follow('hit',time-b.hit<.038?1:0,24)
 const wind=k==='warn',strike=k==='strike',rush=k==='rush'
 const heavy=['slam','crush','leap','wave'].includes(b.attack)
 // Hips initiate the lunge. The weapon catches up just before contact.
 const lead=beast?.175:.23
 const coil=wind?ease(age/(b.duration*.69)):0
 const release=wind?ease((lead-b.left)/(lead-.026)):0
 const contact=strike?1-.36*ease(age/b.duration):rush?.86:0
 follow('load',coil*(1-release),23)
 follow('swing',wind?release:contact,wind?39:strike||rush?26:9)
 follow('shoulder',r.load,wind&&release>.2?52:30)
 follow('reach',r.swing,wind?46:20)
 follow('brace',k==='guard'?1:0,12)
 follow('rage',b.phase===2?1:0,4)
 follow('roar',k==='break'?Math.sin(Math.PI*age/b.duration):0,14)
 follow('tired',k==='rest'?(b.frenzy?1:.32):0,8)
 follow('drop',k==='dead'?1:0,3.8)
 follow('rush',rush?1:0,21)
 follow('heavy',heavy?1:0,23)
 follow('air',k==='air'?Math.sin(Math.PI*age/b.duration):0,29)
 follow('cloth',r.sway*.18+r.load*.24-r.swing*.51-r.rush*.42+r.air*.25,6)
 // Keep the weapon on its attack arc even if the target crosses behind.
 if(wind&&(!r.winding||r.attack!==b.attack)){
  r.attack=b.attack
  r.side=dx<-.18?-1:1
  r.down=Math.max(0,dy)
 }
 r.winding=wind
 const side=r.side??1
 const thrust=['charge','thrust'].includes(r.attack)
 const overhead=['slam','wave'].includes(r.attack)
 const raise=overhead?2.16:thrust?.08:side<0?-.44:1.12
 const finish=overhead?-.42:blend(side<0?.94:-1.92,-.52,(r.down??0)**3)
 follow('blade',raise*r.load+finish*r.swing,wind?46:21)
}
function drawEnemy(){
 const r=b.rig
 if(!r)return
 const beast=run.scene==='kharos',t=clamp(1-b.left/b.duration,0,1)
 ctx.save();ctx.translate(b.x,b.y)
 ctx.fillStyle='#08041599';ctx.beginPath()
 ctx.ellipse(0,beast?45:54,53-r.air*24,11-r.air*5,0,0,tau);ctx.fill()
 if(b.kind==='dead')ctx.globalAlpha=1-ease((t-.52)/.48)
 if(b.phase===2)orb(0,0,85,beast?'#ff162570':'#ff401e99')
 if(beast)drawKharos(r,t)
 else drawVorath(r)
 ctx.restore()
 if(b.kind==='guard')label('◆ BLOCK',b.x,b.y-73,15,'#ffdfa0')
 if(beast&&b.kind==='warn')clawTell(t)
}
