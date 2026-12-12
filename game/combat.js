const tau=Math.PI*2, clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
function move(o,a,d){o.x+=Math.cos(a)*d;o.y+=Math.sin(a)*d}
let W=960,H=540,p,b,shots,fx,time,stop,shake,banner,notice,mode='home'
const fireInterval={shell:0.32,core:0.265}
const maxHP=640, cooldown=1.15
function reset(){
 p={x:W*.5,y:H*.74,hp:5,immune:0,cd:0,dash:0,fire:0,cast:0,a:-Math.PI/2,walk:0}
 b={x:W*.5,y:H*.34,hp:maxHP,phase:1,step:0,a:Math.PI/2,walk:0,flash:0}
 effects=[];shots=[];fx=[];time=stop=shake=banner=0
 state('seek',1.25)
}
function state(kind,duration){b.kind=kind;b.left=b.duration=duration}
function announce(s){notice=s;banner=1.45}
function burst(o,color,n,power=120){
 for(let i=0;i<n;i++){
  let a=Math.random()*tau,v=Math.random()*power,t=.15+Math.random()*.38
  fx.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,t,size:2+Math.random()*power/42})
 }
}
function bounds(o,r){
 o.x=clamp(o.x,W*.068+r,W*.932-r)
 o.y=clamp(o.y,H*.162+r,H*.878-r)
}
function hurt(){
 if(p.immune>0||p.dash>0||b.kind==='dead')return
 effect("hurt",p,.3);p.hp--;p.immune=p.hp===0?1.55:.86
 shake=8;stop=.075
 burst(p,'#94eaff',18)
 if(p.hp===0){
  burst(p,'#9679ff',55,235);announce('HÜLLE GEBROCHEN · AZUR');sound('break');stop=.16
 }else if(p.hp<0){sound('lose');shots=[];state('lost',.5);burst(p,'#00cbff',42,210)}
 else sound('hurt')
}
// Drive the cycle by distance actually travelled, even at analog stick speeds.
function stride(o,oldX,oldY,period){
 const dx=o.x-oldX,dy=o.y-oldY,d=Math.hypot(dx,dy)
 if(d<.001)return
 const prev=Math.floor(o.walk/2)
 o.lastMove=time;o.heading=Math.atan2(dy,dx)
 o.walk+=4*d/period
 if(prev!==Math.floor(o.walk/2)&&(o!==p||p.hp>0)){
  const enemy=o===b,foot=prev%2?1:-1
  const x=o.x+foot*(enemy?15:6),y=o.y+(enemy?54:24)
  for(let i=0;i<(enemy?6:3);i++){
   fx.push({x,y,vx:Math.random()*64-32,vy:-Math.random()*34-10,
    t:.14+Math.random()*.11,size:1+Math.random()*(enemy?3:1.6),color:enemy?'#d9b79592':'#8adfff9c'})
  }
 }
}
function player(dt,input){
 for(let k of ['immune','cd','dash','fire','cast'])p[k]=Math.max(0,p[k]-dt)
 let {x,y,aim,fire,dash}=input,n=Math.hypot(x,y)
 p.a=aim
 if(dash&&!p.cd){
  p.cd=cooldown;p.dash=.155;p.dir=n>.1?Math.atan2(y,x):aim
  sound('dash')
 }
 if(p.dash){
  if(!fx.length||time-p.trail>.018||!p.trail){
   effect("dash",p,.18,p.dir);fx.push({x:p.x,y:p.y,t:.17,ghost:actor(p),size:p.hp?77:38,a:p.a});p.trail=time
  }
  move(p,p.dir,dt*810)
 }else if(n){
  const oldX=p.x,oldY=p.y;move(p,Math.atan2(y,x),Math.min(1,n)*dt*(p.hp?170:210))
  bounds(p,p.hp?11:7);stride(p,oldX,oldY,67)
 }
 bounds(p,p.hp?11:7)
 if(fire&&!p.fire&&b.kind!=='dead'){
  let s={x:p.x,y:p.y,born:time,a:aim,dmg:p.hp?6:5}
  move(s,aim,15);shots.push(s);burst(s,'#71faff',4,60)
  p.fire=p.hp?fireInterval.shell:fireInterval.core
  p.cast=p.hp?.16:.13
  sound('fire')
  if(!p.dash)move(p,aim,-1.15)
 }
}
function impact(s){
 if(b.kind==='break'||b.kind==='dead'||b.kind==='lost')return
 let guard=b.kind==='guard'
 b.hp=Math.max(0,b.hp-(guard?1:s.dmg))
 effect(guard?"block":"hit",s,.18,s.a);b.flash=.042;burst(s,guard?'#ffc676':'#89ecff',7);sound(guard?'block':'hit')
 if(!b.hp){
  effect('break',b,.88);state('dead',1.1);burst(b,'#ffaa64',90,260);shake=12;sound('win');shots=[]
 }else if(b.phase===1&&b.hp<=maxHP/2){
  b.phase=2;b.step=0;effect('break',b,.62);state('break',1.32);shake=9;stop=.09
  shots=[];burst(b,'#eda465',60,250);sound('break');announce('PHASE II · EIDBRUCH')
 }
}
const patterns=[[],['charge','swing','wave','guard','charge','slam'],['charge','swing','wave','charge','charge','slam','wave']]
function windup(k){
 b.a=angle(b,p)
 if(k==='guard'){state(k,1.05);sound('block');return}
 b.attack=k
 b.range=k==='charge'?Math.min(dist(p,b)+82,510):k==='swing'?146:k==='slam'?135:82
 state('warn',({charge:1.12,swing:.92,slam:1.16,wave:1.12})[k]*(b.phase===2?.84:1))
 sound(k)
}
function inZone(){
 let d=dist(b,p)
 return d<=b.range&&(b.attack!=='swing'||Math.cos(angle(b,p)-b.a)>.05)
}
function boss(dt){
 b.left-=dt;b.flash-=dt
 let fast=b.phase===2,d=dist(p,b),done=b.left<=0
 switch(b.kind){
 case 'lost':case 'dead':
  if(done)screen(b.kind==='dead'?'win':'lose')
  return
 case 'seek':case 'guard':
  b.a=angle(b,p)
  if(d>69){
   const x=b.x,y=b.y
   move(b,b.a,dt*(fast?101:59));bounds(b,37);stride(b,x,y,53)
  }
  if(done){
   let seq=patterns[b.phase],k=seq[b.step++%seq.length]
   if((k==='swing'||k==='slam')&&d>156)k=fast?'charge':'wave'
   windup(k)
  }
  break
 case 'warn':
  if(done){
   shake=5;sound('strike')
   if(b.attack==='charge')state('rush',b.range/(fast?570:455))
   else{
    if(inZone())hurt()
    if(p.hp<0)return
    effect(b.attack,b,b.attack==='swing'?.36:.55,b.a,b.range);state('strike',.32)
    if(b.attack==='wave'){
     for(let i=0;i<(fast?14:10);i++)
      shots.push({enemy:true,born:time,x:b.x,y:b.y,a:b.a+i*tau/(fast?14:10)})
    }
    burst(b,'#ff8154',30,250)
   }
  }
  break
 case 'rush':
  move(b,b.a,Math.min(dt,b.left+dt)*(fast?570:455));bounds(b,37);b.lastMove=time;b.walk+=dt*15;if(!b.spark||time-b.spark>.04){effect("rush",b,.22,b.a);b.spark=time}
  if(dist(p,b)<44)hurt()
  if(p.hp<0)return
  if(done)state('rest',fast?.32:.52)
  break
 case 'strike':if(done)state('rest',fast?.26:.48);break
 case 'rest':case 'break':if(done)state('seek',fast?.38:.66);break
 }
 bounds(b,37)
 if(b.kind!=='rush'&&dist(b,p)<46&&!p.dash){
  move(p,angle(b,p),46-dist(b,p));bounds(p,10)
 }
}
function tick(dt,input){
 if(stop>0){stop-=dt;return}
 time+=dt;effects=effects.filter(e=>time-e.born<e.life);banner-=dt;shake=Math.max(0,shake-34*dt)
 fx=fx.filter(f=>{
  if(!f.ghost){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*180}
  return (f.t-=dt)>0
 })
 if(!['dead','lost'].includes(b.kind))player(dt,input)
 boss(dt)
 for(let i=shots.length-1;i>=0;i--){
  let s=shots[i]
  move(s,s.a,dt*(s.enemy?(b.phase===2?170:135):560))
  if(s.enemy&&dist(s,p)<(p.hp?17:13)){
   shots.splice(i,1);hurt()
   if(p.hp<0){shots=[];break}
  }else if(!s.enemy&&dist(s,b)<39){
   shots.splice(i,1);impact(s)
   if(!shots.length)break
  }else if(s.x<W*.055||s.x>W*.945||s.y<H*.14||s.y>H*.91)shots.splice(i,1)
 }
}


