const $=id=>document.getElementById(id), field=$('field'),ctx=field.getContext('2d')
const arena=new Image()
arena.src='assets/hall.png'
let pixelBudget=2350000
let scale,ox,oy,stone,uiKey
function layout(){
 const w=innerWidth,h=innerHeight,portrait=w/h<1.07
 let usable=portrait&&touching?h*.71:h
 const playWidth=touching&&!portrait&&w/h>1.8?w*.83:w
 if(!p||mode==='home'){
  W=portrait?600:960
  H=portrait?clamp(600*usable/w,620,890):clamp(960*h/w,510,710)
 }
 scale=Math.min(playWidth/W,usable/H);ox=(w-W*scale)/2;oy=(usable-H*scale)/2
 if(portrait&&touching)oy+=h*.035
 // Limit fill rate on high-DPI tablets, preserving the logical arena and input coordinates.
 let r=Math.min(devicePixelRatio,2,Math.sqrt(pixelBudget/(w*h)))
 archCache.clear();stone=null
 field.width=w*r;field.height=h*r
 ctx.setTransform(scale*r,0,0,scale*r,ox*r,oy*r)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium'
}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function label(str,x,y,size,color='#fff',align='center'){
 ctx.fillStyle=color;ctx.textAlign=align;ctx.font='bold '+size+'px Georgia,serif'
 ctx.fillText(str,x,y)
}
function orb(x,y,r,color){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)
}
function direction(a){
 return Math.abs(Math.cos(a))>.707?(Math.cos(a)>0?3:1):(Math.sin(a)>0?0:2)
}
function actor(o){
 const moving=time-o.lastMove<.06,dir=direction(o.dash?o.dir:moving?o.heading:o.a)
 if(shell.id!=='knight'){
  const frame=o.dash?15:run.attack?((time-run.attack.born)/run.attack.life<.28?13:14):moving?Math.floor(o.walk)%4:0
  return suitSprite(shell.id,dir,frame)
 }
 if(o.dash)return suitSprite('knight',dir,3)
 if(moving)return suitSprite('knight',dir,[0,1,2,1][Math.floor(o.walk)%4])
 return suitSprite('knight',dir,o.cast>0?4:5+Math.floor(time*8)%12)
}
function drawActor(o){
 if(o===b){drawEnemy();return}
 const core=o===azur,sz=vesselDef().size
 if(core){drawElementCore();return}
 let x=o.x,y=o.y,tilt=0
 const facing=direction(o.heading??o.a),sign=facing===1?-1:1
 const moving=time-(o.lastMove??-1)<.06
 const step=Math.PI*o.walk*.5
 ctx.save()
 ctx.fillStyle='#030511aa';ctx.beginPath()
 ctx.ellipse(x,y+sz*.35,sz*.30,sz*.074,0,0,tau);ctx.fill()
 if(moving){
  const lift=-Math.cos(2*step)
  y+=3.3+2.4*lift
  x+=1.6*Math.sin(step)
  tilt=sign*(.04*Math.sin(step)+.032*lift)
 }
 {
  orb(x,y,43,coreDef().colors[1]+'88')
  ctx.save();ctx.translate(x,y);ctx.rotate(p.a)
  ctx.fillStyle='#bcffff';ctx.fill(new Path2D('M33 -5 L42 0 L33 5 L36 0Z'));ctx.restore()
  if(p.dash){tilt=.19*Math.cos(p.dir);y+=4}
  else if(p.cast>0){
   const kick=clamp((p.cast-.055)/.09,0,1)
   x-=Math.cos(p.a)*kick*3;y-=Math.sin(p.a)*kick*3
   tilt-=Math.cos(p.a)*kick*.1
  }
  if(p.immune>0&&Math.floor(time*15)%2)ctx.globalAlpha=.48
 }
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
 ctx.drawImage(actor(o),-sz/2,-sz/2,sz,sz)
 {
  if(time-shell.hit<.42){
   ctx.save();ctx.globalAlpha*=1-(time-shell.hit)/.42
   arcLight(9+(time-shell.hit)*79,0,tau,'#88f8ff',1.8);ctx.restore()
  }
  fissures(shell.damage)
  armorLight(1,true,direction(p.dash?p.dir:moving?p.heading:p.a))
  if(p.cast&&shell.gear==='channel'){
   ctx.rotate(p.a-tilt)
   const kick=clamp(p.cast/.16,0,1)
   ctx.translate(11-kick*3,3)
   ctx.fillStyle='#192137';ctx.fill(new Path2D('M0 -4L10 -5L16 -2V2L10 5L0 4Z'))
   stroke(new Path2D('M1 -3L10 -4L15 -2M1 3L10 4L15 2'),'#ddc6a5',1.6)
   stroke(new Path2D('M3 0H16'),coreDef().colors[2],2)
  }
 }
 ctx.restore()
 if(p.cast>0&&!p.dash&&shell.gear==='channel'){
  const muzzle=21
  orb(x+muzzle*Math.cos(p.a),y+muzzle*Math.sin(p.a),8+80*p.cast,coreDef().colors[2])
 }
 ctx.restore()
}

