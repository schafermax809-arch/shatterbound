// Attack chains are finite. Each follow-up has its own windup and aim lock.
function hunt(){
 const d=dist(b,p),rage=b.phase===2
 const pinned=Math.min(p.x-W*.068,W*.932-p.x,p.y-H*.162,H*.878-p.y)<58
 const choices=[]
 function add(id,weight){
  if(weight>0&&time>=(b.ready[id]||0))choices.push([id,weight*(b.recent[0]===id?.12:b.recent[1]===id?.6:1)])
 }
 add('claw',d<157?6:0)
 add('crush',d<136&&!pinned?5:0)
 add('combo',d<172?5:0)
 add('leap',d>120?(pinned?3:7):1)
 add('drive',d>150?(d>280?10:6):0)
 add('frenzy',rage&&!pinned&&d<306?8:0)
 if(!choices.length){state('seek',.13);return}
 let pick=Math.random()*choices.reduce((n,x)=>n+x[1],0)
 for(const [id,w] of choices)if((pick-=w)<=0){beginHunt(id);return}
}
function beginHunt(id){
 b.recent=[id,...b.recent.slice(0,1)]
 b.ready[id]=time+({claw:1.55,crush:3,leap:3.3,drive:3,combo:4.7,frenzy:10})[id]
 b.frenzy=id==='frenzy'
 b.chainList=b.frenzy?['drive','claw','backhand','crush']:
  id==='combo'?(b.phase===2?['claw','backhand','claw']:['claw','backhand']):[id]
 nextClaw(false)
}
function nextClaw(follow){
 const k=b.attack=b.chainList.shift(),rage=b.phase===2
 b.a=angle(b,p);b.follow=follow
 b.range=k==='drive'?Math.min(450,dist(b,p)+48):k==='leap'?93:k==='crush'?125:145
 const duration={drive:.73,leap:.54,claw:.61,backhand:.48,crush:.91}[k]
 state('warn',duration*(rage?.88:1)+(follow&&k==='claw'?.17:0))
 sound(k==='drive'?'charge':k==='crush'?'slam':k==='leap'?'wave':'swing')
}
function landClaw(){
 const k=b.attack,heavy=k==='crush'||k==='leap'
 state('strike',b.chainList.length?.19:.33)
 sound('strike');shake=heavy?9:4
 effect(heavy?'slam':k,b,.39,b.a,b.range);burst(b,'#ff4538',heavy?30:14,210)
 for(const o of targets()){
  if(dist(o,b)<=b.range+o.radius*.4&&(heavy||Math.cos(angle(b,o)-b.a)>=0))hurt(o)
  if(b.kind!=='strike')return
 }
 if(heavy&&b.phase===2){
  b.quake={x:b.x,y:b.y,at:time+.56}
  effect('tremor',b,.56,0,147)
 }
}
function restClaw(){
 if(b.chainList.length){nextClaw(true);return}
 state('rest',b.frenzy?1.66:b.attack==='crush'||b.attack==='leap'?.78:.47)
}
function kharos(dt){
 const done=b.left<=0,rage=b.phase===2,d=dist(p,b),x=b.x,y=b.y
 if(b.quake&&time>=b.quake.at){
  const q=b.quake;b.quake=null
  effect('slam',q,.36,0,147);shake=5;sound('strike')
  for(const o of targets())if(dist(q,o)<=147)hurt(o)
  if(endState()||b.kind==='break')return
 }
 switch(b.kind){
 case 'break':if(done)state('seek',.5);break
 case 'seek':
  b.a=angle(b,p)
  if(d>77){move(b,b.a,dt*(rage?182:143));bounds(b,37);stride(b,x,y,93)}
  if(done)hunt()
  break
 case 'warn':
  if(b.left>.36)b.a=angle(b,p)
  if(['claw','backhand'].includes(b.attack)&&d>98&&b.left>.18){
   move(b,b.a,dt*94);bounds(b,37)
  }
  if(!done)break
  if(b.attack==='leap'){
   b.origin={x,y};b.goal={x:p.x,y:p.y};bounds(b.goal,37)
   state('air',rage?.51:.68);sound('dash')
  }else if(b.attack==='drive'){
   state('rush',b.range/(rage?655:562));b.contacts=new Set();sound('strike')
  }else landClaw()
  break
 case 'air':{
  const t=clamp(1-b.left/b.duration,0,1)
  b.x=b.origin.x+(b.goal.x-b.origin.x)*t;b.y=b.origin.y+(b.goal.y-b.origin.y)*t
  if(done)landClaw()
  break
 }
 case 'rush':
  move(b,b.a,Math.min(dt,b.left+dt)*b.range/b.duration);bounds(b,37)
  if(!b.spark||time-b.spark>.035){effect('rush',b,.23,b.a);b.spark=time}
  for(const o of targets())if(dist(b,o)<35+o.radius&&!b.contacts.has(o)){
   b.contacts.add(o);hurt(o);if(b.kind!=='rush')return
  }
  if(done||Math.hypot(x-b.x,y-b.y)<dt*100)restClaw()
  break
 case 'strike':if(done)restClaw();break
 case 'rest':if(done)state('seek',rage?.23:.36);break
 }
 if(!['air','rush'].includes(b.kind)&&!p.dash&&!bond.transition&&dist(b,p)<34+p.radius){
  move(p,angle(b,p),34+p.radius-dist(b,p));bounds(p,p.radius)
 }
}
