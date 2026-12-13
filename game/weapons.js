// Primary hits enter the element and relic pipelines exactly once.
// All delayed, reflected and split damage terminates at impact().
function bolt(o,aim,damage,speed,offset,range){
 const s={x:o.x,y:o.y,born:time,a:aim,dmg:damage,speed,range,plasma:o===azur,primary:true}
 move(s,aim,offset);shots.push(s);burst(s,coreDef().colors[2],4,60)
}
function coreCombat(o,aim){
 const c=coreDef(),s=stats(o)
 for(let i=0;i<(c.burst||1);i++)bolt(o,aim,s.damage,c.velocity*(i?.7:1),10,s.range)
 bond.fire=s.delay;o.cast=.13;sound(c.cue)
}

function shellCombat(o,aim){
 const w=gear(),s=stats(o)
 bond.fire=s.delay;o.cast=Math.min(.29,s.delay*.54);sound(w.cue)
 if(w.type==='bolt'){
  run.attack={born:time,life:s.delay*.99,aim,w}
  bolt(o,aim,s.damage,w.velocity,18,s.range)
  if(!o.dash)move(o,aim,-1.15)
  return
 }
 const combo=w.type==='arc'&&time-(run.lastSwing??-10)<s.delay+.46?(run.combo+1)%3:0
 run.combo=combo;run.lastSwing=time
 run.attack={born:time,life:Math.min(w.type==='arc'?.47:.245,s.delay*.91),aim,w,combo,hit:false,
  dmg:s.damage*(combo===2?1.18:1),previous:0}
}
function swingAngle(a,u){
 return a.aim+(a.combo===1?-1:1)*a.w.arc*(2*clamp((u-.14)/.65,0,1)-1)
}
function advanceMelee(){
 const a=run.attack
 if(!a)return
 const u=(time-a.born)/a.life
 if(p!==shell||u>=1||endState()){run.attack=null;return}
 if(a.w.type==='bolt')return
 const d=dist(p,b),theta=angle(p,b),w=a.w
 const target=training()?19:31
 let touches=false
 if(w.type==='arc'){
  const span=Math.abs(swingAngle(a,u)-swingAngle(a,a.previous))
  const diff=Math.acos(clamp(Math.cos(theta-swingAngle(a,u)),-1,1))
  touches=u>=.14&&a.previous<=.79&&d<=w.range+target&&diff<=span+Math.asin(Math.min(1,target/Math.max(1,d)))
 }else{
  const along=d*Math.cos(theta-a.aim)
  touches=u>=.12&&u<.65&&along>=0&&along<=w.range*clamp((u-.12)/.24,0,1)+target&&Math.abs(d*Math.sin(theta-a.aim))<=w.width+target
 }
 a.previous=u
 if(touches&&!a.hit&&b.kind!=='air'&&b.kind!=='break'){
  a.hit=true
  const hit={x:b.x,y:b.y,a:a.aim,dmg:a.dmg,primary:true,melee:true,charge:w.type==='line'?1.5:1}
  move(hit,theta,-target);impact(hit)
 }
}
function advanceShots(dt){
 const live=shots
 for(let i=live.length-1;i>=0&&shots===live;i--){
  const s=live[i]
  move(s,s.a,dt*(s.enemy?(b.phase===2?156:135):s.speed))
  if(s.enemy){
   const target=targets().find(o=>dist(s,o)<o.radius+6)
   if(target){live.splice(i,1);hurt(target);continue}
  }else if((time-s.born)*s.speed>s.range){live.splice(i,1);continue}
  else if(b.kind!=='air'&&dist(s,b)<(training()?21:s.secondary?29:39)){
   live.splice(i,1);impact(s);continue
  }
  if(s.x<W*.055||s.x>W*.945||s.y<H*.14||s.y>H*.91)live.splice(i,1)
 }
}
function elementalHit(s){
 const z=b.status,c=coreDef(),power=run.mods.resonance
 if(run.core==='ignis'){
  const old=z.burn.length===c.limit?z.burn.shift():null
  z.burn.push({next:old?.next??time+.5,left:4,damage:c.bonus*power})
 }else{
  z.charge+=s.charge||1
  if(z.charge>=c.limit){
   z.charge-=c.limit
   z.pending.push({at:time+.045,dmg:c.bonus*power,kind:run.core})
  }
 }
 trigger('hit',s)
}
function updateStatus(){
 const z=b.status
 if(!z||endState()||busy())return
 z.labels=z.labels.filter(l=>time-l.at<.72)
 if(b.kind==='break'){z.pending=[];z.burn=[];return}
 if(b.kind==='air')return
 for(const fire of z.burn)if(time>=fire.next){
  fire.next=time+.5;fire.left--
  z.pending.push({at:time,dmg:fire.damage,kind:'burn'})
 }
 z.burn=z.burn.filter(f=>f.left)
 while(z.pending.length&&b.kind!=='break'&&!endState()){
  const i=z.pending.findIndex(q=>q.at<=time)
  if(i<0)break
  const hit=z.pending.splice(i,1)[0]
  z.proc=hit.kind;z.procAt=time
  impact({x:b.x,y:b.y,a:0,dmg:hit.dmg,wave:true,secondary:true})
 }
}

