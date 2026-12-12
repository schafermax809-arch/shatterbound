// Bonuses are derived from ownership, never accumulated on scene entry.
const relics={
 split:{name:'Plasmasplitter',desc:'Treffer spalten zwei Geschosse mit je 28 % Schaden ab.',color:'#60eeff',icon:['000020000','010020010','021020120','002020200','000111000','003323300','000323000','000020000','000010000'],
 hit(s){
  if(s.secondary||b.kind==='break'||endState())return
  for(const sign of [-1,1]){
   const shard={...s,a:angle(s,b)+sign*.58,speed:325,dmg:s.dmg*.28,born:time,secondary:true}
   move(shard,shard.a+Math.PI,12);shots.push(shard)
  }
 }},
 charge:{name:'Überladung',desc:'+40 % Projektilschaden, −20 % Feuerrate.',color:'#ffbb5c',icon:['000001210','000012100','000121000','001210000','012222210','000012100','000121000','001210000','012100000'],stats:{damage:1.4,rate:.8}},
 iron:{name:'Eisenherz',desc:'+1 maximaler Lebenspunkt für die Ritterhülle.',color:'#c6beff',icon:['011101110','122212221','121222121','121131121','012131210','012131210','001232100','000121000','000010000'],stats:{armor:1}},
 shift:{name:'Phasensplitter',desc:'Dash lädt 25 % kürzer auf. Du bleibst verwundbar.',color:'#73e5ff',icon:['110011000','021002100','002100210','000210021','000120012','002100210','021002100','110011000','000000000'],stats:{dash:.75}},
 unstable:{name:'Instabiler Kern',desc:'+50 % Schaden, solange AZUR außerhalb der Hülle ist.',color:'#ff7dae',icon:['000001000','001012000','001221010','012331210','012112210','121221121','121121121','012212210','001111100'],stats:{core:1.5}},
 echo:{name:'Vergeltung',desc:'Bei Schaden trifft eine Welle für 30 Schaden im Radius von 165. Lädt 3 s auf.',color:'#ec9aff',icon:['000111000','012000210','120010021','100121001','101232101','100121001','120010021','012000210','000111000'],
 hurt(o){
  if(time<run.echoReady)return
  run.echoReady=time+3;effect('echo',o,.5,0,165)
  if(dist(o,b)<=165)impact({...o,a:angle(o,b),dmg:30*(azur.vessel?1:run.mods.core),wave:true})
 }}
}
function derive(ids){
 const m={damage:1,rate:1,armor:0,dash:1,core:1}
 for(const id of new Set(ids))for(const [k,v] of Object.entries(relics[id].stats||{})){
  if(k==='armor')m.armor+=v
  else m[k]*=v
 }
 return m
}
function trigger(event,arg){for(const id of run.items)relics[id][event]?.(arg)}
function rewardPool(){
 const pool=Object.keys(relics).filter(id=>!run.items.includes(id)),offers=[]
 while(pool.length&&offers.length<3)offers.push(...pool.splice(Math.floor(Math.random()*pool.length),1))
 return offers
}
function takeReward(id){
 if(!run.offers.length||run.scene!=='hall')return false
 if(id==='heal'){
  if(azur.hp>=azur.max)return false
  azur.hp++
 }else{
  if(!run.offers.includes(id)||run.items.includes(id))return false
  run.items.push(id);run.mods=derive(run.items)
  shell.max=shell.hp=run.baseArmor+run.mods.armor
 }
 run.offers=[];run.unlocked='kharos'
 burst(p,'#9bfcff',32);sound('ignite')
 return true
}
function paintIcon(c,id,x,y,size){
 const item=relics[id],step=size/9
 item.icon.forEach((row,j)=>[...row].forEach((value,i)=>{
  if(value==='0')return
  c.fillStyle=['',item.color,'#ffffff','#573d87'][value]
  c.fillRect(x+(i-4.5)*step,y+(j-4.5)*step,step+.1,step+.1)
 }))
}
