function tablet(text,x,y,size=16,color='#ffdfab'){
 ctx.font='bold '+size+'px Georgia,serif'
 const w=ctx.measureText(text).width+18
 rect(x-w/2,y-size,w,size+6,'#070d1de8')
 label(text,x,y,size,color)
}
function workshop(){
 const near=nearStand(),size=Math.min(1,H/605)
 for(const s of stations()){
  const {x,y,id,type,data}=s
  if(type==='exit'){
   if(azur.vessel){
    orb(x,y-20,62,'#ffc47577')
    tablet('↑  Halle der Siegel',x,y-8)
   }
   continue
  }
  const picked=type==='core'?run.core===id:type==='body'?azur.vessel&&id===shell.id:azur.vessel&&shell.gear===id
  const on=near?.id===id
  ctx.save();ctx.translate(x,y)
  ctx.scale(size,size)
  const col=picked?coreDef().colors[2]:on?'#ffd896':'#a79884'
  if(on||picked)orb(0,0,66,col+'63')
  ctx.save();ctx.translate(0,22);ctx.scale(1,.32)
  for(let i=8;i>=0;i-=2){
   ctx.fillStyle=i?'#191523':'#323244';ctx.beginPath();ctx.arc(0,i,39,0,tau);ctx.fill()
   arcLight(38,0,tau,i?'#6a5851':col,2)
  }
  arcLight(31,0,tau,col,1);ctx.restore()
  if(type==='core')elementSprite(id,0,-6,1.08)
  if(type==='body'&&!picked&&!(bond.transition&&id===shell.id)){
   const h=data.size*.93
   ctx.drawImage(suitSprite(id,0,0,true),-h/2,21-h*.89,h,h)
  }
  if(type==='gear'){
   for(const i of [-1,1]){
    rect(i*19-3,-19,6,40,'#654638');rect(i*19-3,-20,6,4,'#e1af67')
   }
   rect(-24,10,48,7,'#986342');rect(-24,-8,48,6,'#463136')
   const length=id==='channel'?46:id==='lance'?70:63
   drawGear(id,-length*.45,6,-.44,length,coreDef().colors)
  }
  ctx.restore()
  tablet(data.short||data.name,x,y+size*47,W<700?16:15,picked?col:'#fff1d2')
 }
 const x=b.x,y=b.y
 ctx.save();ctx.translate(x,y)
 ctx.rotate(Math.max(0,.15-(time-b.hit))*.75)
 rect(-5,-28,10,66,'#916743');rect(-25,-13,50,8,'#ad824f')
 rect(-16,-32,32,14,'#5d4332');rect(-10,-29,20,4,'#e6c490')
 for(const [r,col] of [[22,'#251824'],[19,'#c59f67'],[16,'#7f2827'],[11,'#edd3a0'],[6,'#ae3025']]){
  ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=col;ctx.fill()
 }
 ctx.restore()
 tablet('Training',x,y-63)
 tablet(Math.round(b.status.sum)+' Schaden',x,y-42,15,'#99f2ff')
}
function workshopHint(){
 const s=nearStand(),use=touching?'Schild':'E'
 let info='',line=''
 if(s&&s.type!=='exit'){
  const d=s.data
  info=s.type==='body'?d.hp+' LP · Tempo '+d.speed+' · '+d.passive:s.type==='core'?d.passive:d.name+' · '+d.damage+' Schaden'
  line=d.desc
  if(s.type==='gear'&&!azur.vessel)line='Zuerst eine Hülle übernehmen'
 }else if(s?.type==='exit'&&!azur.vessel)info='Übernimm zuerst eine Hülle'
 else if(azur.vessel){info='Rechts trainieren · Oben zur Halle';line=use+' zum Verlassen der Hülle'}
 else{info='Kern links · Hüllen mittig · Waffen rechts';line='Geh zum Sockel und nutze '+use}
 const y=H*.919
 if(info)tablet(info,W/2,y-19,W<700?18:16,'#ffdea6')
 if(line)tablet(line,W/2,y+2,W<700?18:15,'#dcd5f6')
 if(!bond.transition){
  const next=prepAction()
  if(next)tablet(use+' · '+next+(canSwitch()?'':' · '+Math.max(0,bond.ready-time).toFixed(1)+' s'),W/2,y+23,17,'#90f7ff')
  else if(azur.vessel&&s)tablet(use+' · Verlassen',W/2,y+26,16,'#b7e7ff')
 }else tablet('Seelenbindung',W/2,y+26,16,coreDef().colors[2])
}
function buildHud(w){
 const c=coreDef(),v=vesselDef(),z=b.status
 const text=azur.vessel?gear().short:'Kern'
 rect(10,85,w,23,'#060c1de3')
 label(text,20,101,14,c.colors[2],'left')
 const level=run.core==='ignis'?z.burn.length:Math.floor(z.charge)
 label(c.element+' '+level+'/'+c.limit,w,101,14,'#fff2d6','right')
 if(azur.vessel&&shell.id==='hunter')rect(10,108,w*shell.momentum,3,'#8ffbb3')
 if(azur.vessel&&shell.id==='brute'&&shell.hp<shell.max)tablet('Wut +'+Math.round((v.boost()-1)*100)+' %',w-26,127,13)
}
