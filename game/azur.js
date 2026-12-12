// Draw AZUR directly at display resolution. The face remains round while
// three independently advected flames and their sparks follow the core.
function flameRibbon(nodes,width,paint){
 const edges=[[],[]]
 for(let i=0;i<nodes.length;i++){
  const prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(nodes.length-1,i+1)]
  const dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy)||1
  const w=width*(1-i/(nodes.length-1))**.81
  for(let side=0;side<2;side++){
   const k=(side?1:-1)*w/len
   edges[side].push({x:nodes[i].x-dy*k,y:nodes[i].y+dx*k})
  }
 }
 const contour=edges[0].concat(edges[1].reverse())
 ctx.beginPath();ctx.moveTo(contour[0].x,contour[0].y)
 for(let i=1;i<contour.length-1;i++){
  const a=contour[i],b=contour[i+1]
  ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)*.5,(a.y+b.y)*.5)
 }
 ctx.closePath();ctx.fillStyle=paint;ctx.fill()
}
function drawFlames(f){
 const t=time,boost=azur.cast/.13
 for(let side of [-1,1,0]){
  const phase=t*(side===1?10:side===-1?8:6.8)+side*2
  const reach=(side?19:29)+(side?4:5)*Math.sin(phase)+2*Math.cos(phase*1.67)+boost*5
  const nodes=[{x:side*7,y:1}]
  for(let i=1;i<=9;i++){
   const u=i/9,j=f.joints[i-1]
   // Moving waves travel from the base to the tip, not in unison.
   const wave=Math.sin(phase-6*u)*.64+Math.sin(phase*1.71-8*u)*.36
   const drift=side?side*(.63-.47*u):0
   const angle=drift+wave*(.51+u*.71)+j.x
   const ds=reach/9*(1+j.y)
   const prev=nodes[i-1]
   nodes.push({x:prev.x+Math.sin(angle)*ds,y:prev.y-Math.cos(angle)*ds})
  }
  const tip=nodes[9],g=ctx.createLinearGradient(0,0,tip.x,tip.y)
  g.addColorStop(0,'#0060ff');g.addColorStop(.58,'#047cff');g.addColorStop(1,'#43eeff')
  flameRibbon(nodes,side?6:9.6,g)
  flameRibbon(nodes.slice(0,8),side?3.5:6.4,'#16dfff')
  if(!side)flameRibbon(nodes.slice(0,6),4.3,'#daffff')
  const k=(t*.98+(side+1)*.33)%1
  ctx.save();ctx.globalAlpha*=Math.sin(Math.PI*k)
  glint(tip.x+Math.sin(phase*.5)*k*7,tip.y-8*k,3.1-k,'#9bffff',phase*.23)
  ctx.restore()
 }
}
function drawFace(f){
 const t=time
 const halo=ctx.createRadialGradient(-2,-2,7,0,0,14.4)
 halo.addColorStop(0,'#efffff');halo.addColorStop(.34,'#7cffff')
 halo.addColorStop(.69,'#00cbff');halo.addColorStop(1,'#1252eb')
 function oval(x,y,rx,ry,col,angle=0){
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill()
 }
 oval(0,0,14,13.3,halo)
 const x=f.lookX*2.35,y=f.lookY*1.55
 oval(x*.6,y*.6,10.5,9.5,'#161d8a')
 oval(x*.6,y*.6-.4,9.6,8.6,'#090d39')
 // Quick eyelid closure, with occasional paired blinks.
 const cycle=t%6.4
 const blink=clamp(Math.min(...[1.46,4.87,5.15].map(at=>Math.abs(cycle-at)))/.085,.08,1)
 for(const side of [-1,1]){
  const eyeX=x+side*4.25,eyeY=y-.35
  const h=blink*(3.92-.85*azur.cast/.13)
  oval(eyeX,eyeY,2.35,h*1.2,'#0dccff',side*.1)
  oval(eyeX,eyeY-.24,1.76,h,'white',side*.1)
 }
 ctx.save();ctx.rotate(.55*Math.sin(t*4))
 arcLight(11.9,1.35,2.37,'#e1ffff',1.25)
 ctx.restore()
}
function drawCore(){
 if(!azur.hp)return
 const t=bond.transition,u=progress(),enter=t?.kind==='enter',f=azur.flame
 if(enter&&u>.45)return
 ctx.save()
 const bob=Math.sin(time*4.3)*2.1+Math.sin(time*7.4)*.68
 const trail=[{x:azur.x,y:azur.y+bob},...azur.path.slice().reverse()]
 if(trail.length>2){
  ctx.save();ctx.globalCompositeOperation='lighter'
  flameRibbon(trail,8,'#0546f380');flameRibbon(trail,3,'#28e5ffbd')
  for(let i=1;i<trail.length;i+=2){
   const q=trail[i],k=(time-q.t)/.19
   glint(q.x+Math.sin(q.t*42)*6,q.y-k*14,2*(1-k),'#5efcff',k)
  }
  ctx.restore()
 }
 ctx.translate(azur.x,azur.y)
 if(!t){
  ctx.fillStyle='#0107259c';ctx.beginPath();ctx.ellipse(0,15,12,4,0,0,tau);ctx.fill()
  if(bond.started){ctx.save();ctx.rotate(azur.a);glint(22,0,3,'#ebffff');ctx.restore()}
 }
 const alpha=enter?clamp((.45-u)*6,0,1):t?clamp(u*3,0,1):1
 ctx.globalAlpha=alpha*(azur.immune>0?.77+.22*Math.cos(time*19):1)
 ctx.translate(0,t?0:bob)
 orb(0,0,32+3*Math.sin(time*5),'#007bffcd')
 drawFlames(f)
 drawFace(f)
 if(azur.cast>0){
  ctx.rotate(azur.a)
  glint(15,0,12*azur.cast/.13,'#edffff')
 }
 ctx.restore()
}
