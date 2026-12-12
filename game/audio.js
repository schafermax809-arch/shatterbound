let audio,muted=false
const cues={
 fire:[640,220,.08,.028],hit:[145,65,.09,.055],block:[970,680,.12,.04],
 dash:[420,48,.23,.09],warn:[97,165,.36,.065],strike:[120,22,.39,.2],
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
  o.type=['strike','hurt','break','warn'].includes(name)?'sawtooth':'triangle'
  o.frequency.setValueAtTime(from*(1+i*.25),start)
  o.frequency.exponentialRampToValueAtTime(to*(1+i*.25),start+duration)
  g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(vol/(1+i),start+.008)
  g.gain.exponentialRampToValueAtTime(.0001,start+duration)
  o.connect(g).connect(audio.destination);o.start(start);o.stop(start+duration)
 }
}
