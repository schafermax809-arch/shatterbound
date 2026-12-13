const tau=Math.PI*2, clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
function move(o,a,d){o.x+=Math.cos(a)*d;o.y+=Math.sin(a)*d}
let W=960,H=540,p,b,shots,fx,time,stop,shake,banner,notice,mode='home'
const cooldown=1.15
function reset(){
 newRun();stone=null
 effects=[];shots=[];fx=[];time=stop=shake=banner=0
}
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
 for(const o of [azur,shell])for(const k of ['immune','dash','cast'])o[k]=Math.max(0,o[k]-dt)
 for(const k of ['fire','cd'])bond[k]=Math.max(0,bond[k]-dt)
 if(input.use)interact()
 if(busy()||mode!=='play')return
 if(bond.transition){transitionStep();return}
 const {x,y,aim,fire,dash}=input,n=Math.hypot(x,y)
 p.a=aim
 if(dash&&!bond.cd){
  bond.cd=bond.dashMax=stats().dash;p.dash=.155;p.dir=n>.1?Math.atan2(y,x):aim
  sound('dash')
 }
 if(p.dash){
  if(time-p.trail>.018){
   effect('dash',p,.18,p.dir)
   if(p===shell)fx.push({x:p.x,y:p.y,t:.17,ghost:actor(p),size:vesselDef().size,a:p.a})
   else azur.path.push({x:p.x,y:p.y,t:time})
   p.trail=time
  }
  move(p,p.dir,dt*810)
 }else if(n){
  const oldX=p.x,oldY=p.y
  move(p,Math.atan2(y,x),Math.min(1,n)*dt*p.speed)
  bounds(p,p.radius)
  if(p===shell)stride(p,oldX,oldY,vesselDef().step)
  else{
   azur.lastMove=time;azur.heading=Math.atan2(y,x)
   if(time-azur.trail>.018){
    azur.path.push({x:p.x,y:p.y,t:time});azur.trail=time
   }
  }
 }
 if(p===shell)shell.momentum=clamp(shell.momentum+dt*(time-shell.lastMove<.065?.65:-1.55),0,1)
 if((training()||!inHall())&&fire&&!bond.fire)p.weapon(p,aim)
 bounds(p,p.radius)
 if(azur.vessel){azur.x=shell.x;azur.y=shell.y}
}

function impact(s){
 if(b.kind==='break'||b.kind==='dead'||b.kind==='lost')return
 if(training()){
  const z=b.status;z.sum+=s.dmg;z.last=time;b.hit=time
  z.labels.push({at:time,value:+s.dmg.toFixed(1),dx:(z.labels.length%3-1)*23})
  burst(s,coreDef().colors[2],4);effect('hit',s,.16,s.a);sound('hit')
  if(s.primary&&!s.secondary)elementalHit(s)
  return
 }
 const before=b.hp
 let guard=!s.wave&&isGuarded(s);if(!guard)b.blocked++
 b.hp=Math.max(0,b.hp-(guard?1:s.dmg))
 run.dealt+=before-b.hp;b.hit=time
 effect(guard?"block":"hit",s,.18,s.a);b.flash=.042;burst(s,guard?'#ffc676':coreDef().colors[2],7);sound(guard?'block':'hit')
 if(!guard&&s.primary&&!s.secondary&&b.hp)elementalHit(s)
 if(!b.hp){
  effect('break',b,.88);state('dead',1.1);burst(b,'#ffaa64',90,260);shake=12;sound('win');shots=[]
 }else if(b.phase===1&&b.hp<=b.max/2){
  b.quake=null;b.frenzy=false;b.phase=2;b.ready={};b.recent=[];effect('break',b,.62);state('break',1.32);shake=9;stop=.09
  shots=[];burst(b,'#eda465',60,250);sound('break');announce('PHASE II · '+encounters[run.scene].phase)
 }
}
function tick(dt,input){
 if(stop>0){stop-=dt;return}
 if(run.locked)run.elapsed+=dt;time+=dt;effects=effects.filter(e=>time-e.born<e.life);banner-=dt;shake=Math.max(0,shake-34*dt)
 fx=fx.filter(f=>{
  if(!f.ghost){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*180}
  return (f.t-=dt)>0
 })
 if(busy()){sceneStep();return}
 if(!endState())player(dt,input)
 animateCore(dt)
 azur.path=azur.path.filter(point=>time-point.t<.19)
 encounter(dt)
 if(azur.vessel){azur.x=shell.x;azur.y=shell.y}
 if(!busy()){advanceMelee();advanceShots(dt);updateStatus()}
}
