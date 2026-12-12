const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const files=['weapons','entities','boss','combat']
const code=files.map(n=>fs.readFileSync(require('node:path').join(__dirname,'..','game',n+'.js'),'utf8')).join('\n')
const ctx={console,assert,sound(){},actor(){},effect(){},effects:[]}
vm.runInNewContext(code+`
function screen(next){mode=next}
function go(n=1,keys={}){
 for(let i=0;i<n;i++)tick(1/120,{x:0,y:0,aim:0,...keys})
}
function first(){
 reset();mode='play'
 assert.equal(p,azur);assert(!action());go(180,{fire:true});assert.equal(b.hp,640)
 go(32,{x:1});assert(action());interact();go(130)
 assert(!bond.started&&b.kind==='dormant'&&azur.hp===2&&shell.hp===5)
 go(67);assert(p===shell&&bond.started)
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
let coreVictory=false,shellVictory=false,chained=false;let seed=249;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(let width of [960,600]){
 W=width;H=width===960?540:890
 for(let style of ['stationary','orbit','react','core']){
 let results=[]
 for(let n=0;n<6;n++){
  first()
  let phase=1,combo=false,sign=1,changed=-10
  for(let i=0;i<120*95&&mode==='play';i++){
   const a=angle(p,b),d=dist(p,b),near=b.kind==='warn'&&b.left<.57
   if(style==='core'&&azur.vessel&&canSwitch())interact()
   let dir=a+Math.PI/2*sign,boost=false
   if(style==='react'||style==='core'){
    dir+=sign*clamp((178-d)/116,-.52,.98)
    if(near){
     if(['swing','wave','slam'].includes(b.attack))dir=a+Math.PI
     if(['charge','thrust'].includes(b.attack))dir=b.a+Math.PI/2*sign
     boost=b.left<.28&&d<220
    }
    const ahead={x:p.x,y:p.y};move(ahead,dir,40);bounds(ahead,p.radius)
    if(dist(p,ahead)<25&&time-changed>.5){sign*=-1;changed=time}
   }
   tick(1/120,{x:style==='stationary'?0:Math.cos(dir),y:style==='stationary'?0:Math.sin(dir),aim:a,fire:true,dash:boost})
   if(b.phase===2)phase=2
   if(b.follow)combo=true
  }
  if(mode==='win'&&p===azur)coreVictory=true;if(mode==='win'&&p===shell)shellVictory=true;if(combo)chained=true;results.push([mode,Math.round(time),p===azur?'core':'shell',azur.hp,shell.hp,b.hp,phase,combo])
 }
 console.log(width,style,results.map(r=>r[0]+' '+r[1]+' '+r[2]+' '+r[5]).join(' | '),results.some(r=>r[7]))
 }
}
assert(coreVictory&&shellVictory&&chained);console.log('PASS wins in both forms and phase II combo')
`,ctx)

