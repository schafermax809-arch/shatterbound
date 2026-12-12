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
  bicep:front(112,114,73,82,'M115 169L135 130L173 118L181 141L158 190L130 182Z'),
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
 const v=knight??=knightParts(),two=b.phase===2,a=r.load,s=r.swing
 const breath=Math.sin(time*2.7),guard=r.brace,side=r.side??1
 const x=226+7*r.sway+side*(18*s-7*a)
 const y=191+2*breath-6*Math.abs(r.weight)+9*a+13*r.heavy*s+47*r.drop+13*r.roar
 ctx.save();ctx.translate(0,55);ctx.scale(.332,.332);ctx.translate(-226,-390)
 function leg(sign){
  const f=r.feet[sign<0?0:1],hip=x+sign*42
  const foot=226+sign*90+f.x/.332,floor=356+f.y/.332-24*f.lift
  // The greave rotates about the planted heel. The cuisse overlaps the knee.
  const roll=clamp((foot-hip-sign*48)*.003+sign*(.09*a+.11*s+.27*r.drop),-.26,.26)
  const kneeX=foot-sign*24+Math.sin(roll)*87,kneeY=floor-87
  const angle=Math.atan2(hip-kneeX,kneeY-y)+sign*.50
  link(hip,y,kneeX,kneeY,56,'#221922')
  part(v.thigh,kneeX,kneeY,144,690,clamp(angle,-.48,.48),-sign,1)
  part(v.shin,foot,floor,112,795,roll,-sign,1)
 }
 const cape=(front)=>{
  const sway=.024*Math.sin(time*3.4-.9)+.12*r.cloth+.04*r.sway
  part(v.cape,x+(front?0:-16),y-109,197,81,sway,front?1.05:1.16,1)
 }
 ctx.save();ctx.globalAlpha*=1-ease((r.up-.52)*2.5);cape(false);ctx.restore()
 leg(1);leg(-1)
 ctx.save();ctx.translate(x,y)
 ctx.rotate(.019*r.sway+side*(.105*s-.06*a)-.045*r.hit+.07*r.rush*r.yaw+.54*r.drop)
 ctx.translate(-226,-191)
 link(227,107,225,182,98,'#231929')
 part(v.tabard,239,192,239,192,.04*r.stride+.12*r.cloth)
 part(v.body,226,191,226,191,0,1.08,1.04)
 const hx=233+6*r.yaw,hy=101+2*breath+3*s-3*a
 const behind=r.up>.55
 const angle=.038*r.yaw-.045*a+.05*r.hit
 part(v.helm,hx,hy,235,99,angle)
 if(r.up>.2){ctx.save();ctx.globalAlpha*=ease((r.up-.2)*1.8);part(v.rear,hx,hy,201,78,angle);ctx.restore()}
 if(!behind)for(const sign of [-1,1])glint(hx+sign*10,hy-16,6+6*r.rage,'#ffb451',-.25*sign)
 // Grip positions are authored inside the reach of both arms.
 const lift=r.shoulder,extend=r.reach
 const high=r.heavy,thrust=r.attack==='charge'||r.attack==='thrust'
 const handX=(two?215:133)+r.stride*(two?5:12)-(two?22:30)*lift+
  (two?side*30:side<0?-42:87)*extend
 const handY=(two?202:231)+2*breath-(high?108:53)*lift-
  (thrust?77:high?7:37)*extend
 function arm(sign,X,Y){
  const sx=226+sign*76+side*12*s,sy=115+2*breath-6*a
  const ex=blend(sx+sign*22,X,.3)+sign*10*lift
  const ey=blend(sy+54,Y,.18)-31*lift-13*extend
  link(sx,sy,ex,ey,44,'#241e29')
  link(ex,ey,X,Y,35,'#221c25')
  part(v.bicep,sx,sy,154,126,Math.atan2(sx-ex,ey-sy)+sign*.30,-sign,1)
  const rotation=Math.atan2(ex-X,Y-ey)+sign*.26
  part(v.cuff,X,Y,127,223,rotation,-sign,1)
  part(v.shoulder,sx,sy,151,108,.035*sign*r.stride+sign*.11*a,-sign,1)
  part(v.hand,X,Y,127,235,0,-sign,1)
 }
 const shieldX=332-64*guard-6*r.stride-14*s,shieldY=233+2*breath-25*guard
 arm(-1,handX,handY)
 if(two)arm(1,handX+23,handY+6)
 else arm(1,shieldX-7,shieldY)
 if(!two||b.kind==='break'){
  const fall=two?ease((r.rage-.12)*1.5):0
  ctx.save();ctx.globalAlpha*=1-fall
  part(v.shield,shieldX+fall*127,shieldY+fall*119,334,233,.022*r.stride-.06*guard+fall*1.6)
  ctx.restore()
 }
 const swordAngle=r.blade+.044*r.stride+.013*breath
 ctx.save();ctx.translate(handX,handY);ctx.rotate(swordAngle)
 if(two){
  link(0,-14,-8,39,14,'#5e3a23');part(v.fire,0,0,228,608)
  orb(-46,145,62,'#ff440480');glint(-47,151,20,'#ffc056',1.85)
 }else{link(0,0,-13,23,12,'#65432e');part(v.blade,0,0,128,235)}
 ctx.restore()
 if(behind){
  ctx.save();ctx.translate(226,191);ctx.rotate(-.08*r.yaw);ctx.translate(-x,-y)
  ctx.globalAlpha*=ease((r.up-.55)/.35);cape(true);ctx.restore()
 }
 ctx.restore();ctx.restore()
}