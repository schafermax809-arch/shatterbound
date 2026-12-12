const $=id=>document.getElementById(id), field=$('field'),ctx=field.getContext('2d')
const arena=new Image()
arena.src='assets/hall.png'
let scale,ox,oy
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
 let r=Math.min(devicePixelRatio,2)
 field.width=w*r;field.height=h*r
 ctx.setTransform(scale*r,0,0,scale*r,ox*r,oy*r)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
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
function actor(o){
 let dir=Math.abs(Math.cos(o.a))>.707?(Math.cos(o.a)>0?3:1):(Math.sin(o.a)>0?0:2)
 const type=o===b?b.phase+1:p.hp?1:0
 const walking=time-(o.lastMove??-1)<.08
 const frame=!type?Math.floor(time*10)%8:walking?Math.floor(o.walk*2)%8:8+Math.floor(time*5)%4
 return getPose(type,dir,frame)
}
function drawActor(o){
 let enemy=o===b,core=!enemy&&!p.hp,sz=enemy?165:core?38:77
 let x=Math.round(o.x),y=Math.round(o.y)
 if(!enemy&&p.hp<0)return
 ctx.save()
 ctx.fillStyle='#030511aa';ctx.beginPath();ctx.ellipse(x,y+sz*.355,sz*.31,sz*.081,0,0,tau);ctx.fill()
 if(core)y+=Math.round(3*Math.sin(time*7))
 if(enemy&&b.kind==='dead')ctx.globalAlpha=Math.min(1,b.left)
 if(enemy&&b.kind==='warn')y-=Math.round(5*(1-b.left/b.duration))
 if(enemy&&b.phase===2)orb(x,y,86,'#ff401e99')
 if(!enemy){
  orb(x,y,43,core?'#00ceffef':'#006dff88')
  ctx.save();ctx.translate(x,y);ctx.rotate(p.a)
  ctx.fillStyle='#bcffff';ctx.fill(new Path2D('M33 -5 L42 0 L33 5 L36 0Z'));ctx.restore()
  if(p.immune>0&&Math.floor(time*15)%2)ctx.globalAlpha=.48
 }
 if(enemy&&b.flash>0)ctx.filter='brightness(1.65)'
 ctx.drawImage(actor(o),x-Math.floor(sz/2),y-Math.floor(sz/2),sz,sz)
 ctx.filter='none'
 if(enemy&&b.kind==='guard')label('◆ BLOCK',x,y-73,15,'#ffdfa0')
 ctx.restore()
}
function zone(){
 if(!['warn','strike','rush'].includes(b.kind))return
 let active=b.kind!=='warn',r=b.range,k=b.attack
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a)
 ctx.beginPath()
 if(k==='charge'){
  let len=b.kind==='rush'?b.left/b.duration*r:r
  ctx.roundRect(-44,-44,len+88,88,44)
 }else if(k==='swing'){
  ctx.moveTo(0,0);ctx.arc(0,0,r,-1.52,1.52);ctx.closePath()
 }else ctx.arc(0,0,r,0,tau)
 ctx.fillStyle=active?'#ff8e5177':'rgba(255,45,46,'+(.14+.27*(1-b.left/b.duration))+')'
 ctx.fill();ctx.strokeStyle=active?'#ffefb0':'#ff6756';ctx.lineWidth=active?6:2;ctx.stroke()
 if(!active&&k==='wave'){
  let count=b.phase===1?10:14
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
 const narrow=W<700,bar=narrow?280:402,cx=W/2,top=14
 rect(12,7,narrow?136:182,65,'#090d20e0')
 label(p.hp>0?'HÜLLE':'KERN · 1 LP',22,24,14,'#ebeaff','left')
 for(let i=0;i<5;i++)rect(22+i*(narrow?23:32),30,narrow?20:29,9,p.hp===0&&i===0?'#64eaff':i<p.hp?'#b39aff':'#3e394d')
 label('◆ AZUR',22,59,14,p.hp<0?'#aaa':'#65edff','left')
 label('»',narrow?90:108,59,18,'#c7a2ff')
 rect(narrow?101:120,50,narrow?36:62,7,'#443562')
 rect(narrow?101:120,50,(narrow?36:62)*(1-p.cd/cooldown),7,'#7adfff')
 rect(cx-bar/2-9,7,bar+18,51,'#090917e3')
 label('VORATH   ·   '+(b.phase===1?'I':'II'),cx,top+12,16,'#ffe0c5')
 rect(cx-bar/2,33,bar,13,'#422137')
 rect(cx-bar/2,33,bar*b.hp/maxHP,13,'#d33e54')
 rect(cx-bar/2,33,bar*b.hp/maxHP,3,'#ff907a')
 rect(cx-1,31,2,17,'#ffc68d')
 if(banner>0){
  rect(cx-161,73,322,32,'#08091ce3')
  label(notice,cx,95,18,b.phase===2&&notice.startsWith('PHASE')?'#ffad85':'#82faff')
 }
 $('dash').style.opacity=p.cd?'.54':'1'
 $('dash').textContent=p.cd?p.cd.toFixed(1):'»'
}
function render(){
 ctx.clearRect(-ox/scale,-oy/scale,innerWidth/scale,innerHeight/scale)
 ctx.save()
 ctx.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake))
 ctx.drawImage(arena,0,0,W,H)
 for(let x of [.04,.96])for(let y of [.275,.69])orb(W*x,H*y,52+Math.sin(time*12)*5,'#ff792b64')
 zone()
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
 if(p.y<b.y){drawActor(p);drawActor(b)}else{drawActor(b);drawActor(p)}
 for(let s of shots){
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a)
  orb(0,0,24,s.enemy?'#ff301a':'#008fff')
  ctx.fillStyle=s.enemy?'#ff6028':'#23cdff'
  ctx.fill(new Path2D('M-25 0 Q7 -14 8 0 Q7 14 -25 0'))
  ctx.fillStyle=s.enemy?'#ffedab':'white'
  ctx.fill(new Path2D('M-14 0 Q5 -8 6 0 Q5 8 -14 0'));ctx.restore()
 }
 if(b.kind==='strike'&&b.attack==='swing'){
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a+1.52-3.04*b.left/b.duration)
  ctx.beginPath();ctx.arc(0,0,134,-.95,0)
  ctx.lineWidth=9;ctx.strokeStyle='#ffae57';ctx.stroke()
  ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(120,-9);ctx.lineTo(146,0);ctx.lineTo(120,7);ctx.closePath()
  ctx.fillStyle='#fff4cc';ctx.fill();ctx.restore()
 }
 ctx.restore();hud()
}

