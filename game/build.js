// Registries contain immutable base data. The live bodies own health and timers.
const cores={
 azur:{name:'AZUR',element:'Plasma',passive:'Plasmaresonanz',desc:'Jeder 5. Treffer entlädt Plasma.',speed:210,colors:azure,damage:5,delay:.265,range:1100,velocity:500,limit:5,bonus:6,cue:'pulse'},
 ignis:{name:'IGNIS',element:'Feuer',passive:'Verbrennung',desc:'Bis zu 3 Brände für je 2 s.',speed:200,colors:ember,damage:4,delay:.38,range:200,velocity:475,limit:3,bonus:.8,cue:'flame',burst:2},
 volt:{name:'VOLT',element:'Blitz',passive:'Übertragung',desc:'6 Ladungen erzeugen einen Blitz.',speed:242,colors:['#852c04','#ffc400','#fff951','#ffffef'],damage:2.55,delay:.175,range:560,velocity:760,limit:6,bonus:7,cue:'spark'}
}
const vessels={
 brute:{name:'Berserker',hp:6,speed:143,radius:14,rate:.82,power:1.16,dash:1.1,size:92,step:81,passive:'Kampfeswut',desc:'+4 % Schaden je verlorenem LP.',boost:()=>1+.04*(shell.max-shell.hp)},
 knight:{name:'Ritter',hp:5,speed:170,radius:11,rate:1,power:1,dash:1,size:77,step:67,passive:'Balance',desc:'Ausgeglichene Rüstung und Mobilität.',boost:()=>1},
 hunter:{name:'Jäger',hp:3,speed:201,radius:9,rate:1.16,power:.83,dash:.78,size:67,step:60,passive:'Momentum',desc:'In Bewegung bis +14 % Schaden.',boost:()=>1+.14*shell.momentum}
}
const weapons={
 channel:{name:'Plasmakanalisator',short:'Kanal',desc:'Direkte Geschosse · große Reichweite',damage:6,delay:.32,range:1100,velocity:560,cue:'fire',type:'bolt'},
 sword:{name:'Großschwert',short:'Schwert',desc:'Breiter Hieb · 3er-Kombo',damage:21,delay:.715,range:132,arc:1.33,cue:'blade',type:'arc'},
 lance:{name:'Energielanze',short:'Lanze',desc:'Schmaler Stoß · präzises Zielen',damage:7.25,delay:.305,range:263,width:9,cue:'pierce',type:'line'}
}
function coreDef(){return cores[run.core]}
function vesselDef(){return vessels[shell.id]}
function gear(){return weapons[shell.gear]}
function stats(body=p){
 const m=run.mods,free=body===azur,v=vesselDef(),w=free?coreDef():gear()
 const power=free?m.core:v.power*v.boost()
 return {damage:w.damage*power*m.damage*m.all,delay:w.delay/(m.rate*(free?1:v.rate)),
  dash:cooldown*m.dash*(free?1:v.dash),range:w.range,
  speed:free?w.speed:v.speed*m.speed,max:free?2:Math.max(1,v.hp+m.armor)}
}
function refreshBody(){
 const lost=shell.max-shell.hp,s=stats(shell)
 shell.max=s.max;shell.hp=shell.hp?Math.max(1,s.max-lost):0
 shell.speed=s.speed;shell.radius=vesselDef().radius;azur.speed=coreDef().speed
}
function training(){return run.scene==='hall'&&run.prep&&!run.locked}
function stations(){
 const list=[]
 for(const [type,registry,x] of [['core',cores,.17],['body',vessels,.385],['gear',weapons,.605]]){
  Object.keys(registry).forEach((id,i)=>list.push({type,id,x:W*x,y:H*(.338+i*.205),data:registry[id]}))
 }
 list.push({type:'exit',x:W*.5,y:H*.202})
 return list
}
function nearStand(){
 if(!training())return null
 const spot=stations().sort((a,b)=>dist(p,a)-dist(p,b))[0]
 return dist(p,spot)<Math.min(59,W*.093,H*.097)?spot:null
}
function prepAction(){
 const s=nearStand()
 if(!s)return null
 if(s.type==='exit')return azur.vessel?'Zur Halle':null
 if(s.type==='core'&&s.id!==run.core)return s.id.toUpperCase()+' wählen'
 if(s.type==='gear'&&azur.vessel&&s.id!==shell.gear)return s.data.name+' nehmen'
 if(s.type==='body'&&(!azur.vessel||s.id!==shell.id))return s.data.name+' übernehmen'
 return null
}
function resetTarget(){
 shots=[];run.attack=null;run.combo=0;run.lastSwing=null
 b.status={burn:[],charge:0,pending:[],labels:[],sum:0,spark:false}
}
function setWorkshop(on){
 if(run.locked||!inHall())return
 run.prep=on;stone=null;resetTarget()
 b.x=W*.813;b.y=H*.49
 p.x=W*.5;p.y=H*(on?.28:.68)
 p.dash=0;azur.x=p.x;azur.y=p.y
 sound('ignite')
}
function selectStand(){
 const s=nearStand()
 if(!s||!prepAction())return
 if(s.type==='exit'){setWorkshop(false);return}
 resetTarget()
 if(s.type==='core'){run.core=s.id;azur.path=[]}
 if(s.type==='gear')shell.gear=s.id
 if(s.type==='body'){
  if(azur.vessel){
   shell.status='empty';shell.momentum=shell.cast=0
   azur.vessel=null;p=azur
  }
  shell=run.shell=run.bodies[s.id];shell.x=s.x;shell.y=s.y
  run.baseArmor=s.data.hp
 }
 refreshBody()
 if(s.type==='body')beginEntry()
 else{sound('ignite');burst(p,coreDef().colors[2],14)}
}
function beginEntry(){
 bond.transition={kind:'enter',start:time,duration:bond.started?.48:1.62,x:azur.x,y:azur.y}
 azur.path=[];azur.cast=0;sound('bind')
}
function backToForge(){return inHall()&&!run.prep&&!run.locked&&azur.vessel&&dist(p,{x:W*.5,y:H*.843})<43}

