let mutant
function mutantParts(){
 const crop=(...args)=>cut(scenery.kharos,0,0,...args)
 return {
  scarf:crop(68,66,156,76,'M71 121L101 97L75 98L104 81L162 80L187 69L222 94L169 132L144 113L110 132Z'),
  head:crop(197,57,90,96,'M209 114L204 84L219 58H284V107L271 107L258 141L234 150Z'),
  trunk:crop(128,74,128,139,'M133 145L162 93L200 78L212 117L236 149L255 141L246 176L227 199L188 207L137 190Z'),
  belt:crop(162,177,57,124,'M167 177L212 183L205 211L210 243L200 234L194 297L181 245L173 251L183 197Z'),
  arm:crop(71,99,113,100,'M177 111L177 144L152 154L121 176L107 195L79 167L115 134L132 132L151 105Z'),
  claw:crop(17,135,113,194,'M119 177L106 207L119 230L107 260L98 235L89 247L87 289L99 326L68 315L46 302L28 285L18 239L32 190L46 202L70 145L92 137L85 173L111 148Z'),
  fist:crop(252,180,61,83,'M258 204L291 181L309 220L305 251L284 262L273 249L276 232Z'),
  thigh:crop(117,192,65,68,'M118 228L135 204L161 192L180 206L166 252L139 257Z'),
  boot:crop(98,228,68,88,'M124 230L159 240L144 282L149 313L99 315L109 279Z'),
  knee:crop(203,189,72,76,'M208 202L235 192L273 222L266 247L240 263L211 239Z'),
  heel:crop(196,235,77,80,'M218 238L261 252L237 281L269 306L201 313L205 279Z')
 }
}
function drawKharos(r,t){
 const m=mutant??=mutantParts(),a=r.load,s=r.swing,h=r.heavy
 const air=r.air,w=r.walk,beat=Math.sin(r.cycle),turn=Math.abs(r.turn)
 const breath=Math.sin(time*5.6),side=r.turn<0?-1:1
 const pivot=1-ease(turn)
 const jump=b.kind==='air'?Math.sin(t*Math.PI)*Math.min(116,b.y-46):0
 const bend=18*r.tired+18*a*(b.attack==='leap'?1:-.42)+22*s*h+14*r.rush+53*r.drop
 const x=181+9*w*beat+12*s-6*a,y=195+4*breath+6*w*Math.cos(2*r.cycle)+bend*.53
 ctx.save();ctx.translate(0,47-jump);ctx.scale(side*.46,.46);ctx.translate(-181,-310)
 const leg=(sign)=>{
  const left=sign<0,{step,lift}=stridePose(r,sign)
  const hip=x+sign*25,ankle=181+sign*(58+15*a+9*s)+step*45-30*air
  const floor=288-lift*38-air*(left?58:20)-r.drop*6
  const [kx,ky]=hinge(hip,y,ankle,floor,56,-1)
  link(hip,y,kx,ky,41,'#251b1b')
  if(left){
   limb(m.thigh,hip,y-4,kx,ky,156,200,143,239)
   limb(m.boot,kx,ky,ankle,floor,143,240,125,288)
  }else{
   limb(m.knee,hip,y,kx,ky,220,203,246,242)
   limb(m.heel,kx,ky,ankle,floor,242,248,226,288)
  }
 }
 leg(1)
 part(m.scarf,x,y-94,183,102,.14*Math.sin(time*6-.6)+r.cloth*.38,(1+.32*r.cloth)*(1-.68*pivot),1)
 leg(-1)
 ctx.save();ctx.translate(x,y)
 ctx.rotate(.08*w*beat+.15*w+.29*s+.21*r.rush-.19*a-.39*r.roar-.15*r.hit+.81*r.drop)
 ctx.translate(-181,-195)
 const fx=276-62*pivot-35*beat*w-20*a+19*s,fy=235+9*breath-25*w-54*a-34*air
 link(229,135,fx-9,fy-39,39,'#361d1a')
 link(235,143,fx-9,fy-39,27,'#ab694a')
 part(m.fist,fx,fy,288,232,.23*w*beat-.23*a)
 link(162,128,215,155,68,'#281914')
 part(m.trunk,181,195,181,195,0,1.04,1.02)
 part(m.belt,192,186,192,186,.14*Math.sin(time*6)+.28*r.cloth)
 const hx=238-54*pivot-8*r.hit,hy=137+4*breath+10*r.tired-12*r.roar
 part(m.head,hx,hy,238,137,-.09*beat*w-.3*r.roar+.14*a-.21*s+.1*r.hit)
 if(r.rage>.04){
  ctx.save();ctx.globalAlpha*=r.rage
  orb(hx+22,hy-27,24,'#ff1111');glint(hx+22,hy-27,14,'#ffe5cf');ctx.restore()
 }
 // The shoulder leads. The wrist follows through beyond the elbow.
 const back=b.attack==='backhand',load=back?-1.03:1.04+1.05*h
 const sx=158+18*pivot+16*s-6*a,sy=128-14*a+6*breath
 const upper=blend(.31*beat*w+load*a-(back?.14:1.71)*s+.7*air-.49*r.rush+.76*r.roar,-.97,pivot)
 const ex=sx-58*Math.cos(upper)-43*Math.sin(upper),ey=sy-58*Math.sin(upper)+43*Math.cos(upper)
 link(sx,sy,ex,ey,39,'#723b2a')
 part(m.arm,sx,sy,158,128,upper)
 const wrist=blend(.44*beat*w+(.64+1.17*h)*a-(back?.75:1.9-.83*h)*s+.46*air+.61*r.roar,-.46,pivot)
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
