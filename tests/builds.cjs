const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const files=['weapons','entities','boss','combat','kharos','items','run','hall','frames','build']
const code=files.map(n=>fs.readFileSync(path.join(__dirname,'..','game',n+'.js'),'utf8')).join('\n')
const ctx={Image:class {},azure:['','','cyan'],ember:['','','orange'],stone:null,console,assert,sound(){},actor(){},effect(){},effects:[]}
vm.runInNewContext(code+'\nfunction screen(next){mode=next}\n('+testBuilds.toString()+')()',ctx)
function testBuilds(){
 function go(n,keys={}){
  for(let i=0;i<n;i++)tick(1/120,{x:0,y:0,aim:0,...keys})
 }
 function pick(id){
  const spot=stations().find(s=>s.id===id)
  p.x=spot.x;p.y=spot.y
  if(prepAction())interact()
  if(spot.type==='body')go(205)
 }
 function gate(i){
  const g=gates()[i];p.x=g.x;p.y=g.y;interact();go(130)
 }
 function defeat(){
  impact({x:b.x,y:b.y,a:0,dmg:9999});go(448)
  assert(inHall()&&p===shell&&shell.hp===shell.max)
 }
 let count=0
 mode='play'
 for(const core of Object.keys(cores))for(const id of Object.keys(vessels))for(const w of Object.keys(weapons)){
  reset();pick(core);pick(id);pick(w)
  assert(p===shell&&run.core===core&&shell.id===id&&shell.gear===w)
  assert.equal(shell.radius,vessels[id].radius);assert.equal(shell.max,vessels[id].hp)
  p.x=b.x-100;p.y=b.y
  go(620,{fire:true})
  const z=b.status
  assert(z.sum>55&&z.sum<235,[core,id,w,z.sum].join(' '))
  assert(z.procAt>0&&z.burn.length<=3)
  assert(!run.elapsed&&!run.dealt&&!run.items.length&&!run.defeated.length)
  if(w!=='channel'){
   go(335);const before=z.sum
   go(120,{fire:true,aim:Math.PI})
   assert.equal(z.sum,before)
  }
  p.x=W*.5;p.y=H*.202;interact();assert(!training())
  gate(0);assert(run.locked&&run.scene==='vorath');setWorkshop(true);assert(!training())
  state('seek',200);p.x=b.x-96;p.y=b.y
  go(70,{fire:true});assert(b.hp<b.max)
  const old=stats(shell)
  shell.hp=1;hurt(shell);assert(p===azur&&shell.status==='broken')
  assert.equal(stats().speed,cores[core].speed)
  assert.equal(stats().damage,cores[core].damage)
  const hp=b.hp;go(70);p.x=b.x-104;p.y=b.y;go(57,{fire:true})
  assert(b.hp<hp);azur.hp=1;defeat()
  assert(azur.hp===1&&shell.gear===w&&stats().speed===old.speed)
  assert(takeReward('heal'));gate(1)
  assert(run.core===core&&shell.id===id&&gear()===weapons[w])
  state('seek',200);p.x=b.x-91;p.y=b.y;go(70,{fire:true})
  assert(b.hp<b.max);defeat();assert(run.finish);count++
 }
 console.log('PASS',count,'loadouts, training, elements, break, free fire, restoration, both arenas')
 reset();pick('volt');pick('hunter');pick('sword')
 p.x=b.x-128;p.y=b.y
 go(100,{fire:true,aim:1});assert(b.status.sum>0)
 go(90);pick('lance');p.x=b.x-128;p.y=b.y
 go(100,{fire:true,aim:1});assert.equal(b.status.sum,0)
 p.x=b.x-315;go(100,{fire:true});assert.equal(b.status.sum,0)
 p.x=b.x-250;go(100,{fire:true});assert(b.status.sum>0)
 bond.fire=.3;bond.cd=.91;pick('channel')
 assert.equal(bond.fire,.3);assert.equal(bond.cd,.91)
 run.items=Object.keys(relics);run.mods=derive(run.items);refreshBody()
 const snapshot=JSON.stringify(stats());refreshBody();assert.equal(JSON.stringify(stats()),snapshot)
 assert.deepEqual(run.mods,derive([...run.items,...run.items]))
 assert.equal(shell.max,4);assert.equal(shell.speed,201*.92)
 p.x=b.x-80;p.y=b.y;go(200,{fire:true});go(300)
 assert(shots.length===0&&!b.status.pending.length&&b.status.sum<300)
 enterScene('vorath');shell.hp=1;p.x=b.x-85;p.y=b.y;hurt(shell)
 assert(b.status.spark&&b.hp===b.max-85)
 trigger('shatter',p);assert.equal(b.hp,b.max-85)
 enterScene('kharos');assert(!b.status.spark)
 console.log('PASS sword arc, lance alignment and reach, cooldowns, stacked modifiers, bounded chains, last spark')
}
