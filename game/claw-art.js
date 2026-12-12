// Individual atlas bounds, torso pivots and eye positions in a 760-unit layout.
const poses=[
 [6,28,166,171,101,132,62],[195,29,371,168,288,337,68],
 [401,14,546,172,476,510,48],[580,29,748,174,670,712,73],
 [19,188,166,372,97,96,257],[168,219,380,364,299,296,265],
 [410,185,550,337,488,489,235],[569,215,753,369,671,690,297],
 [0,386,185,570,106,120,414],[187,408,381,570,300,344,467],
 [389,374,552,570,477,476,439],[553,411,760,570,684,690,480]
]
function drawKharos(){
 const t=clamp(1-b.left/b.duration,0,1),rage=b.phase===2,k=b.kind,hit=clamp(1-(time-b.hit)/.14,0,1)||0
 const side=Math.cos(b.a)<0?-1:1,step=Math.floor(b.walk)%4
 let frame=0,lift=0,tilt=0,shift=0
 const heavy=['crush','leap'].includes(b.attack)
 if(k==='seek'&&time-b.lastMove<.065){
  frame=(rage?[9,2,3,2]:[1,2,3,2])[step]
  lift=7*Math.abs(Math.sin(b.walk*Math.PI/2))
 }else if(k==='warn'){
  frame=b.attack==='drive'?9:b.attack==='leap'?7:rage?10:4
  shift=-10*t;tilt=-.17*t;lift=heavy?7*t:0
 }else if(k==='break'){
  frame=t<.21?7:8;tilt=.03*Math.sin(52*t);lift=12*Math.sin(Math.PI*t)
 }else if(k==='air'){
  frame=6;lift=Math.sin(t*Math.PI)*Math.min(116,b.y-46);tilt=t*.6-.33
 }else if(k==='rush'){frame=rage?11:3;shift=8}
 else if(k==='strike'){
  frame=heavy?7:b.attack==='backhand'?11:5
  shift=17*(1-t);tilt=.16*(1-t)
 }else if(k==='dead'){frame=t<.24?8:7;tilt=t*t*1.35;lift=-22*t}
 else if(k==='rest'&&(b.frenzy||t<.55)){frame=7;tilt=-.12*t}
 else{lift=2.7*Math.sin(time*5);tilt=.035*Math.cos(time*5)}
 const [x,y,right,base,pivot,ex,ey]=poses[frame],w=right-x,h=base-y
 ctx.save();ctx.translate(b.x,b.y)
 ctx.fillStyle='#100617ad';ctx.beginPath();ctx.ellipse(0,44,55,12,0,0,tau);ctx.fill()
 if(k==='dead')ctx.globalAlpha=1-t*t
 ctx.scale(side,1);ctx.translate(shift-6*hit,49-lift);ctx.rotate(tilt-.07*hit)
 const size=frame===7||frame===5||frame===11? .69 : .73
 ctx.scale(size,size)
 if(rage){
  orb(-40,-63,92,'#ff111174')
  for(let i=0;i<11;i++){
   const u=(time*1.4+i*.391)%1
   glint(-62+33*Math.sin(i+time),-44-u*112,7*(1-u),'#ff4a31',1.45)
  }
 }
 if(b.flash>0)ctx.filter='brightness(1.6)'
 const f=scenery.kharos.width/760
 ctx.drawImage(scenery.kharos,x*f,y*f,w*f,h*f,x-pivot,-h,w,h)
 ctx.filter='none'
 if(rage){
  orb(ex-pivot,ey-base,15,'#ff0808');glint(ex-pivot,ey-base,10,'#ffede5')
  if([0,1,2,3,5,7].includes(frame)){
   ctx.translate(-49,-77)
   for(let i=0;i<3;i++){
    ctx.rotate(-.27)
    ctx.fillStyle='#ffd9b5';ctx.fill(new Path2D('M-3 0 Q-10 -12 -6 -27 L4 -3Z'))
    ctx.translate(-13,6)
   }
  }
 }
 ctx.restore()
 if(k==='warn'){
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
}
function landing(){
 const {x,y}=b.goal,u=1-b.left/b.duration
 ctx.save();ctx.translate(x,y)
 orb(0,0,50+40*u,'#28000fe8')
 for(let i=0;i<8;i++){ctx.rotate(tau/8);glint(49-28*u,0,8,'#ff8065')}
 if(showZones)arcLight(b.range,0,tau,'#ff8971',2)
 ctx.restore()
}
