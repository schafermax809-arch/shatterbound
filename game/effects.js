// Short-lived visual events use simulation time, so pause and hitstop freeze them.
let effects=[]
function effect(kind,o,life,a=0,radius=0){
 effects.push({kind,x:o.x,y:o.y,born:time,life,a,radius})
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
function projectile(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a)
 const hot=s.enemy,c=hot?'#ff6022':'#23cbff',white=hot?'#fff5b0':'#eeffff'
 if(s.secondary)ctx.scale(.57,.57)
 if(s.plasma){
  ctx.globalCompositeOperation='lighter'
  orb(0,0,19,'#174dff')
  ctx.rotate(time*13)
  arcLight(6,0,4.7,'#66f8ff',2);glint(0,0,7,'white')
  ctx.restore();return
 }
 if(hot){
  const grow=clamp((time-s.born-.085)*6,0,1)
  ctx.scale(.3+.7*grow,.3+.7*grow)
  ctx.globalAlpha=.42+.58*grow
 }
 const length=Math.min(hot?34:52,(time-s.born)*(hot?160:560)+7)
 ctx.globalCompositeOperation='lighter'
 orb(0,0,hot?24:21,hot?'#ff3503ad':'#006fecc9')
 const grad=ctx.createLinearGradient(-length,0,6,0)
 grad.addColorStop(0,'transparent');grad.addColorStop(.7,c);grad.addColorStop(1,white)
 ctx.fillStyle=grad
 ctx.fill(new Path2D('M-'+length+' 0 Q8 -15 7 0 Q8 15 -'+length+' 0'))
 for(let i of [-1,1]){
  const y=i*(8+3*Math.sin(time*32+s.a))
  stroke(new Path2D('M5 0 Q-6 '+y+' -'+length*.87+' '+(-y*.38)),c,1.3)
 }
 ctx.rotate(time*(hot?8:-11))
 glint(0,0,hot?12:9,white)
 if(hot)arcLight(7,0,4.6,'#ffb050',1.8)
 ctx.restore()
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
function drawEffects(ground){
 for(const e of effects){
  const floor=['tremor','echo','slam','wave','rush','dash'].includes(e.kind)
  if(floor!==ground)continue
  let t=(time-e.born)/e.life,k=1-t
  if(k<=0)continue
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a);ctx.lineCap='round'
  ctx.globalAlpha=Math.min(1,k*2)
  ctx.globalCompositeOperation='lighter'
  if(e.kind==='echo'||e.kind==='tremor'){
   const blue=e.kind==='echo',r=e.radius*(blue?1-k**4:1)
   arcLight(r,0,tau,blue?'#59faff':'#fa352f',blue?k*6:2)
   for(let j=0;j<21;j++){
    ctx.rotate(tau/21)
    glint(r*(blue?1:1-.6*k),0,10,blue?'#85fcff':'#ff9b67',j)
   }
  }else if(e.kind==='claw'||e.kind==='backhand'){
   if(e.kind==='backhand')ctx.scale(1,-1)
   const tip=-1.57+3.14*Math.min(1,t*3.4)
   for(let j=0;j<3;j++){
    const r=e.radius-15*j,start=Math.max(-1.57,tip-4*k)
    arcLight(r,start,tip,'#ff0a2166',15*k)
    arcLight(r,start,tip,'#ff7870',5*k)
    arcLight(r+1,start,tip,'#fffada',2*k)
    glint(Math.cos(tip)*r,Math.sin(tip)*r,22*k,'#fff6ad',tip+1.57)
   }
  }else if(e.kind==='thrust'){
   ctx.globalAlpha=Math.min(1,3*k)
   ctx.fillStyle='#ff892879'
   ctx.fill(new Path2D('M25 -18L209 0L25 18L60 0Z'))
   stroke(new Path2D('M22 0H208'),'#ffdda0',6*k);glint(200,0,k*27,'white')
  }else if(e.kind==='swing'){
   const r=e.radius,tip=-1.52+3.04*Math.min(1,t*3.1)
   const start=Math.max(-1.52,tip-(1-t)*4)
   for(let i=0;i<4;i++){
    const p=new Path2D()
    p.arc(0,0,r-i*5,start,tip)
    for(let j=0;j<=32;j++){
     const a=tip+(start-tip)*j/32
     const width=(25-i*6)*k*Math.sin(Math.PI*(j+1)/34)**.72
     const rad=r-i*5-width
     p.lineTo(rad*Math.cos(a),rad*Math.sin(a))
    }
    p.closePath()
    ctx.fillStyle=['#ec33044d','#ff66105c','#ffa83793','#fff6bd'][i];ctx.fill(p)
   }
   arcLight(r-1,start,tip,'#ffd7a3',2)
   arcLight(r*.68,start,tip,'#ff6221',1.3)
   for(let j=1;j<=20;j++){
    const a=tip-(tip-start)*j/21,rad=r+(8+15*Math.sin(j*23))*t*3
    glint(Math.cos(a)*rad,Math.sin(a)*rad,5*k,'#ffbe74',a+1.5)
   }
   ctx.rotate(tip)
   glint(r-6,0,35*k,'#fffbd1',Math.PI/2)
  }else if(e.kind==='slam'||e.kind==='wave'){
   const r=e.radius*(1-k**4)
   orb(0,0,90*k+1,'#ff692578')
   arcLight(r,0,tau,'#ff431b70',18*k)
   arcLight(r,0,tau,'#ffe19f',3*k)
   for(let i=0;i<15;i++){
    ctx.rotate(tau/15)
    const len=r*(.76+.18*Math.sin(i*12))
    if(e.kind==='wave')continue
    const path=new Path2D('M12 0 L'+len*.48+' 7 l-2 -9 L'+len+' '+(i%2?-7:4))
    stroke(path,'#f75113aa',5*k);stroke(path,'#ffe495',1.6*k)
    glint(r,0,k*11,'#ffcf74',.23*i)
   }
  }else if(e.kind==='rush'||e.kind==='dash'){
   const fire=e.kind==='rush',w=fire?32:15
   for(let i of [-1,1]){
    let line=new Path2D('M-6 '+i*w+' q-26 '+i*8+' -52 '+i*4)
    stroke(line,fire?'#fa54152d':'#1259f338',8*k)
    stroke(line,fire?'#ffb25888':'#55f9ffbb',1.6*k)
   }
  }else{
   const hot=e.kind==='block'||e.kind==='hurt'||e.kind==='break'
   const c=hot?'#ff8b38':'#4aeaff',size=e.kind==='break'?105:e.kind==='hurt'?42:23
   orb(0,0,size*k+1,hot?'#ff490fbd':'#007bffa0')
   glint(0,0,size*1.05*k*k,'#ffffff',.72+t*.45)
   for(let j=0;j<7;j++){
    ctx.rotate(2.4)
    const r=size*(.55+.48*Math.cos(j*7))*(1-k**3)
    stroke(new Path2D('M'+r+' 0 l'+size*.62*k+' 0'),j%2?c:'#fff4dc',2*k)
   }
   if(e.kind==='break')arcLight(size*(1-k**3),0,tau,'#ffcd87',4*k)
  }
  ctx.restore()
 }
}

