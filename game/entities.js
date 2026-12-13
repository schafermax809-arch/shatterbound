// p is a reference to the current movement/aim target, never a health proxy.
const soulConfig={allowExit:true,reach:68,swapDelay:1.55}
class Body {
 constructor(x,y,hp,radius,speed){
  Object.assign(this,{x,y,hp,max:hp,radius,speed,a:-Math.PI/2,walk:0,immune:0,
   dash:0,cast:0,hit:-10,lastMove:-10,heading:0,trail:-1})
 }
}
class Core extends Body {
 constructor(x,y){
  super(x,y,2,7,210)
  this.vessel=null
  this.path=[]
  this.flame={lookX:0,lookY:0,joints:Array.from({length:9},()=>({x:0,y:0}))}
  this.weapon=coreCombat
 }
}
// Fixed-step visual state. No impulses are applied to the collision body.
function animateCore(dt){
 const f=azur.flame,moving=time-azur.lastMove<.065
 const dir=azur.dash?azur.dir:azur.heading
 const aim=azur.cast>0?azur.a:dir
 const gaze=azur.dash||moving||azur.cast?1:.32
 const look=azur.dash||moving||azur.cast?aim:Math.sin(time*1.3)*2.5
 f.lookX+=(Math.cos(look)*gaze-f.lookX)*dt*16
 f.lookY+=(Math.sin(look)*gaze-f.lookY)*dt*16
 let x=0,y=0
 if(!azur.vessel&&(moving||azur.dash)){
  const speed=azur.dash?1.6:1
  x=-Math.cos(dir)*speed*1.18
  y=speed*(.26+.26*Math.sin(dir))
  if(azur.dash&&Math.sin(dir)<-.65)x=2.92
 }
 for(const joint of f.joints){
  joint.x+=(x-joint.x)*dt*44
  joint.y+=(y-joint.y)*dt*37
  x=joint.x;y=joint.y
 }
}
class Shell extends Body {
 constructor(x,y,id='knight'){
  const v=vessels[id]
  super(x,y,v.hp,v.radius,v.speed)
  this.id=id;this.gear='channel';this.momentum=0
  this.status='empty'
  this.weapon=shellCombat
  this.brokenAt=null
 }
 get damage(){return !this.hp?'broken':this.hp<=2?'critical':this.hp<this.max?'cracked':'intact'}
}
let azur,shell,bond
function createPair(){
 const y=H*.685
 shell=new Shell(W/2,y)
 p=azur=new Core(W*.273,H*.543)
 bond={started:false,transition:null,ready:0,fire:0,cd:0}
}
function endState(){return b.kind==='dead'||b.kind==='lost'}
function action(){
 if(endState()||bond.transition||!shell.hp||!azur.hp)return null
 if(training())return prepAction()||(azur.vessel?'Verlassen':null)
 if(backToForge())return 'Zur Rüstkammer'
 const goal=destination()
 if(goal)return goal==='reward'?'Relikt wählen':'Tor betreten'
 if(busy())return null
 if(azur.vessel)return soulConfig.allowExit?'Verlassen':null
 if(dist(azur,shell)>soulConfig.reach)return null
 return bond.started?'Erneut betreten':'Übernehmen'
}
function canSwitch(){return !!action()&&(destination()||backToForge()||training()&&prepAction()&&nearStand().type!=='body'||time>=bond.ready)&&!p.dash}
function progress(t=bond.transition){return t?clamp((time-t.start)/t.duration,0,1):0}
function interact(){
 if(!canSwitch())return
 if(backToForge()){setWorkshop(true);return}
 if(training()&&prepAction()){selectStand();return}
 const goal=destination()
 if(goal){if(goal==='reward')screen('reward');else travel(goal);return}
 if(azur.vessel){release(false);return}
 beginEntry()
}
function release(shattered){
 const dir=shattered?angle(b,shell):shell.a
 const dest={x:shell.x,y:shell.y}
 move(dest,dir,shattered?78:45);bounds(dest,7)
 // Near a wall, pick the open direction instead of ejecting into the wall.
 if(dist(dest,shell)<28){
  dest.x=shell.x;dest.y=shell.y
  move(dest,angle(shell,{x:W/2,y:H/2}),44);bounds(dest,7)
 }
 run.attack=null;shell.momentum=0
 azur.vessel=null
 shell.status=shattered?'broken':'empty'
 shell.dash=shell.cast=0
 p=azur
 azur.x=shell.x;azur.y=shell.y;azur.a=shell.a;azur.path=[]
 bond.ready=time+soulConfig.swapDelay
 bond.transition={kind:shattered?'eject':'exit',start:time,duration:shattered?.38:.26,
  x:shell.x,y:shell.y,dest}
 if(shattered)azur.immune=1.38
 else sound('exit')
}
function transitionStep(){
 const t=bond.transition,u=progress()
 if(t.kind==='enter'){
  const f=Math.min(1,u/.43),v=f*f*(3-2*f)
  azur.x=t.x+(shell.x-t.x)*v
  azur.y=t.y+(shell.y-t.y)*v-16*Math.sin(f*Math.PI)+10*v*(1-u)
  if(f===1&&!t.lit){
   t.lit=true;burst(shell,'#79efff',22,96);sound('ignite')
  }
  if(u>=1){
   shell.status='occupied';p=azur.vessel=shell
   shell.a=azur.a;shell.lastMove=-10;azur.y=shell.y
   bond.ready=time+soulConfig.swapDelay;bond.transition=null
   if(!bond.started){
    bond.started=true
   }
  }
 }else{
  const f=t.kind==='eject'?clamp((u-.22)/.78,0,1):u
  const v=1-(1-f)**2
  azur.x=t.x+(t.dest.x-t.x)*v;azur.y=t.y+(t.dest.y-t.y)*v-14*Math.sin(Math.PI*f)
  bounds(azur,azur.radius)
  if(u>=1)bond.transition=null
 }
}
function breakShell(){
 run.broken++;shell.brokenAt=time
 if(azur.vessel)release(true)
 else{
  shell.status='broken'
  if(bond.transition?.kind==='enter')bond.transition=null
 }
 burst(shell,coreDef().colors[2],37,190);burst(shell,'#ac89eb',16,135)
 effect('fracture',shell,.52);sound('break');shake=8;stop=.105
}
// Both targets remain vulnerable during voluntary transfers. Only a shell
// occupied at the instant of impact can absorb damage for AZUR.
function targets(){return azur.vessel?[shell]:shell.hp?[azur,shell]:[azur]}
function hurt(o){
 if(!o.hp||o.immune>0||endState()||!bond.started)return
 if(inHall()||busy())return
 run.taken++;o.hp--;o.hit=time;o.immune=.86
 effect('hurt',o,.26);burst(o,'#94eaff',14)
 shake=o===p?6:2;stop=o===p?.055:.025
 const shattered=o===shell&&!shell.hp
 if(shattered){breakShell();trigger('shatter',azur)}
 if(o===azur&&!azur.hp){
  bond.transition=null;shots=[];sound('lose');state('lost',.55);burst(azur,'#00cbff',42,210)
 }else{if(!shattered)sound('hurt');trigger('hurt',o)}
}
