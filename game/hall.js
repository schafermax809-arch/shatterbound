const scenery={}
for(const id of ['sanctum','gates','wrath','brute','hunter','forge',...['knight','brute','hunter'].flatMap(id=>['strike-'+id+'A','strike-'+id+'B'])]){
 const img=new Image();img.src='assets/'+id+'.webp';scenery[id]=img
}
const seals=[
 ['vorath',.327,.345,0,'M-6 -6L0 -4L6 -6V1L0 7L-6 1ZM0 -4V3'],
 ['kharos',.673,.345,1,'M-7 4L-2 -7M-2 7L3 -6M3 6L7 -4'],
 ['iii',.5,.29,2,'M0 -7L6 5H-6ZM0 -3V7'],
 ['iv',.16,.325,3,'M-6 -6L6 6M-6 6L6 -6M0 -8V8'],
 ['v',.84,.325,2,'M-7 0Q0 -10 7 0Q0 10 -7 0M0 -3V3'],
 ['vi',.126,.615,2,'M-6 -6Q0 8 6 -6M0 1V8M-5 5H5'],
 ['vii',.874,.615,3,'M0 -8L6 0L0 8L-6 0ZM0 -3V3']
]
function gates(){
 const size=Math.min(W*.174,H*.267)
 return seals.map(([id,x,y,art,rune],i)=>{
  const h=size*(i<2?1:.78)
  return {id,x:x*W,y:y*H,h,art,rune,reach:Math.min(W*.086,78)}
 })
}
function altar(){return {x:W*.5,y:H*.685}}
function drawHall(){
 if(training()){workshop();return}
 if(!run.locked)tablet('↓ Rüstkammer',W/2,H*.85)
 const cx=W/2,cy=H*.475,r=Math.min(W*.094,H*.154)
 ctx.save()
 ctx.translate(cx,cy)
 for(let i=0;i<7;i++){
  const a=i*tau/7-Math.PI/2,x=Math.cos(a)*r,y=Math.sin(a)*r
  const on=i<run.defeated.length
  if(on){orb(x,y,25,'#13caff');arcLight(r,a-.42,a+.42,'#9bfcff',1.8)}
  ctx.save();ctx.translate(x,y);ctx.rotate(.785)
  rect(-5,-5,10,10,on?'#dfffff':'#a48b6d');rect(-3,-3,6,6,on?'#46eeff':'#16172a');ctx.restore()
 }
 ctx.fillStyle='#141428';ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.fill()
 arcLight(18,0,tau,'#aa8d63',1.5)
 stroke(new Path2D('M-5 -2V-6A5 5 0 0 1 5 -6V-2'),'#dac39b',2)
 rect(-8,-3,16,12,'#ba9b69');rect(-1,0,2,6,'#251d29')
 ctx.restore()
 let guide=!azur.vessel?shell:run.offers.length?altar():null
 for(const [i,g] of gates().entries()){
  const {id,x,y,h,art,rune}=g,done=run.defeated.includes(id),open=id===run.unlocked
  const col=done?'#65f6ff':open?'#ffdb93':'#b8b4cf'
  if(open&&azur.vessel)guide=g
  ctx.save();ctx.translate(x,y)
  orb(0,-h*.43,h*.77,open?'#ffc05565':done?'#24b3ff67':'#040514')
  ctx.globalAlpha=done||open?1:i===1?.79:.69
  ctx.drawImage(gateImage(art,h),-h/2,-h,h,h)
  ctx.globalAlpha=1
  const y0=-h*(art<2?.454:.445)
  if(done||open){
   orb(0,y0,h*.36,done?'#03ceffe8':'#ff922bc7')
   for(let j=0;j<12;j++){
    const u=(time*.46+j*.247)%1
    glint(Math.sin(5*j+time)*h*.19,-u*h*.69,4*Math.sin(u*Math.PI),col,j)
   }
  }
  ctx.save();ctx.translate(.009*h,y0);ctx.scale(h/131,h/131)
  ctx.fillStyle='#0a0c1a';ctx.beginPath();ctx.arc(0,0,9,0,tau);ctx.fill()
  stroke(new Path2D(rune),col,1.8)
  ctx.restore()
  if(i<2){
   const text=encounters[id].name.toUpperCase(),w=W===600?96:110
   rect(-w/2,-3,w,22,'#060915ed');rect(-w/2,-3,w,1,col)
   label((done?'✓ ':'')+text,0,13,15,col)
  }
  ctx.restore()
 }
 const a=altar()
 if(run.offers.length){
  run.offers.forEach((id,i)=>{
   const x=a.x+(i-1)*73,y=a.y-42
   rect(x-17,y+2,34,32,'#252643');rect(x-21,y+30,42,6,'#615773')
   rect(x-21,y,42,6,'#ae966b');rect(x-2,y+7,4,16,'#98eaff')
   ctx.save();ctx.translate(x,y)
   ctx.fillStyle='#504c68'
   ctx.fill(new Path2D('M-16 5H-11V26H-16ZM11 5H16V26H11ZM-20 27H20V30H-20Z'))
   stroke(new Path2D('M-20 0H20M-16 6H16M-19 29H19'),'#e1c697',1)
   ctx.fillStyle='#92faff';ctx.fill(new Path2D('M0 10L5 16L0 23L-5 16Z'))
   ctx.restore()
   const float=y-22+4*Math.sin(time*3+i)
   orb(x,float,44,relics[id].color+'a6')
   paintIcon(ctx,id,x,float,27)
  })
 }
 if(guide&&!busy()&&!bond.transition&&dist(guide,p)>68){
  for(let i=0;i<14;i++){
   const u=(i+time*3%1)/14
   glint(p.x+(guide.x-p.x)*u,p.y+(guide.y-p.y)*u+4*Math.sin(u*11+time*2),4*Math.sin(u*Math.PI),'#ffe3a2',.7)
  }
 }
 for(let i=0;i<57;i++){
  const u=(time*.1+i*.397)%1
  glint(W*(.1+.8*(i*.618%1))+10*Math.cos(time+i),H*(.9-u*.74),3*Math.sin(u*Math.PI),'#8edcffae',i)
 }
}
function hallHint(){
 if(training()){workshopHint();return ''}
 if(backToForge())return (touching?'Schild':'[ E ]')+' · Zur Rüstkammer'
 if(run.finish)return 'Zwei Siegel leuchten · Fünf bleiben gebunden'
 if(run.repair)return 'Die Hülle setzt sich zusammen'
 if(run.travel||bond.transition)return ''
 const use=touching?'Schild antippen':'[ E ]'
 if(!azur.vessel)return action()?use+'  ·  Hülle übernehmen':'Nähere dich der leeren Rüstung'
 if(destination())return use+'  ·  '+action()
 if(run.offers.length)return 'Wähle ein Relikt am Altar'
 const near=gates().find(g=>dist(g,p)<g.reach)
 if(near)return run.defeated.includes(near.id)?'Siegel aktiviert':'Tor versiegelt'
 return 'Zum Tor von '+encounters[run.unlocked].name
}
function drawRepair(){
 const t=1-(run.repair-time)/1.65
 ctx.save();ctx.translate(shell.x,shell.y)
 orb(0,0,90,'#1ea7ffb0')
 for(let j=0;j<6;j++){
  const a=j*tau/6+t*3,r=(1-t)*63,x=Math.cos(a)*r,y=Math.sin(a)*r
  const path=new Path2D();path.moveTo(0,0);path.quadraticCurveTo(-y,x,x,y)
  stroke(path,'#47dbff',2);glint(x,y,7,'white')
 }
 ctx.restore()
 wreckage(.87*(1-t))
 ctx.save();ctx.globalAlpha=clamp(2-t*2.6,0,1)
 ctx.translate(54*t,-20*Math.sin(t*Math.PI));drawElementCore();ctx.restore()
}
function veil(){
 if(!run.travel)return
 const t=Math.sin(Math.PI*clamp(time-run.travel.start,0,1))
 ctx.save();ctx.globalAlpha=Math.min(1,t*1.14);rect(0,0,W,H,'#050818')
 orb(W/2,H/2,143,'#194698');glint(W/2,H/2,t*56,'#9dffff',.785)
 ctx.restore()
}

// Cache the expensive downsampling of the arches until the next resize.
const archCache=new Map()
function gateImage(art,h){
 const key=art+'-'+h
 if(!archCache.has(key)){
  const c=document.createElement('canvas'),s=Math.ceil(h*ctx.getTransform().a)
  c.width=c.height=s
  const g=c.getContext('2d');g.imageSmoothingQuality='high'
  g.drawImage(scenery.gates,art%2*627+4,art>1?627:0,619,art>1?627:606,0,0,s,s)
  archCache.set(key,c)
 }
 return archCache.get(key)
}
// Give the central lock the same proportions on tall and wide screens.
function hallFloor(c,w,h){
 const a=scenery.sanctum,mid=Math.round(h*.475)
 const half=Math.round(Math.min(w*.145,h*.23))
 const from=[0,95,241,701,890,992],to=[0,Math.round(h*.098),mid-half,mid+half,Math.round(h*.9),h]
 for(let i=0;i<5;i++){
  c.drawImage(a,0,from[i],a.width,from[i+1]-from[i],0,to[i],w,to[i+1]-to[i])
 }
}
