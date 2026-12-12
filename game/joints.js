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
function limb(piece,x,y,X,Y,px,py,qx,qy){
 const len=Math.hypot(X-x,Y-y),base=Math.hypot(qx-px,qy-py)
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x))
 ctx.scale(len/base,1);ctx.rotate(-Math.atan2(qy-py,qx-px))
 ctx.drawImage(piece.c,piece.x-px,piece.y-py);ctx.restore()
}
// Solve a bent elbow or knee from its two end points.
function hinge(x,y,X,Y,length,side){
 const dx=X-x,dy=Y-y,d=Math.max(1,Math.hypot(dx,dy))
 const bend=Math.sqrt(Math.max(0,length*length-d*d*.25))*side/d
 return [(x+X)/2-dy*bend,(y+Y)/2+dx*bend]
}
function link(x,y,X,Y,width,color){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineCap='round'
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function ease(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function blend(a,z,u){return a+(z-a)*u}
// Only the simulation advances the pose. Rendering while paused never advances a joint.
function stepRig(dt){
 const beast=run.scene==='kharos',k=b.kind,age=b.duration-b.left
 const r=b.rig??={face:1,walk:0,turn:1,cycle:0,blade:0,yaw:0,up:0,hit:0}
 const active=k==='seek'||k==='guard',moving=active&&time-b.lastMove<.055
 const dx=Math.cos(b.a),dy=Math.sin(b.a)
 const follow=(key,value,speed)=>r[key]=blend(r[key]??0,value,1-Math.exp(-dt*speed))
 follow('walk',moving?1:0,17)
 follow('yaw',dx,14);follow('up',ease((-dy-.22)*1.8),11)
 if(Math.abs(dx)>.16)r.face=Math.sign(dx)
 r.turn+=clamp(r.face-r.turn,-dt*9,dt*9)
 r.cycle+=moving?Math.max(0,b.walk-(r.lastWalk??0))*Math.PI*.5*(beast?.91:.58):0
 r.lastWalk=b.walk
 follow('hit',time-b.hit<.055?1:0,22)
 const attacking=['strike','rush','air'].includes(k)
 const wind=k==='warn',heavy=['slam','crush','leap','wave'].includes(b.attack)
 const release=wind?ease((.125-b.left)/.125):0
 const load=wind?ease(age/(b.duration*.63))*(1-release):0
 follow('load',load,wind?28:34)
 follow('swing',wind?release:attacking?1:0,wind||attacking?38:9)
 follow('brace',k==='guard'?1:0,12)
 follow('rage',b.phase===2?1:0,4)
 follow('roar',k==='break'?Math.sin(Math.PI*age/b.duration):0,14)
 follow('tired',k==='rest'?(b.frenzy?1:.4):0,9)
 follow('drop',k==='dead'?1:0,3.8)
 follow('rush',k==='rush'?1:0,21)
 follow('heavy',heavy?1:0,23)
 follow('air',k==='air'?Math.sin(Math.PI*age/b.duration):0,29)
 // Keep angular inertia across the -π / π boundary and between combo hits.
 const thrust=['charge','thrust'].includes(b.attack)
 const base=b.phase===2?1.88:2.17
 const aim=b.a-base
 const arc=Math.atan2(Math.sin(aim),Math.cos(aim))
 const overhead=heavy?2.54:thrust?.48:1.64
 const ready=arc>0&&arc<2?-.74:overhead
 const delta=Math.atan2(Math.sin(arc-ready),Math.cos(arc-ready))
 const target=wind?ready*(load+release)+delta*release:attacking?arc:0
 const error=Math.atan2(Math.sin(target-r.blade),Math.cos(target-r.blade))
 r.blade+=clamp(error*(1-Math.exp(-dt*(wind||attacking?34:10))),-dt*32,dt*32)
 follow('cloth',r.walk*.35+r.load*.4+r.swing*.8+r.rush+r.air,6)
}
// The planted foot moves against travel while the other clears the floor.
function stridePose(r,side){
 const t=r.cycle+(side<0?Math.PI:0),s=Math.sin(t),c=Math.cos(t)
 return {step:r.walk*s,lift:r.walk*Math.max(0,c)**1.5}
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
