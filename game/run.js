let run
const encounters={
 vorath:{name:'Vorath',title:'Der Eidbrecher',hp:640,update:vorath,phase:'EIDBRUCH'},
 kharos:{name:'Kharos',title:'Der Verwachsene',hp:680,update:kharos,phase:'ENTFESSELTER ZORN'}
}
function newRun(){
 createPair()
 const bodies={}
 for(const spot of stations().filter(s=>s.type==='body'))bodies[spot.id]=new Shell(spot.x,spot.y,spot.id)
 shell=bodies.knight
 run={azur,shell,core:'azur',bodies,locked:false,prep:true,baseArmor:shell.max,scene:'hall',defeated:[],items:[],mods:derive([]),
  unlocked:'vorath',offers:[],travel:null,repair:0,finish:0,echoReady:0,
  elapsed:0,dealt:0,taken:0,broken:0}
 makeBoss();resetTarget();b.x=W*.813;b.y=H*.49
}
function inHall(){return run.scene==='hall'}
function busy(){return !!(run.travel||run.repair||run.finish)}
function destination(){
 if(training()||!inHall()||!azur.vessel||busy())return
 if(run.offers.length&&dist(p,altar())<87)return 'reward'
 const gate=gates().find(g=>g.id===run.unlocked&&!run.defeated.includes(g.id))
 if(gate&&dist(p,gate)<gate.reach)return gate.id
}
function travel(to){
 if(to==='vorath')run.locked=true
 run.travel={to,start:time};sound('bind')
}
function enterScene(id){
 run.prep=false
 if(id!=='hall')run.locked=true
 run.scene=id;shots=[];fx=[];effects=[];stone=null;shake=banner=0
 bond.ready=time;bond.transition=null;bond.fire=bond.cd=0
 for(const o of [azur,shell]){
  o.x=W/2;o.y=H*.685;o.dash=o.cast=o.immune=0;o.lastMove=-10;o.hit=-10
 }
 azur.path=[];makeBoss();resetTarget();shell.momentum=0
 if(inHall()){
  run.repair=time+1.65
  p=azur;azur.vessel=null;azur.x-=54
  shell.status='repair';sound('bind')
 }else{
  const def=encounters[id]
  state('seek',1.22);stepBossFrames();announce(def.name.toUpperCase()+' · '+def.title)
 }
}
function sceneStep(){
 const t=run.travel
 if(t){
  if(time-t.start>=.5&&!t.entered){t.entered=true;enterScene(t.to)}
  if(time-t.start>=1)run.travel=null
 }else if(run.repair&&time>=run.repair){
  run.repair=0;shell.hp=shell.max;shell.brokenAt=null;shell.status='occupied'
  p=azur.vessel=shell;azur.x=p.x;azur.y=p.y
  burst(p,'#66faff',40);sound('ignite')
  if(run.defeated.length===1)run.offers=rewardPool()
  else run.finish=time+2.35
 }else if(run.finish&&time>=run.finish)screen('win')
}
function encounter(dt){
 if(inHall()||busy())return
 stepBossFrames()
 b.left-=dt;b.flash-=dt
 if(endState()){
  if(b.left<=0){
   if(b.kind==='lost')screen('lose')
   else{
    run.defeated.push(run.scene);run.unlocked=null;travel('hall')
   }
  }
  return
 }
 encounters[run.scene].update(dt)
}

function makeBoss(){
 b={x:W*.5,y:H*.335,hp:encounters[run.scene]?.hp||640,max:encounters[run.scene]?.hp||640,phase:1,a:Math.PI/2,walk:0,flash:0,
  recent:[],ready:{},follow:0,blocked:0,far:0}
 state('dormant',1)
}
function state(kind,duration){b.kind=kind;b.left=b.duration=duration}
