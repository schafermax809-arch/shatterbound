// Bonuses are derived from ownership, never accumulated on scene entry.
const relics={
 resonance:{name:'Elementarresonanz',desc:'+50 % Schaden durch die Kernpassive.',color:'#ff9d59',icon:['000020000','001121100','010121010','010222010','121222121','010222010','010121010','001121100','000020000'],stats:{resonance:1.5}},
 soul:{name:'Seelenfragment',desc:'+35 % Schaden in freier Kernform.',color:'#a3faff',icon:['000011000','000121000','001221000','012210010','112100120','010001210','000012100','000121000','000100000'],stats:{core:1.35}},
 anchor:{name:'Hüllenanker',desc:'+1 Hüllen-LP, −8 % Bewegungstempo der Hülle.',color:'#87afff',icon:['000121000','000101000','000121000','011222110','000121000','100121001','210121012','012222210','000111000'],stats:{armor:1,speed:.92}},
 glass:{name:'Glaskanone',desc:'+32 % direkter Schaden, −1 Hüllen-LP.',color:'#ff638c',icon:['001111100','012212210','121121212','112112111','012011210','001202100','000121000','000010000','000010000'],stats:{armor:-1,all:1.32}},
 after:{name:'Nachhall',desc:'Jeder dritte Treffer wiederholt nach 0,28 s 45 % Schaden.',color:'#ac9aff',icon:['000010000','001012100','010001210','100100121','101210121','100100121','010001210','001012100','000010000'],hit(s){
  const z=b.status;z.count=(z.count||0)+1
  if(z.count%3===0)z.pending.push({at:time+.28,dmg:s.dmg*.45,kind:'after'})
 }},
 last:{name:'Letzter Funke',desc:'Bei Hüllenbruch einmal pro Kampf 55 Schaden im Umkreis von 205.',color:'#ffdb6a',icon:['100020001','010121010','001222100','012212210','221101122','012212210','001222100','010121010','100020001'],shatter(o){
  if(b.status.spark)return
  b.status.spark=true;effect('echo',o,.56,0,205)
  if(dist(o,b)<=205)impact({...o,a:angle(o,b),dmg:55,wave:true})
 }},
 split:{name:'Plasmasplitter',desc:'Treffer spalten zwei Geschosse mit je 28 % Schaden ab.',color:'#60eeff',icon:['000020000','010020010','021020120','002020200','000111000','003323300','000323000','000020000','000010000'],
 hit(s){
  if(s.secondary||b.kind==='break'||endState())return
  for(const sign of [-1,1]){
   const shard={...s,range:180,primary:false,a:angle(s,b)+sign*.58,speed:325,dmg:s.dmg*.28,born:time,secondary:true}
   move(shard,shard.a+Math.PI,12);shots.push(shard)
  }
 }},
 charge:{name:'Überladung',desc:'+40 % direkter Schaden, −20 % Feuerrate.',color:'#ffbb5c',icon:['000001210','000012100','000121000','001210000','012222210','000012100','000121000','001210000','012100000'],stats:{damage:1.4,rate:.8}},
 iron:{name:'Eisenherz',desc:'+1 maximaler Lebenspunkt für die Ritterhülle.',color:'#c6beff',icon:['011101110','122212221','121222121','121131121','012131210','012131210','001232100','000121000','000010000'],stats:{armor:1}},
 shift:{name:'Phasensplitter',desc:'Dash lädt 25 % kürzer auf. Du bleibst verwundbar.',color:'#73e5ff',icon:['110011000','021002100','002100210','000210021','000120012','002100210','021002100','110011000','000000000'],stats:{dash:.75}},
 unstable:{name:'Instabiler Kern',desc:'+50 % Schaden, solange AZUR außerhalb der Hülle ist.',color:'#ff7dae',icon:['000001000','001012000','001221010','012331210','012112210','121221121','121121121','012212210','001111100'],stats:{core:1.5}},
 echo:{name:'Vergeltung',desc:'Bei Schaden trifft eine Welle für 30 Schaden im Radius von 165. Lädt 3 s auf.',color:'#ec9aff',icon:['000111000','012000210','120010021','100121001','101232101','100121001','120010021','012000210','000111000'],
 hurt(o){
  if(time<run.echoReady)return
  run.echoReady=time+3;effect('echo',o,.5,0,165)
  if(dist(o,b)<=165)impact({...o,a:angle(o,b),dmg:30*(o===azur?run.mods.core:1),wave:true})
 }}
}
function derive(ids){
 const m={damage:1,rate:1,armor:0,dash:1,core:1,speed:1,all:1,resonance:1}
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
  refreshBody();shell.hp=shell.max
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
