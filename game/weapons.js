function bolt(o,aim,damage,speed,offset){
 const s={x:o.x,y:o.y,born:time,a:aim,dmg:damage*run.mods.damage*(o===azur?run.mods.core:1),speed,plasma:o===azur}
 move(s,aim,offset);shots.push(s);burst(s,'#71faff',4,60)
}
function coreCombat(o,aim){
 bolt(o,aim,5,500,10)
 bond.fire=.265/run.mods.rate;o.cast=.13;sound('pulse')
}
function shellCombat(o,aim){
 bolt(o,aim,6,560,18)
 bond.fire=.32/run.mods.rate;o.cast=.16;sound('fire')
 if(!o.dash)move(o,aim,-1.15)
}
function advanceShots(dt){
 const live=shots
 for(let i=live.length-1;i>=0&&shots===live;i--){
  const s=live[i]
  move(s,s.a,dt*(s.enemy?(b.phase===2?156:135):s.speed))
  if(s.enemy){
   const target=targets().find(o=>dist(s,o)<o.radius+6)
   if(target){live.splice(i,1);hurt(target);continue}
  }else if(b.kind!=='air'&&dist(s,b)<(s.secondary?29:39)){
   live.splice(i,1);impact(s);trigger('hit',s);continue
  }
  if(s.x<W*.055||s.x>W*.945||s.y<H*.14||s.y>H*.91)live.splice(i,1)
 }
}
