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
 // Cache a luminance-preserving tint for blue enamel and visors.
 // Local file URLs can draw sprites but browsers forbid reading their pixels.
 if(location.protocol==='file:'){
  const copy=document.createElement('canvas');copy.width=copy.height=160
  const out=copy.getContext('2d')
  out.filter=dormant?'grayscale(1) brightness(.61)':run.core==='azur'?'none':run.core==='ignis'?'hue-rotate(174deg)':'hue-rotate(221deg)'
  out.drawImage(c,0,0);suitCache.set(key,copy);return copy
 }
 const img=g.getImageData(0,0,160,160),d=img.data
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
function elementSprite(id,x,y,scale=1){
 const c=cores[id].colors,fire=id==='ignis',lightning=id==='volt'
 const phase=time*(fire?12:lightning?19:5)
 ctx.save();ctx.translate(x,y+Math.sin(phase*.47)*2);ctx.scale(scale,scale)
 aura(ctx,0,0,34,c[1]+'ad')
 if(lightning){
  for(let j=0;j<5;j++){
   const k=Math.floor(phase)+j*41
   ctx.save();ctx.rotate(j*tau/5+.33*noise(k))
   const path=new Path2D();path.moveTo(6,0)
   path.lineTo(14+noise(k)*4,-5);path.lineTo(13,1);path.lineTo(18+noise(k+8)*7,3)
   stroke(path,c[1],3);stroke(path,c[3],1);ctx.restore()
  }
 }
 const rows=lightning?['000010000','000121100','001232210','012333221','123222321','012212210','012333210','001222100','000110000']:
 ['000010000','000121000','010122010','011222110','012332210','122333221','123222321','122222221','012333210','001222100','000111000']
 rows.forEach((row,j)=>{
  const wave=lightning?0:Math.round(Math.sin(phase-j*.7)*Math.max(0,5-j)*.46)
  for(let i=0;i<9;i++)if(row[i]!=='0')rect((i-4.5+wave)*3,(j-6)*3,3.2,3.2,c[+row[i]])
 })
 rect(-8,-5,16,12,'#191329');rect(-6,-7,12,16,'#191329')
 for(const sign of [-1,1])rect(sign*4-1.6,-3,3.2,6,c[3])
 if(!lightning)for(let i=0;i<(fire?12:5);i++){
  const u=(time*(fire?1.7:.9)+i*.37)%1
  rect(Math.sin(i*12+u*3)*16,5-u*35,2,3,c[i%2+1])
 }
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
 elementSprite(run.core,azur.x,azur.y)
 ctx.restore()
}
// Pixel silhouettes run along the positive x-axis in weapon space.
const equipmentPixels={
 channel:['001111111000','013333332110','122222222221','113333333310','011110011000','001210000000','001100000000'],
 sword:['000000010000000000000000','000000121111111111111000','000000123333333333333110','111111222222222222222221','000000123111111111111100','000000121111111111111000','000000010000000000000000'],
 lance:['0000000000000000000100000000','0000000000000000001221100000','1111111111111111112333322110','2222222222222222222222222221','0000000000000000001233321100','0000000000000000000121100000']
}
function drawGear(id,x,y,a,unit,col){
 ctx.save();ctx.translate(x,y);ctx.rotate(a)
 const rows=equipmentPixels[id]
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  const n=+rows[j][i]
  if(n)rect(i*unit,(j-rows.length*.5)*unit,unit+.12,unit+.12,n===1?'#514655':n===2?col[2]:'#fff1d2')
 }
 ctx.restore()
}
function drawAttack(){
 if(!azur.vessel)return
 const a=run.attack,c=coreDef().colors
 if(!a){
  if(shell.gear!=='channel')drawGear(shell.gear,p.x+10,p.y+9,p.a,1.64,c)
  return
 }
 const u=(time-a.born)/a.life
 ctx.save();ctx.translate(p.x,p.y)
 if(a.w.type==='arc'){
  const ang=swingAngle(a,u)
  ctx.rotate(ang)
  if(u>.14){
   ctx.save()
   if(a.combo===1)ctx.scale(1,-1)
   const arc=Math.min(1.7,(u-.14)*4.1)
   ctx.globalAlpha=clamp((1-u)*3,0,1)
   ctx.globalCompositeOperation='lighter'
   for(let j=0;j<9;j++){
    const r=a.w.range-j*5
    arcLight(r,-arc*(1-j*.07),0,j===0?c[3]:c[2]+'66',j===0?3:5)
   }
   aura(ctx,120,0,42,c[1]);ctx.restore()
  }
  drawGear('sword',9,0,0,5,c)
  if(run.core==='volt')electricLine(48,0,124,0)
  if(run.core==='ignis')for(let j=0;j<7;j++)fleck(ctx,65+j*10,8,1.56,8+14*noise(j+Math.floor(time*22)),3,c[j%2+1])
 }else{
  ctx.rotate(a.aim)
  const reach=clamp((u-.12)/.24,0,1)*clamp((1-u)/.35,0,1)
  if(reach){
   ctx.save();ctx.translate(a.w.range*reach,0)
   comet(ctx,c,a.w.range*reach,10,time)
   if(run.core==='volt')electricLine(0,0,-a.w.range*reach,0)
   ctx.restore()
  }
  drawGear('lance',6+18*reach,0,0,2.4,c)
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