function zone(){
 if(!['warn','strike','rush'].includes(b.kind))return
 let active=b.kind!=='warn',r=b.range,k=b.attack
 if(k==='drive')k='charge'
 if(['claw','backhand'].includes(k))k='swing'
 if(k==='leap')return
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a)
 ctx.beginPath()
 if(k==='thrust'){ctx.rect(0,-32,r,64)}else if(k==='charge'){
  let len=b.kind==='rush'?b.left/b.duration*r:r
  ctx.roundRect(-44,-44,len+88,88,44)
 }else if(k==='swing'){
  ctx.moveTo(0,0);ctx.arc(0,0,r,-1.52,1.52);ctx.closePath()
 }else ctx.arc(0,0,r,0,tau)
 ctx.fillStyle=active?'#ff8e5177':'rgba(255,45,46,'+(.14+.27*(1-b.left/b.duration))+')'
 ctx.fill();ctx.strokeStyle=active?'#ffefb0':'#ff6756';ctx.lineWidth=active?6:2;ctx.stroke()
 if(!active&&k==='wave'){
  let count=b.phase===1?10:12
  for(let i=0;i<count;i++){rect(85,-2,32,4,'#ffa478');ctx.rotate(tau/count)}
 }
 if(!active&&k==='charge'){
  for(let i=64;i<r;i+=44){
   ctx.beginPath();ctx.moveTo(i,-12);ctx.lineTo(i+12,0);ctx.lineTo(i,12);ctx.stroke()
  }
 }
 ctx.restore()
}
function hud(){
 controls.classList.toggle('workshop',training())
 const narrow=W<700,cx=W/2,bar=narrow?228:350
 const status=shell.hp===0?'Zerstört':azur.vessel?'Aktiv':'Unbesetzt'
 const w=narrow?180:218
 ctx.save()
 rect(10,6,w,71,'#060c1de3')
 rect(10,6,2,34,'#4de6ff');rect(10,42,2,35,'#c7a2ff')
 label(coreDef().name,20,23,15,coreDef().colors[2],'left')
 label(azur.vessel?'Gebunden':'Kernform',w,23,14,'#dcf8ff','right')
 label(vesselDef().name,20,56,15,'#d7c1ff','left')
 label(status,w,56,14,'#e1d7f0','right')
 for(const [o,y,col] of [[azur,28,coreDef().colors[2]],[shell,62,shell.damage==='critical'?'#ff946d':'#b89cf4']]){
  const n=(w-17)/o.max
  for(let i=0;i<o.max;i++){
   rect(20+i*n,y,n-3,8,i<o.hp?col:'#3e394d')
   if(i<o.hp)rect(20+i*n,y,n-3,2,'#ffffff87')
  }
 }
 rect(11,79,w-1,4,'#352946')
 rect(11,79,(w-1)*(1-bond.cd/(bond.dashMax||cooldown)),4,'#b991ff')
 buildHud(w)
 run.items.forEach((id,i)=>paintIcon(ctx,id,29+i*35,129,27))
 if(!inHall()){
  rect(cx-bar/2-9,7,bar+18,51,'#090917e3')
  label(encounters[run.scene].name.toUpperCase()+'   ·   '+(b.phase===1?'I':'II'),cx,26,16,'#ffe0c5')
  rect(cx-bar/2,33,bar,13,'#422137')
  rect(cx-bar/2,33,bar*b.hp/b.max,13,'#d33e54')
  rect(cx-bar/2,33,bar*b.hp/b.max,3,'#ff907a')
  rect(cx-1,31,2,17,'#ffc68d')
  if(banner>0)label(notice,cx,74,15,'#ffccaf')
 }else{
  rect(cx-109,7,218,49,'#070c19d9')
  label(training()?'RÜSTKAMMER':'HALLE DER SIEGEL',cx,28,17,'#fce4b5')
  label(training()?'Vessels & Souls':run.defeated.length+' / 7   ◆   '+clockText(),cx,48,14,'#95ecff')
 }
 const next=action(),ready=canSwitch()
 let hint=''
 if(inHall())hint=hallHint()
 else if(!touching&&!bond.transition&&shell.hp&&soulConfig.allowExit){
  if(next)hint='[ E ]   '+next+(time<bond.ready?'   '+(bond.ready-time).toFixed(1)+' s':'')
 }
 if(hint){
  const n=narrow?18:16,y=H*.946
  const length=hint.length*n*.56+28
  rect(cx-length/2,y-22,length,32,'#080c1eef')
  label(hint,cx,y,n,ready?'#9cf8ff':'#fae2ba')
 }
 ctx.restore()
 const dashText=bond.cd?bond.cd.toFixed(1):'»'
 const key=[shell.status,next,ready,dashText,bond.started,soulConfig.allowExit].join('|')
 if(uiKey===key)return
 uiKey=key
 const button=$('bind')
 button.hidden=!shell.hp||(!soulConfig.allowExit&&bond.started)
 button.disabled=!ready
 button.classList.toggle('leave',next==='Verlassen')
 const title=next||(azur.vessel?'Verlassen':bond.started?'Erneut betreten':'Übernehmen')
 button.setAttribute('aria-label',title);button.title=title
 $('dash').style.opacity=bond.cd?'.54':'1'
 $('dash').textContent=dashText
}

