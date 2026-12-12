let knight
function knightParts(){
 const front=(...args)=>cut(cast,0,408,...args)
 const back=(...args)=>cut(cast,830,408,...args)
 return {
  cape:back(5,70,275,309,'M134 81L218 73L255 94L249 165L259 216L238 291L223 273L224 309L182 346L191 302L147 374L104 313L47 373L6 306L55 238L106 209L135 157Z'),
  helm:front(189,4,91,116,'M200 84L195 15L217 32L234 5L254 32L278 15L267 89L236 112Z'),
  rear:back(157,3,93,85,'M172 75L157 15L181 28L200 4L218 27L245 14L230 79Z'),
  body:front(166,55,127,162,'M172 86L202 62L235 111L267 64L285 86L274 158L272 195L242 206L180 188L191 123Z'),
  tabard:front(213,183,62,132,'M227 187L245 204L259 188L273 282L255 270L244 312L227 295L222 235Z'),
  shoulder:front(98,49,112,108,'M104 146L115 89L173 51L206 113L168 150L142 140Z'),
  cuff:front(103,159,67,81,'M110 220L117 169L139 161L166 183L143 230Z'),
  hand:front(104,209,51,50,'M108 243L117 216L141 213L151 231L132 257Z'),
  shield:front(273,109,126,262,'M276 133L342 109L395 128L389 323L343 370L279 336Z'),
  blade:front(18,239,124,159,'M89 248L95 239L139 269L132 280L126 273L66 362L20 397L36 344L99 254Z'),
  fire:front(151,619,121,220,'M182 646L226 620L269 645L263 658L249 651L212 790L159 837L158 772L199 648L184 654Z'),
  thigh:front(119,602,94,114,'M129 666L155 624L201 607L193 666L178 714L125 692Z'),
  shin:front(68,670,111,165,'M108 710L147 677L176 721L145 753L141 825L73 834L86 789Z')
 }
}
function drawVorath(r){
 const v=knight??=knightParts(),w=r.walk,a=r.load,s=r.swing,h=r.heavy
 const beat=Math.sin(r.cycle),breath=Math.sin(time*3.1)
 const two=b.phase===2,guard=r.brace
 const x=226+9*w*beat+12*r.yaw*(a+s),y=191+6*w*Math.cos(2*r.cycle)+3*breath+21*h*s+54*r.drop+17*r.roar
 ctx.save();ctx.translate(0,55);ctx.scale(.332,.332);ctx.translate(-226,-390)
 // Legs use the same greave on both sides. The feet stay level at contact.
 function leg(sign){
  const {step,lift}=stridePose(r,sign)
  const hip=x+sign*37,ankle=226+sign*(82+14*a+13*s)+step*r.yaw*56
  const ground=356+step*Math.sin(b.a)*23-38*lift-13*r.drop
  const [kx,ky]=hinge(hip,y,ankle,ground,90,-sign)
  ctx.save();ctx.translate(hip,y);ctx.scale(-sign,1)
  const dx=(kx-hip)*-sign,dy=ky-y
  link(0,0,dx,dy,58,'#291d29')
  limb(v.thigh,0,-12,dx,dy,181,627,144,693)
  limb(v.shin,dx,dy,(ankle-hip)*-sign,ground-y,145,702,112,795)
  ctx.restore()
 }
 const cape=(front)=>{
  const sway=.1*Math.sin(time*4.2-.9)+.23*r.yaw*r.cloth+.12*w*beat
  part(v.cape,x+(front?0:-26),y-109,197,81,sway,front?1.07:1.28,1)
 }
 ctx.save();ctx.globalAlpha*=1-ease((r.up-.52)*2.5);cape(false);ctx.restore()
 leg(1);leg(-1)
 ctx.save();ctx.translate(x,y)
 ctx.rotate(.046*w*beat+.08*a-.13*s-.1*r.hit+.13*r.rush*r.yaw+.84*r.drop)
 ctx.translate(-226,-191)
 link(227,107,225,182,98,'#231929')
 part(v.tabard,239,192,239,192,.11*Math.sin(time*5)+r.cloth*.23*r.yaw)
 part(v.body,226,191,226,191,0,1.08,1.04)
 const hx=231+14*r.yaw+5*w*beat,hy=101+4*breath+6*s-7*a
 const behind=r.up>.55
 const angle=.07*r.yaw-.09*a+.14*r.hit
 part(v.helm,hx,hy,235,99,angle)
 if(r.up>.2){ctx.save();ctx.globalAlpha*=ease((r.up-.2)*1.8);part(v.rear,hx,hy,201,78,angle);ctx.restore()}
 if(!behind){
  for(const sign of [-1,1])glint(hx+sign*10,hy-16,6+6*r.rage,'#ffb451',-.25*sign)
 }
 const aimX=r.yaw,aimY=Math.sin(b.a)
 const idleX=two?218:129,idleY=two?205:237
 const handX=idleX+beat*w*24-(two?60:42)*a+(226+aimX*114-idleX)*s
 const handY=idleY+6*breath-14*w-(h?176:96)*a+(146+aimY*85-idleY)*s
 function arm(sign,X,Y){
  const sx=226+sign*77,sy=117+4*breath-11*a
  const [ex,ey]=hinge(sx,sy,X,Y,69,-sign)
  link(sx,sy,ex,ey,48,'#181720');link(sx,sy,ex,ey,32,'#51454b')
  limb(v.cuff,ex,ey,X,Y,141,174,127,223)
  part(v.shoulder,sx,sy,151,108,.14*sign*w*beat+sign*.25*a,-sign,1)
  part(v.hand,X,Y,127,235,0,-sign,1)
 }
 const shieldX=332-87*guard-16*w*beat-35*s,shieldY=233+beat*w*10-39*guard
 arm(-1,handX,handY)
 if(two)arm(1,handX+23,handY+6)
 else arm(1,shieldX-7,shieldY)
 const swordAngle=r.blade+.10*w*beat+.045*breath
 ctx.save();ctx.translate(handX,handY);ctx.rotate(swordAngle)
 if(two){
  link(0,-14,-8,39,14,'#5e3a23');part(v.fire,0,0,228,608)
  orb(-46,145,62,'#ff440480');glint(-47,151,20,'#ffc056',1.85)
 }else{link(0,0,-13,23,12,'#65432e');part(v.blade,0,0,128,235)}
 ctx.restore()
 if(!two||b.kind==='break'){
  const fall=two?ease((r.rage-.12)*1.5):0
  ctx.save();ctx.globalAlpha*=1-fall
  part(v.shield,shieldX+fall*127,shieldY+fall*119,334,233,.04*beat*w-.11*guard+fall*1.6,1+.11*guard,1)
  ctx.restore()
 }
 if(behind){
  ctx.save();ctx.translate(226,191);ctx.rotate(-.08*r.yaw);ctx.translate(-x,-y)
  ctx.globalAlpha*=ease((r.up-.55)/.35);cape(true);ctx.restore()
 }
 ctx.restore();ctx.restore()
}
