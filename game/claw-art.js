let mutant
function mutantParts(){
 const crop=(...args)=>cut(scenery.kharos,0,0,...args)
 return {
  scarf:crop(68,66,156,76,'M71 121L101 97L75 98L104 81L162 80L187 69L222 94L169 132L144 113L110 132Z'),
  body:crop(120,54,194,214,'M123 190L140 135L142 84L203 72L224 57H287V124L314 206L311 265L277 266L267 221L243 193L209 203L163 202Z'),
  belt:crop(162,177,57,124,'M167 177L212 183L205 211L210 243L200 234L194 297L181 245L173 251L183 197Z'),
  arm:crop(71,99,113,100,'M177 111L177 144L152 154L121 176L107 195L79 167L115 134L132 132L151 105Z'),
  claw:crop(17,135,113,194,'M119 177L106 207L119 230L107 260L98 235L89 247L87 289L99 326L68 315L46 302L28 285L18 239L32 190L46 202L70 145L92 137L85 173L111 148Z'),
  thigh:crop(117,192,65,68,'M118 228L135 204L161 192L180 206L166 252L139 257Z'),
  boot:crop(98,228,68,88,'M124 230L159 240L144 282L149 313L99 315L109 279Z'),
  knee:crop(203,189,72,76,'M208 202L235 192L273 222L266 247L240 263L211 239Z'),
  heel:crop(196,235,77,80,'M218 238L261 252L237 281L269 306L201 313L205 279Z')
 }
}
function drawKharos(r,t){
 const m=mutant??=mutantParts(),a=r.load,s=r.swing,h=r.heavy
 const air=r.air,breath=Math.sin(time*4)
 const side=r.turn<0?-1:1,pivot=1-ease(Math.abs(r.turn))
 const jump=b.kind==='air'?Math.sin(t*Math.PI)*Math.min(116,b.y-46):0
 const bend=10*r.tired+14*a+14*s*h+7*r.rush+46*r.drop
 const x=181+3*r.sway+18*s-9*a,y=195+2*breath-6*Math.abs(r.weight)+bend
 ctx.save();ctx.translate(0,47-jump);ctx.scale(side*.46,.46);ctx.translate(-181,-310)
 function leg(sign){
  const left=sign<0,f=r.feet[side*sign<0?0:1]
  const hip=x+sign*25,ankle=181+sign*56+f.x*side/.46-19*air
  const floor=288+f.y/.46-f.lift*19-air*(left?37:16)
  const shin=clamp(.04+(hip+sign*27-ankle)*.005+.19*a+.16*s+.38*air+.23*r.drop,-.29,.64)
  const kx=ankle+18*Math.cos(shin)+47*Math.sin(shin),ky=floor-47*Math.cos(shin)+18*Math.sin(shin)
  const turn=clamp(Math.atan2(hip-kx,ky-y)+(left?-.27:.52),-.82,.73)
  link(hip,y,kx,ky,41,'#251b1b')
  if(left){
   part(m.thigh,kx,ky,143,239,turn)
   part(m.boot,ankle,floor,125,288,shin)
  }else{
   part(m.knee,kx,ky,246,242,turn)
   part(m.heel,ankle,floor,226,288,shin)
  }
 }
 leg(1);leg(-1)
 ctx.save();ctx.translate(x,y)
 ctx.rotate(.033*r.stride+.14*s+.095*r.rush-.09*a-.21*r.roar-.06*r.hit+.53*r.drop)
 ctx.translate(-181,-195)
 part(m.scarf,181,101,183,102,.05*Math.sin(time*4.4-.6)+r.cloth*.29)
 // The face, chest and far arm share one continuous painted contour.
 part(m.body,181,195,181,195)
 part(m.belt,192,186,192,186,.07*r.stride+.19*r.cloth)
 if(r.rage>.04){
  ctx.save();ctx.globalAlpha*=r.rage
  orb(260,110,24,'#ff1111');glint(260,110,14,'#ffe5cf');ctx.restore()
 }
 const back=r.attack==='backhand',dash=r.attack==='drive'
 const sx=158+7*pivot+11*s-3*a,sy=128-7*a+2*breath
 const upper=blend(.12*r.stride+(back?-1.24:dash?.32:.61+.79*h)*a-
  (back?.05:dash?.78:1.55)*s+.45*air+.52*r.roar,-.73,pivot)
 const ex=sx-58*Math.cos(upper)-43*Math.sin(upper),ey=sy-58*Math.sin(upper)+43*Math.cos(upper)
 part(m.arm,sx,sy,158,128,upper)
 // Keep a small, bounded elbow bend. The claw follows the shoulder's acceleration.
 const lag=clamp((r.shoulder-a)*.85+(s-r.reach)*.94,-.32,.42)
 const wrist=upper+lag-.19*a+(h?.33:-.19)*s
 ctx.save();ctx.translate(ex,ey);ctx.rotate(wrist)
 ctx.scale(1+r.rage*.13,1+r.rage*.13)
 part(m.claw,0,0,99,176)
 if(r.rage>.02){
  ctx.globalAlpha*=r.rage
  stroke(new Path2D('M-7 2L-32 40L-27 53L-47 77M-32 40L-51 49'),'#ff4126',3)
  for(let i=0;i<3;i++){
   ctx.translate(-13,15);ctx.fillStyle='#ffe0b9'
   ctx.fill(new Path2D('M-16 0Q-27 -22 -21 -33L-7 -4Z'))
   glint(-14,1,7+4*Math.sin(time*11+i),'#ff3e1a')
  }
 }
 ctx.restore();ctx.restore();ctx.restore()
}
function clawTell(t){
 const heavy=['crush','leap'].includes(b.attack)
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a)
  if(b.attack==='drive'){
   for(let j=-1;j<=1;j++){
    const d=23+45*t
    stroke(new Path2D('M'+(-d)+' '+j*14+'L18 '+j*8),'#ff6549',2)
   }
   glint(24,0,17+12*t,'#fff8ce')
  }else if(heavy){
   ctx.rotate(-b.a)
   const top=b.attack==='leap'?34:-62
   for(let j=0;j<10;j++){
    const a=j*tau/10+time*3
    glint(Math.cos(a)*(47-t*31),top+Math.sin(a)*(22-13*t),5+t*8,'#ffb56e',a)
   }
   orb(0,top,10+24*t,'#ff3220')
  }else for(let i=-1;i<=1;i++){
   const l=43+t*25
   stroke(new Path2D('M22 '+i*11+' L'+l+' '+i*17),'#ff5846',1+t)
   glint(l,i*17,6+t*t*16,'#ffe7ba')
  }
  ctx.restore()
}
function landing(){
 const {x,y}=b.goal,u=1-b.left/b.duration
 ctx.save();ctx.translate(x,y)
 orb(0,0,50+40*u,'#28000fe8')
 for(let i=0;i<8;i++){ctx.rotate(tau/8);glint(49-28*u,0,8,'#ff8065')}
 if(showZones)arcLight(b.range,0,tau,'#ff8971',2)
 ctx.restore()
}