function render(){
 ctx.clearRect(-ox/scale,-oy/scale,innerWidth/scale,innerHeight/scale)
 ctx.save()
 ctx.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake))
 if(!stone){
  stone=document.createElement('canvas')
  const ratio=ctx.getTransform().a
  stone.width=Math.round(W*ratio);stone.height=Math.round(H*ratio)
  const floor=stone.getContext('2d')
  floor.imageSmoothingQuality='high'
  if(training())floor.drawImage(scenery.forge,0,0,stone.width,stone.height)
  else if(inHall())hallFloor(floor,stone.width,stone.height)
  else floor.drawImage(run.scene==='kharos'?scenery.wrath:arena,0,0,stone.width,stone.height)
 }
 ctx.drawImage(stone,0,0,W,H)
 if(inHall())drawHall()
 else for(let x of [.04,.96])for(let y of run.scene==='kharos'?[.40]:[.275,.69])orb(W*x,H*y,52+Math.sin(time*12)*5,'#ff792b64')
 if(b.kind==='air')landing()
 if(showZones)zone()
 drawEffects(true)
 for(let f of fx){
  ctx.globalAlpha=Math.min(1,f.t*5)
  if(f.ghost){ctx.globalAlpha*=.52;ctx.drawImage(f.ghost,f.x-f.size/2,f.y-f.size/2,f.size,f.size);orb(f.x,f.y,30,'#00cbff')}
  else {
   ctx.save();ctx.translate(f.x,f.y);ctx.rotate(Math.atan2(f.vy,f.vx))
   ctx.scale(f.size,f.size);ctx.fillStyle=f.color
   ctx.fill(new Path2D('M-1.6 0 L0 -.46 L1 0 L0 .46Z'));ctx.restore()
  }
 }
 ctx.globalAlpha=1
 if(!azur.vessel&&!run.repair&&(!training()||bond.transition))vacant()
 if(run.repair)drawRepair()
 else if(inHall())drawActor(p)
 else if(p.y<b.y||b.kind==='air'){drawActor(p);drawActor(b)}else{drawActor(b);drawActor(p)}
 if(run.scene==='vorath')anticipation()
 drawAttack();drawStatus()
 drawEffects(false)
 for(let s of shots)projectile(s)
 ctx.restore();hud();veil()
}
