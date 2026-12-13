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
 let seed=38482,wins=0
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const core of Object.keys(cores))for(const id of Object.keys(vessels))for(const w of Object.keys(weapons)){
  reset();mode='play';pick(core);pick(id);pick(w)
  p.x=W*.5;p.y=H*.202;interact()
  for(let j=0;j<2;j++){
   gate(j)
   let sign=1,changed=-10
   for(let i=0;i<120*95&&mode==='play'&&!inHall();i++){
    const a=angle(p,b),d=dist(p,b),near=b.kind==='warn'&&b.left<.57
    const range=Math.min(stats().range*.76,182)
    let dir=a+Math.PI/2*sign,boost=false
    dir+=sign*clamp((range-d)/74,-1.23,.98)
    if(b.kind==='air'){dir=angle(b.goal,p);boost=d<126}
    if(near){
     if(['swing','wave','slam','claw','backhand','crush'].includes(b.attack))dir=a+Math.PI
     if(['charge','thrust','drive'].includes(b.attack))dir=b.a+Math.PI/2*sign
     boost=b.left<.28&&d<220
    }
    const ahead={x:p.x,y:p.y};move(ahead,dir,40);bounds(ahead,p.radius)
    if(dist(p,ahead)<25&&time-changed>.5){sign*=-1;changed=time}
    tick(1/120,{x:Math.cos(dir),y:Math.sin(dir),aim:a,fire:true,dash:boost})
   }
   if(!inHall())break
   go(350)
   if(!j)assert(takeReward(run.offers[0]))
   else go(300)
  }
  if(mode==='win')wins++
  console.log(core,id,w,mode,run.defeated.length,Math.round(run.elapsed),run.broken)
 }
 console.log('Completed runs',wins)
 assert(wins>0)
}
