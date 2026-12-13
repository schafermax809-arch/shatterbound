let audio,muted=false
const cues={
 flame:[330,48,.23,.09],spark:[1540,400,.1,.036],blade:[370,33,.36,.13],pierce:[250,1230,.16,.08],
 bind:[175,540,.58,.1],ignite:[330,990,.64,.11],exit:[680,185,.3,.08],
 pulse:[880,345,.12,.034],thrust:[250,770,.52,.06],
 fire:[640,220,.08,.028],hit:[145,65,.09,.055],block:[970,680,.12,.04],
 dash:[420,48,.23,.09],charge:[76,155,.67,.085],wave:[220,540,.78,.06],slam:[120,48,.75,.11],swing:[520,275,.45,.055],strike:[120,22,.39,.2],
 hurt:[190,34,.21,.15],break:[620,33,.64,.14],win:[196,784,1,.1],
 lose:[165,31,.9,.13],ui:[430,650,.11,.06]
}
function unlock(){
 if(!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
function sound(name){
 if(!audio||muted)return
 let [from,to,duration,vol]=cues[name],t=audio.currentTime
 for(let i=0;i<(name==='break'?7:name==='win'?3:1);i++){
  let o=audio.createOscillator(),g=audio.createGain(),start=t+i*.055
  o.type=['strike','hurt','break','charge','blade','flame'].includes(name)?'sawtooth':'triangle'
  o.frequency.setValueAtTime(from*(1+i*.25),start)
  o.frequency.exponentialRampToValueAtTime(to*(1+i*.25),start+duration)
  g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(vol/(1+i),start+.008)
  g.gain.exponentialRampToValueAtTime(.0001,start+duration)
  o.connect(g).connect(audio.destination);o.start(start);o.stop(start+duration)
 }
}
