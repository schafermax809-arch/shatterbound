function clockText(){
 return Math.floor(run.elapsed/60)+':'+String(Math.floor(run.elapsed%60)).padStart(2,'0')
}
function relicRow(id,choice){
 const el=document.createElement(choice?'button':'div'),item=relics[id]
 el.className='relic'
 el.innerHTML='<canvas width="45" height="45"></canvas><span><strong>'+item.name+'</strong>'+item.desc+'</span>'
 paintIcon(el.firstChild.getContext('2d'),id,22.5,22.5,45)
 if(choice)el.onclick=()=>{if(mode==='reward'&&takeReward(id))screen('play')}
 return el
}
function report(next){
 const panel=$('report');panel.replaceChildren()
 if(['home','help','play'].includes(next))return
 if(next==='reward'){
  panel.innerHTML='<p>Wähle ein Relikt oder heile AZUR.</p>'
  for(const id of run.offers)panel.append(relicRow(id,true))
  const heal=document.createElement('button')
  heal.disabled=azur.hp>=azur.max
  heal.textContent=heal.disabled?'AZUR vollständig geheilt':'♥  +1 Kernleben statt Relikt'
  heal.onclick=()=>{if(mode==='reward'&&takeReward('heal'))screen('play')}
  panel.append(heal);return
 }
 const m=run.mods,paused=next==='pause'
 const details=paused?[
  ['AZUR',azur.hp+' / '+azur.max],['Ritterhülle',shell.hp+' / '+shell.max],
  ['Schaden · Hülle / Kern',+(6*m.damage).toFixed(2)+' / '+(5*m.damage*m.core).toFixed(2)],
  ['Feuerrate',Math.round(100*m.rate)+' %'],['Dash',(cooldown*m.dash).toFixed(2)+' s']
 ]:[
  ['Besiegt',run.defeated.map(id=>encounters[id].name).join(' · ')||'—'],
  ['Spielzeit',clockText()],['Schaden verursacht',Math.round(run.dealt)],
  ['Schaden erlitten',run.taken],['Hüllen zerstört',run.broken]
 ]
 if(next==='win')panel.innerHTML='<p>Fünf Siegel ruhen noch. Der letzte Zugang bleibt verschlossen.</p>'
 for(const [key,value] of details)panel.innerHTML+='<div class="stat">'+key+'<strong>'+value+'</strong></div>'
 if(!run.items.length)panel.innerHTML+='<p>Keine Relikte</p>'
 for(const id of run.items)panel.append(relicRow(id,false))
}
