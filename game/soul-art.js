// The same painted armor is used for the dormant vessel and its scattered parts.
let husk
function emptyArmor(){
 if(shell.id!=='knight')return suitSprite(shell.id,0,0,true)
 return dormantKnight()
}
function dormantKnight(){
 if(husk)return husk
 husk=document.createElement('canvas');husk.width=husk.height=240
 const c=husk.getContext('2d')
 c.scale(3,3);c.translate(40,40)
 c.save()
 // Remove the plasma plume and black out the slits.
 c.clip(new Path2D('M-34 34V-6L-8 -8L-8 -14L-1 -21L7 -15L8 -8L34 -4V34Z'))
 c.filter='grayscale(.91) brightness(.98)'
 c.drawImage(cast,60,0,335,406,-29.52,-36.36,60.3,73.08)
 c.restore()
 c.fillStyle='#090d18'
 c.fill(new Path2D('M-7 -11L0 -8L7 -11L4 -7L0 -6L-4 -7Z'))
 return husk
}
// [cutout, joint x/y, landing x/y, spin, height]
const pieces=[
 ['M-9 -21H9V-7L0 -3L-9 -7Z',0,-12,-30,18,-1.05,29],
 ['M-8 -6L0 -3L9 -6L7 9L0 14L-8 9Z',0,4,0,22,.55,13],
 ['M-24 -6H-8V10H-24Z',-13,1,-17,35,-2.4,16],
 ['M8 -6H24V11H8Z',13,1,25,24,1.3,18],
 ['M-19 10H0V36H-19Z',-9,24,9,38,1.14,10],
 ['M0 10H19V36H0Z',10,24,36,35,-1.7,13]
].map(([d,...data])=>[new Path2D(d),...data])
function wreckage(age=time-shell.brokenAt){
 ctx.save();ctx.translate(shell.x,shell.y)
 if(age<.12){
  ctx.translate(0,age*55);ctx.rotate(age*2.7);ctx.drawImage(emptyArmor(),-40,-40,80,80)
  for(let i=0;i<6;i++){
   ctx.rotate(tau/6)
   stroke(new Path2D('M0 0 L12 -2 L10 3 L33 2'),'#aeffff',1.6)
  }
  orb(0,0,38,'#65fbff')
 }else{
  for(const [path,x,y,dx,dy,spin,height] of pieces){
   const u=clamp((age-.12)/(.46+height*.008),0,1)
   const f=1-(1-u)**2,h=4*height*u*(1-u)
   const X=x+(dx-x)*f,Y=y+(dy-y)*f
   ctx.save();ctx.translate(X,Y)
   ctx.fillStyle='#03051388';ctx.beginPath();ctx.ellipse(0,5,9,3,0,0,tau);ctx.fill()
   ctx.translate(0,-h);ctx.rotate(spin*f);ctx.translate(-x,-y)
   ctx.scale(1.13,1.13);ctx.clip(path)
   ctx.drawImage(emptyArmor(),-40,-40,80,80);ctx.restore()
  }
 }
 ctx.restore()
}
function fissures(level){
 if(level==='intact')return
 const critical=level==='critical'
 for(const d of ['M-14 -3l6 4 -3 3 6 6','M6 -5L2 -1L5 2L1 7',...(critical?['M14 3L8 6L10 11L4 15','M-5 -14L-2 -10L-5 -7']:[])]){
  const cut=new Path2D(d)
  stroke(cut,'#080718',3.3);stroke(cut,critical?'#c3fdff':'#55b6da',critical?1.55:1)
 }
 if(critical){
  ctx.fillStyle='#131527';ctx.fill(new Path2D('M-15 0L-10 -2L-12 5L-16 6Z'))
 }
}
function armorLight(power,eyes,dir=0){
 const critical=shell.damage==='critical'
 const pulse=Math.sin(time*(critical?17:4)),hit=clamp(1-(time-shell.hit)*3,0,1)
 const side=dir===1?-1:dir===3?1:0
 ctx.save();ctx.globalAlpha*=power
 if(hit>0)orb(side*5,3,7+hit*15,'#24d9ff84')
 if(eyes&&dir!==2){
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(const s of side?[side]:[-1,1]){
   const u=side?s*9:s*3.1
   orb(u,-8,4,coreDef().colors[1])
   glint(u,-8,2.4,coreDef().colors[3],-.28*s)
  }
  ctx.restore()
 }
 for(let s of [-1,1])glint(s*(side?7:12),1,1.6+pulse*.45,coreDef().colors[2],s*.52)
 if(critical||shell.damage==='cracked'){
  const n=critical?8:3
  for(let i=0;i<n;i++){
   const u=(time*(critical?1.8:.83)+i*.381)%1
   const x=(i%2?-1:1)*(9+u*13)
   ctx.globalAlpha=power*(1-u)
   glint(x,8-24*u,critical?3:2,'#63edff',i)
   if(critical&&i%3===0)rect(x,8+u*22,3,3,'#b3a5bf')
  }
 }
 ctx.restore()
}
function vacant(){
 if(!shell.hp){wreckage();return}
 const t=bond.transition,enter=t?.kind==='enter',v=progress()
 const awake=enter?clamp((v-.39)*3,0,1):t?.kind==='exit'?1-v:0
 const rise=enter?clamp((v-.66)*3,0,1):t?.kind==='exit'?1-v:0
 ctx.save();ctx.translate(shell.x,shell.y)
 ctx.fillStyle='#030511ad';ctx.beginPath();ctx.ellipse(0,29,25,6,0,0,tau);ctx.fill()
 if(!bond.started&&!enter){
  ctx.save();ctx.translate(0,27);ctx.scale(1,.38)
  arcLight(35+Math.sin(time*3)*2,0,tau,'#86eaff99',2)
  ctx.restore()
  glint(0,-32+3*Math.sin(time*3),8,'#ffe5ae')
 }
 ctx.translate(0,10*(1-rise));ctx.scale(1,.71+rise*.29)
 if(time-shell.hit<.11)ctx.filter='brightness(1.9)'
 ctx.drawImage(emptyArmor(),-40,-40,80,80);ctx.filter='none'
 if(rise>0){
  ctx.globalAlpha=rise;ctx.drawImage(suitSprite(shell.id,0,shell.id==='knight'?5:0),-38,-38,76,76);ctx.globalAlpha=1
 }
 fissures(shell.damage)
 if(awake>0){
  armorLight(awake,enter&&v>.61)
  ctx.globalAlpha=Math.sin(awake*Math.PI)
  for(const [x,y] of [[15,5],[-15,5],[0,-16],[11,29],[-11,29]]){
   const beam=new Path2D();beam.moveTo(0,2);beam.lineTo(x*awake,2+y*awake)
   stroke(beam,'#afffff',2)
  }
 }
 if(enter&&v>.42){
  ctx.globalAlpha=1-(v-.42)/.58
  arcLight((v-.42)*108,0,tau,'#85efff',2)
  orb(0,0,58,'#00cbffab')
 }
 ctx.restore()
}
