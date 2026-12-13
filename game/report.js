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
  panel.innerHTML='<p>Wähle ein Relikt oder heile '+coreDef().name+'.</p>'
  for(const id of run.offers)panel.append(relicRow(id,true))
  const heal=document.createElement('button')
  heal.disabled=azur.hp>=azur.max
  heal.textContent=heal.disabled?coreDef().name+' vollständig geheilt':'♥  +1 Kernleben statt Relikt'
  heal.onclick=()=>{if(mode==='reward'&&takeReward('heal'))screen('play')}
  panel.append(heal);return
 }
 const paused=next==='pause',v=vesselDef(),c=coreDef(),w=gear(),s=stats(),m=run.mods
 const details=paused?[
  [c.name+' · '+c.element,azur.hp+' / '+azur.max], [v.name+' · '+shell.status.replace('occupied','aktiv').replace('empty','leer').replace('broken','zerstört').replace('repair','Reparatur'),shell.hp+' / '+shell.max],
  ['Waffe der Hülle',w.name],['Aktiv',azur.vessel?w.short:'Kernform'],
  ['Schaden · Hülle / Kern',+stats(shell).damage.toFixed(2)+' / '+(+stats(azur).damage.toFixed(2))],
  ['Angriffe / s · Reichweite',+(1/s.delay).toFixed(2)+' · '+s.range],
  ['Tempo · Radius',Math.round(s.speed)+' · '+p.radius],['Dash',s.dash.toFixed(2)+' s'],
  ['Elementarwirkung',Math.round(m.resonance*100)+' %']
 ]:[
  ['Besiegt',run.defeated.map(id=>encounters[id].name).join(' · ')||'—'],
  ['Spielzeit',clockText()],['Schaden verursacht',Math.round(run.dealt)],
  ['Schaden erlitten',run.taken],['Hüllen zerstört',run.broken]
 ]
 if(next==='win')panel.innerHTML='<p>Fünf Siegel ruhen noch. Der letzte Zugang bleibt verschlossen.</p>'
 for(const [key,value] of details)panel.innerHTML+='<div class="stat">'+key+'<strong>'+value+'</strong></div>'
 if(paused)panel.innerHTML+='<p>'+c.passive+' · '+c.desc+'<br>'+v.passive+' · '+v.desc+'<br>'+w.desc+'</p>'
 if(!run.items.length)panel.innerHTML+='<p>Keine Relikte</p>'
 for(const id of run.items)panel.append(relicRow(id,false))
}
