const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const files=['weapons','entities','boss','combat','kharos','items','run','hall','frames','build']
const code=files.map(n=>fs.readFileSync(require('node:path').join(__dirname,'..','game',n+'.js'),'utf8')).join('\n')
const ctx={azure:['','','cyan'],ember:['','','orange'],Image:class {},stone:null,console,assert,sound(){},actor(){},effect(){},effects:[]}
vm.runInNewContext(code+`
function screen(next){mode=next}
function go(n=1,keys={}){
 for(let i=0;i<n;i++)tick(1/120,{x:0,y:0,aim:0,...keys})
}
function checkMotion(){
 reset()
 for(const form of [0,1,2]){
  enterScene(form===2?'kharos':'vorath')
  b.phase=form===1?2:1
  b.a=Math.PI;b.x+=12;stepBossFrames()
  assert.equal(b.flip.face,-1);assert.equal(b.flip.walk,12)
  b.lastMove=time;assert(runCels.includes(combatCel(form,0)))
  for(const [attack,seq] of [[form===2?'claw':'swing',horizontal[form]],[form===2?'crush':'slam',overhead[form]]]){
   b.attack=attack;state('warn',.66)
   const poses=new Set()
   for(let i=0;i<79;i++)poses.add(combatCel(form,i/79))
   assert.deepEqual([...poses],seq.slice(0,-3))
   state('strike',.31)
   assert.equal(combatCel(form,0),seq.at(-3))
   assert.equal(combatCel(form,.99),seq.at(-1))
  }
  state('dead',1);assert.equal(combatCel(form,.9),15)
 }
}
checkMotion()
console.log('PASS full-body cycles, windup, contact, recovery and death')
function first(){
 reset();mode='play'
 assert.equal(p,azur);assert(!action());go(180,{fire:true});assert.equal(b.hp,640)
 go(32,{x:1});assert(action());interact();go(130)
 assert(!bond.started&&b.kind==='dormant'&&azur.hp===2&&shell.hp===5)
 go(67);assert(p===shell&&bond.started&&inHall())
 setWorkshop(false);gate(0);assert.equal(run.scene,'vorath')
}
function gate(index){
 const g=gates()[index]
 p.x=g.x;p.y=g.y;assert.equal(destination(),g.id);interact();go(123)
}
function frozen(){first();state('seek',200);go(190)}
frozen()
hurt(shell);assert(shell.hp===4&&azur.hp===2&&shell.damage==='cracked')
go(10);bond.cd=.91;bond.fire=.26;interact();go(12)
assert(p===azur&&azur.immune===0&&bond.cd>.7&&bond.fire>.1)
hurt(azur);assert.equal(azur.hp,1)
go(42);assert.equal(shell.status,'empty')
interact();assert.equal(bond.transition,null)
state('seek',100);b.x=120;b.y=140;go(180)
azur.x=shell.x+100;interact();assert(!bond.transition)
azur.x=shell.x+35;interact();go(60)
assert(azur.hp===1&&p===shell&&shell.hp===4&&shell.immune===0)
go(195);interact();go(36);assert.equal(azur.immune,0)
b.x=shell.x-115;b.y=shell.y;windup('swing');strike()
assert(shell.hp===3&&azur.hp===1)
shell.immune=0;hurt(shell);assert.equal(shell.damage,'critical')
shell.hp=1;shell.immune=0;hurt(shell);assert(!action()&&p===azur&&azur.immune===0)
frozen();soulConfig.allowExit=false;interact();assert(p===shell&&!bond.transition);soulConfig.allowExit=true
shots.push({enemy:true,x:p.x+9,y:p.y,born:time,a:Math.PI})
go(1,{dash:true,x:1});assert(p.dash>0&&shell.hp===4&&azur.hp===2)
go(120);shell.hp=1;hurt(shell);assert(shell.status==='broken'&&azur.immune>0)
const x=p.x,y=p.y;go(70)
assert(!action()&&p===azur&&dist(p,{x,y})>20&&shell.brokenAt!==null)
hurt(azur);assert.equal(azur.hp,2)
go(180);hurt(azur);go(135);hurt(azur);go(90);assert.equal(mode,'lose')
first();assert(shell.hp===5&&azur.hp===2&&shell.brokenAt===null)
console.log('PASS states, HP, dash hit, exit, cooldown, shell destruction, death, reset')
frozen();interact();go(200);interact();go(10)
assert(bond.transition.kind==='enter')
hurt(azur);assert.equal(azur.hp,1)
shell.hp=1;hurt(shell);go(65)
assert(!bond.transition&&!azur.vessel&&shell.status==='broken'&&p===azur)
console.log('PASS destruction during re-entry')
function defeat(){
 impact({x:p.x,y:p.y,dmg:900,a:0});assert.equal(b.kind,'dead');go(440)
 assert(inHall()&&p===shell&&shell.hp===shell.max&&shell.status==='occupied')
}
function destroy(){
 shell.hp=1;hurt(shell);go(194);assert(p===azur&&!shell.hp)
}
frozen();destroy();hurt(azur);defeat()
assert(azur.hp===1&&run.taken===2&&run.broken===1&&run.dealt===640)
assert(new Set(run.offers).size===3&&destination()==='reward')
assert(takeReward('heal')&&azur.hp===2&&!run.items.length&&!takeReward('iron'))
gate(1);destroy();hurt(azur);go(140);hurt(azur);go(100);assert.equal(mode,'lose')
for(const id of Object.keys(relics)){
 frozen();assert(!run.items.length&&!run.broken&&!run.taken&&!run.defeated.length)
 defeat();assert(!takeReward('heal'))
 run.offers=[id];assert(takeReward(id)&&!takeReward(id)&&!rewardPool().includes(id))
 const m=run.mods;gate(1);assert(run.mods===m&&b.max===680)
 assert.equal(shell.hp,5+m.armor)
 state('seek',100);p.y=b.y+100
 shellCombat(shell,0);assert(Math.abs(shots[0].dmg-6*m.damage*m.all)<.001)
 assert.equal(bond.fire,.32/run.mods.rate)
 shots=[];coreCombat(azur,0);assert(Math.abs(shots[0].dmg-5*m.damage*m.core*m.all)<.001)
 shots=[];player(.008,{x:1,y:0,dash:true,aim:0});assert.equal(bond.cd,id==='shift'?cooldown*.75:cooldown);p.dash=0
 if(id==='split'){
  shellCombat(shell,angle(p,b));for(let i=0;i<30&&shots.length===1;i++)go();assert(shots.length===2&&shots.every(s=>s.secondary))
  go(27);assert(!shots.length&&b.hp<673)
 }
 if(id==='echo'){
  hurt(shell);assert.equal(b.hp,650);shell.immune=0;hurt(shell);assert.equal(b.hp,650)
 }
 beginHunt('leap');go(75);assert.equal(b.kind,'air')
 const target=b.goal.x;p.x+=90;go(88);assert.equal(b.x,target)
 impact({x:p.x,y:p.y,dmg:340,a:0});assert.equal(b.phase,2);go(181)
 beginHunt('frenzy');let rested=false
 for(let j=0;j<800;j++){go();if(b.kind==='rest'&&b.frenzy&&b.left>1.5){rested=true;break}}
 assert(rested)
 state('seek',100);shell.immune=0;destroy();defeat();assert(run.defeated.length===2)
 go(320);assert.equal(mode,'win')
}
console.log('PASS gates, repair, retained HP, healing, all items, jump lock, frenzy, second loss, core finish')
let coreVictory=false,shellVictory=false,chained=false;let seed=249;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(const enemy of ['vorath','kharos'])for(let width of [960,600]){
 W=width;H=width===960?540:890
 for(let style of ['stationary','orbit','react','core']){
 let results=[]
 for(let n=0;n<6;n++){
  first()
  if(enemy==='kharos')enterScene(enemy)
  let form,phase=1,combo=false,sign=1,changed=-10
  for(let i=0;i<120*95&&mode==='play'&&!inHall();i++){
   const a=angle(p,b),d=dist(p,b),near=b.kind==='warn'&&b.left<.57
   if(style==='core'&&azur.vessel&&canSwitch())interact()
   let dir=a+Math.PI/2*sign,boost=false
   if(style==='react'||style==='core'){
    dir+=sign*clamp((178-d)/116,-.52,.98)
    if(b.kind==='air'){dir=angle(b.goal,p);boost=d<126}
    if(near){
     if(['swing','wave','slam','claw','backhand','crush'].includes(b.attack))dir=a+Math.PI
     if(['charge','thrust','drive'].includes(b.attack))dir=b.a+Math.PI/2*sign
     boost=b.left<.28&&d<220
    }
    const ahead={x:p.x,y:p.y};move(ahead,dir,40);bounds(ahead,p.radius)
    if(dist(p,ahead)<25&&time-changed>.5){sign*=-1;changed=time}
   }
   tick(1/120,{x:style==='stationary'?0:Math.cos(dir),y:style==='stationary'?0:Math.sin(dir),aim:a,fire:true,dash:boost})
   if(b.kind==='dead')form=p===azur?'core':'shell'
   if(b.phase===2)phase=2
   if(b.follow)combo=true
  }
  if(inHall()&&form==='core')coreVictory=true;if(inHall()&&form==='shell')shellVictory=true;if(combo)chained=true;results.push([inHall()?'win':mode,Math.round(time),form||'core',azur.hp,shell.hp,inHall()?0:b.hp,phase,combo])
 }
 console.log(enemy,width,style,results.map(r=>r[0]+' '+r[1]+' '+r[2]+' '+r[5]).join(' | '),results.some(r=>r[7]))
 }
}
assert(coreVictory&&shellVictory&&chained);console.log('PASS wins in both forms and phase II combo')
`,ctx)

