function makeBoss(){
 b={x:W*.5,y:H*.335,hp:maxHP,phase:1,a:Math.PI/2,walk:0,flash:0,
  recent:[],ready:{},follow:0,blocked:0,far:0}
 state('dormant',1)
}
function state(kind,duration){b.kind=kind;b.left=b.duration=duration}
function chooseAttack(follow=false){
 const d=dist(b,p),fast=b.phase===2
 const wall=Math.min(p.x-W*.068,W*.932-p.x,p.y-H*.162,H*.878-p.y)
 const edge=wall<72,close=d<145,far=d>235
 const options=[]
 function add(k,w){
  if(w<=0||time<(b.ready[k]||0))return
  if(k===b.recent[0])w*=.14
  else if(k===b.recent[1])w*=.52
  options.push([k,w])
 }
 add('swing',close?6:d<165?1:0)
 add('thrust',d>74&&d<255?(edge?2:5):0)
 add('charge',d>136?(far?9:4)+(b.far>1?6:0):0)
 add('slam',!follow&&d<139&&!edge?5:0)
 add('wave',!follow&&!edge&&!shots.some(s=>s.enemy)?(far?6:2):0)
 add('guard',!fast&&!follow&&d>96?(b.blocked>2?6:2):0)
 if(!options.length)return null
 let pick=Math.random()*options.reduce((sum,e)=>sum+e[1],0)
 for(const [k,w] of options)if((pick-=w)<=0)return k
 return options.at(-1)[0]
}
function windup(k,follow=false){
 b.attack=k;b.a=angle(b,p);b.follow=follow
 b.recent=[k,...b.recent.slice(0,1)]
 b.ready[k]=time+({charge:3.3,guard:7,slam:4,wave:5.8,swing:1.55,thrust:2.1})[k]
 if(k==='guard'){
  b.blocked=0;state(k,1.08);sound('block');return
 }
 const fast=b.phase===2
 b.range=k==='charge'?Math.min(dist(p,b)+82,510):k==='thrust'?209:k==='swing'?146:k==='slam'?132:82
 // A short tracking interval leads lateral movement, then locks before release.
 b.tracking=k==='charge'?.32:k==='thrust'?.17:0
 const base={charge:1.08,thrust:.94,swing:.88,slam:1.13,wave:1.1}[k]
 state('warn',base*(fast?.88:1)+(follow?.08:0))
 sound(k)
}
function isGuarded(s){
 return b.kind==='guard'&&Math.cos(angle(b,s)-b.a)>.05
}
function inZone(o){
 const d=dist(b,o),a=angle(b,o)-b.a
 if(b.attack==='thrust')return d*Math.cos(a)>=0&&d*Math.cos(a)<=b.range&&Math.abs(d*Math.sin(a))<=22+o.radius
 return d<=b.range+o.radius*.4&&(b.attack!=='swing'||Math.cos(a)>.05)
}
function recover(){
 // Never chain out of a projectile wave, into a corner, or into live projectiles.
 const room=Math.min(p.x-W*.068,W*.932-p.x,p.y-H*.162,H*.878-p.y)>62
 const chain=b.phase===2&&!b.follow&&b.attack!=='wave'&&room&&!shots.some(s=>s.enemy)
 b.chain=chain&&Math.random()<.8
 state('rest',b.chain?.21+Math.random()*.22:b.phase===2?.41:.6)
}
function strike(){
 shake=5;sound('strike')
 if(b.attack==='charge'){
  b.contacts=new Set();state('rush',b.range/(b.phase===2?543:455));return
 }
 for(const o of targets())if(inZone(o))hurt(o)
 if(endState())return
 effect(b.attack,b,b.attack==='swing'?.36:.55,b.a,b.range);state('strike',.31)
 if(b.attack==='wave'){
  const count=b.phase===1?10:12
  for(let i=0;i<count;i++)shots.push({enemy:true,born:time,x:b.x,y:b.y,a:b.a+i*tau/count})
 }
 burst(b,'#ff8154',24,240)
}
function boss(dt){
 if(b.kind==='dormant')return
 b.left-=dt;b.flash-=dt
 const fast=b.phase===2,d=dist(p,b),done=b.left<=0
 b.far=d>230?b.far+dt:0
 switch(b.kind){
 case 'lost':case 'dead':
  if(done)screen(b.kind==='dead'?'win':'lose')
  return
 case 'seek':case 'guard':{
  if(b.kind==='seek')b.a=angle(b,p)
  if(d>69){
   const x=b.x,y=b.y
   const speed=b.kind==='guard'?77:(fast?113:66)+(b.far>1?35:0)
   move(b,b.a,dt*speed);bounds(b,37);stride(b,x,y,53)
  }
  if(done){
   const k=chooseAttack()
   if(k)windup(k);else state('seek',.17)
  }
  break
 }
 case 'warn':
  if(b.duration-b.left<b.tracking){
   const lead=time-p.lastMove<.07?.19*p.speed:0
   const target={x:p.x,y:p.y};move(target,p.heading,lead);bounds(target,p.radius)
   b.a=angle(b,target)
  }
  if(done)strike()
  break
 case 'rush':{
  const x=b.x,y=b.y
  move(b,b.a,Math.min(dt,b.left+dt)*(fast?543:455));bounds(b,37)
  b.lastMove=time;b.walk+=dt*15
  if(!b.spark||time-b.spark>.04){effect('rush',b,.22,b.a);b.spark=time}
  for(const o of targets()){
   if(dist(o,b)<32+o.radius&&!b.contacts.has(o)){
    b.contacts.add(o);hurt(o)
   }
  }
  if(endState())return
  if(done||Math.hypot(x-b.x,y-b.y)<dt*100)recover()
  break
 }
 case 'strike':if(done)recover();break
 case 'rest':
  if(done){
   const k=b.chain&&chooseAttack(true)
   if(k)windup(k,true);else state('seek',fast?.34:.53)
  }
  break
 case 'break':if(done)state('seek',.58);break
 }
 bounds(b,37)
 const gap=34+p.radius
 if(b.kind!=='rush'&&dist(b,p)<gap&&!p.dash&&!bond.transition){
  move(p,angle(b,p),gap-dist(b,p));bounds(p,p.radius)
 }
}
