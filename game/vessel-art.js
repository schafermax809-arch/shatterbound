const suitCache=new Map()
function suitSprite(id,dir=0,frame=0,dormant=false){
 const key=[id,dir,frame,dormant?'off':run.core].join('/')
 if(suitCache.has(key))return suitCache.get(key)
 const c=document.createElement('canvas');c.width=c.height=160
 const g=c.getContext('2d')
 if(id==='knight'){
  if(dormant)return dormantKnight()
  const src=getPose(1,dir,frame)
  if(run.core==='azur')return src
  g.drawImage(src,0,0,160,160)
 }else{
  const side=dir%2,idx=frame>3?frame:4*(side?1:dir)+frame
  if(dir===1){g.translate(160,0);g.scale(-1,1)}
  g.drawImage(scenery[id],idx%4*208,Math.floor(idx/4)*208,208,208,0,0,160,160)
 }
 return tintSuit(c,g,key,dormant)
}
function tintSuit(c,g,key,dormant){
 // Cache a luminance-preserving tint for blue enamel and visors.
 // Local file URLs can draw sprites but browsers forbid reading their pixels.
 if(location.protocol==='file:'){
  const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height
  const out=copy.getContext('2d')
  out.filter=dormant?'grayscale(1) brightness(.61)':run.core==='azur'?'none':run.core==='ignis'?'hue-rotate(174deg)':'hue-rotate(221deg)'
  out.drawImage(c,0,0);suitCache.set(key,copy);return copy
 }
 const img=g.getImageData(0,0,c.width,c.height),d=img.data
 for(let i=0;i<d.length;i+=4){
  const r=d[i],v=d[i+1],b=d[i+2]
  if(dormant){
   const grey=(r+v+b)*.205
   d[i]=grey;d[i+1]=grey;d[i+2]=grey*1.1
  }else if(b>r*1.35&&b>v*.96&&b-r>38&&b>95&&run.core!=='azur'){
   d[i]=b;d[i+1]=run.core==='volt'?b*.82:v*.49;d[i+2]=r*.7
  }
 }
 g.putImageData(img,0,0);suitCache.set(key,c);return c
}
const restingFlame={joints:Array.from({length:9},()=>({x:0,y:0})),lookX:0,lookY:0}
function elementSprite(id,x,y,scale=1,active=false){
 const c=cores[id].colors,fire=id==='ignis',phase=time*(fire?9:15)
 const f=active?azur.flame:restingFlame
 ctx.save();ctx.translate(x,y+Math.sin(phase*.47)*2);ctx.scale(scale,scale)
 aura(ctx,0,0,36,c[1]+'ad')
 if(id==='azur'){
  drawFlames(f);drawFace(f);ctx.restore();return
 }
 if(fire){
  for(let i=-2;i<=2;i++){
   const nodes=[],len=31-Math.abs(i)*6+4*Math.sin(phase+i*5)
   for(let j=0;j<=9;j++){
    const u=j/9
    nodes.push({x:i*(4+3*u)+u*(6*Math.sin(phase+i*3-u*6)+f.joints[Math.min(j,8)].x*18),y:3-u*len})
   }
   flameRibbon(nodes,7,c[1]);flameRibbon(nodes.slice(0,8),5,c[2])
   flameRibbon(nodes.slice(0,6),3,c[3])
   const u=(time*1.35+i*.21+1)%1
   fleck(ctx,i*7+Math.sin(phase+i)*3,-9-26*u,-1.3,5*(1-u),1.2,c[3])
  }
 }else{
  for(let j=0;j<5;j++){
   ctx.save();ctx.rotate(j*tau/5+.28*Math.sin(time*5+j))
   const tip=22+4*Math.sin(phase+j)
   const bolt=new Path2D('M8 -2 L18 -6 L16 -1 L'+tip+' -3 L12 5 L13 1 L8 4Z')
   stroke(bolt,c[1],1.7);ctx.fillStyle=c[3];ctx.fill(bolt)
   glint(tip,-3,3,c[3],phase*.2);ctx.restore()
  }
 }
 const halo=ctx.createRadialGradient(-2,-3,6,0,0,14)
 ;[c[0],c[3],c[2],c[1],c[0]].forEach((col,i)=>halo.addColorStop([0,.52,.71,.92,1][i],col))
 ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,14,0,tau);ctx.fill()
 ctx.translate(f.lookX*1.9,f.lookY*1.4)
 ctx.fillStyle=fire?'#360d27':'#211438'
 ctx.fill(new Path2D('M-10 -4 Q-9 -9 0 -7 Q9 -9 10 -4 Q11 6 0 9 Q-11 6 -10 -4Z'))
 const blink=clamp(Math.abs(time%4.3-2)/.09,.08,1)
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,blink)
  ctx.fillStyle=c[2];ctx.fill(new Path2D('M2 -2 Q4 -2 7 -5 Q8 3 4 4 Q2 4 2 -2Z'))
  ctx.fillStyle='white';ctx.beginPath();ctx.ellipse(4.5,0,1.35,2.7,.3,0,tau);ctx.fill();ctx.restore()
 }
 glint(-7,-8,4,c[3],phase*.1)
 if(active&&azur.cast>0){ctx.rotate(azur.a);glint(15,0,11*azur.cast/.13,c[3])}
 ctx.restore()
}
function drawElementCore(){
 if(!azur.hp)return
 if(run.core==='azur'){drawCore();return}
 const enter=bond.transition?.kind==='enter'
 if(enter&&progress()>.45)return
 ctx.save()
 for(const q of azur.path){ctx.globalAlpha=.4*(1-(time-q.t)/.19);orb(q.x,q.y,16,coreDef().colors[1])}
 ctx.globalAlpha=azur.immune&&Math.floor(time*15)%2?.55:1
 elementSprite(run.core,azur.x,azur.y,1,true)
 ctx.restore()
}
// Polished steel, inlay and gemstone on the racks and in the resting grip.
function drawGear(id,x,y,a,length,c){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(length/100,length/100)
 const metal=ctx.createLinearGradient(0,-10,0,10)
 ;['#6f6784','#fff4dc','#9198b5','#393755','#a9bdda'].forEach((col,i)=>metal.addColorStop(i/4,col))
 const gold='#e6ac66',ink='#171225'
 function paint(path,fill,edge=ink,width=2){
  const shape=new Path2D(path)
  if(width)stroke(shape,edge,width)
  ctx.fillStyle=fill;ctx.fill(shape)
 }
 if(id==='channel'){
  paint('M4 -13L19 -22H54L67 -15H90L99 -9V9L90 15H67L54 22H19L4 13Z',metal,ink,5)
  paint('M9 0L27 -16L76 -8L89 0L76 8L27 16Z',ink,gold,4)
  paint('M19 0L35 -10L79 0L35 10Z',c[1],c[2],3)
  paint('M87 -16H94V16H87Z',gold)
 }else if(id==='sword'){
  paint('M0 0L5 -5L10 -3H31V3H10L5 5Z','#743e35')
  paint('M32 -8L81 -8L100 0L81 8H32Z',metal,ink,3)
  paint('M33 -6L80 -6L98 0L80 -3L33 -1Z','#f4faff',ink,0)
  paint('M31 0L43 -3L89 0L43 3Z',c[2],c[0],1.3)
  paint('M39 -17L32 -7L42 0L32 7L39 17L28 12L24 0L28 -12Z',gold)
 }else{
  paint('M0 0L6 -3H73V3H6Z',metal)
  paint('M60 -9L76 -6L100 0L76 6L60 9L68 0Z',metal)
  paint('M66 0L76 -4L96 0L76 4Z',c[2],gold,1.4)
  ctx.translate(36,0)
 }
 paint('M24 0L30 -6L37 0L30 6Z',c[1],gold,2)
 glint(30,-1,6,c[3]);ctx.restore()
}
// Foot registration is baked into the transparent cels at (144,196).
// Pose times follow the actual sweep, thrust and instant discharge.
const strikeSequences={
 cut:[[0,1,2,3,4,9,5,6,7],[.067,.14,.21,.28,.35,.43,.59,.79,1]],
 finish:[[8,9,10,11,12,10,9,13,14,15],[.06,.13,.21,.29,.36,.41,.46,.61,.81,1]],
 thrust:[[0,1,2,3,4,5,6,7],[.09,.20,.33,.46,.61,.74,.87,1]],
 shot:[[11,12,13,14,15,8,9,10],[.12,.25,.38,.52,.65,.76,.87,1]]
}
function drawStrike(a,sz){
 const u=clamp((time-a.born)/a.life,0,1)
 const seq=a.w.type==='bolt'?'shot':a.w.type==='line'?'thrust':a.combo===2?'finish':'cut'
 const [frames,ends]=strikeSequences[seq]
 const index=frames[ends.findIndex(t=>t>=u)]
 const id='strike-'+shell.id+(a.w.type==='arc'?'A':'B')
 const key=id+'/'+index+'/'+run.core
 if(!suitCache.has(key)){
  const c=document.createElement('canvas');c.width=288;c.height=224
  const g=c.getContext('2d')
  g.drawImage(scenery[id],index%4*288,Math.floor(index/4)*224,288,224,0,0,288,224)
  tintSuit(c,g,key,false)
 }
 const k=sz/190
 ctx.save();ctx.scale(Math.cos(a.aim)<0?-1:1,1)
 ctx.drawImage(suitCache.get(key),-144*k,sz*.42-196*k,288*k,224*k)
 ctx.restore()
}
function drawAttack(){
 if(!azur.vessel)return
 const a=run.attack,c=coreDef().colors
 if(!a||a.w.type==='bolt')return
 const u=clamp((time-a.born)/a.life,0,1)
 ctx.save();ctx.translate(p.x,p.y)
 if(a.w.type==='arc'&&u>.14){
  ctx.rotate(swingAngle(a,u))
  if(a.combo===1)ctx.scale(1,-1)
  const span=Math.min(1.95,(u-.14)*4.1)
  ctx.globalAlpha=clamp((1-u)*4,0,1)*clamp((u-.14)*5,0,1)
  ctx.globalCompositeOperation='lighter'
  for(let j=0;j<4;j++){
   const r=a.w.range-j*6,s=span*(1-j*.12),h=4/3*Math.tan(s/4)
   const x=r*Math.cos(s),y=-r*Math.sin(s)
   brushLine(ctx,[x,y,x-y*h,y+x*h,r,-r*h,r,0],j?5:2,j?c[1]+'66':c[3],.24)
  }
  brushLine(ctx,[32,0,62,-4,105,-9,131,0],4,c[2]+'99')
  glitter(ctx,128,0,a.combo===2?18:11,c)
  if(run.core==='volt')electricLine(48,0,124,0)
  if(run.core==='ignis')for(let j=0;j<7;j++)fleck(ctx,65+j*10,8,1.56,8+14*noise(j+Math.floor(time*22)),3,c[j%2+1])
 }else if(a.w.type==='line'){
  ctx.rotate(a.aim)
  const reach=a.w.range*clamp((u-.12)/.24,0,1)*clamp((1-u)/.35,0,1)
  if(reach>20){
   ctx.translate(reach,0)
   comet(ctx,c,reach-17,9,time)
   if(run.core==='volt')electricLine(0,0,17-reach,0)
  }
 }
 ctx.restore()
}
function electricLine(x,y,X,Y){
 const path=new Path2D();path.moveTo(x,y)
 for(let i=1;i<12;i++){
  const k=Math.floor(time*30)*17+i
  path.lineTo(x+(X-x)*i/12+noise(k)*13-6,y+(Y-y)*i/12+noise(k+9)*12-6)
 }
 path.lineTo(X,Y);stroke(path,'#ffc822',4);stroke(path,'#fffff7',1.8)
}
function drawStatus(){
 const z=b.status
 if(!z||busy()||endState())return
 if(z.burn.length){
  for(let j=0;j<9;j++){
   const u=(time*1.6+j*.37)%1,x=b.x+Math.sin(j*12)*26
   aura(ctx,x,b.y+12-u*49,15*(1-u)+1,'#ff4404c2')
   fleck(ctx,x,b.y+12-u*49,-1.5,12*(1-u),3*(1-u),'#ffb439')
  }
 }
 if(time-z.procAt<.17){
  if(z.proc==='volt')electricLine(b.x-22,b.y-126,b.x,b.y+13)
  else if(z.proc!=='burn')impactFlashAt(b,coreDef().colors,(time-z.procAt)/.17)
 }
 for(const l of z.labels){
  const t=(time-l.at)/.72
  ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*3)
  label(String(l.value),b.x+l.dx,b.y-86-27*t,19,'#fff7cb');ctx.restore()
 }
}
function impactFlashAt(o,c,u){
 ctx.save();ctx.translate(o.x,o.y);impactFlash(ctx,c,u,54);ctx.restore()
}
