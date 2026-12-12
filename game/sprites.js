// Original pixel silhouettes. Bake the directional poses once at native resolution.
function sprite(type,dir,frame){
 const boss=type>1, size=boss?72:32, a=document.createElement('canvas')
 a.width=a.height=size
 const c=a.getContext('2d'), ink='#090919',side=dir===1||dir===3,back=dir===2
 c.translate(size/2,size/2)
 if(dir===3)c.scale(-1,1)
 function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 // Integer scanlines keep diagonals sharp.
 function poly(color,...p){
  let ys=p.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   let xs=[]
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    let u=p[i+1],v=p[j+1]
    if((u>y)!=(v>y))xs.push(Math.round(p[i]+(y-u)*(p[j]-p[i])/(v-u)))
   }
   xs.sort((a,b)=>a-b)
   for(let i=0;i<xs.length;i+=2)box(color,xs[i],y,xs[i+1]-xs[i],1)
  }
 }
 function plate(x,y,w,h,base,shade,light){
  let k=Math.min(3,Math.floor(w/4),Math.floor(h/4))
  box(ink,x+k,y,w-2*k,h);box(ink,x,y+k,w,h-2*k)
  box(shade,x+1,y+k,w-2,h-2*k);box(shade,x+k,y+1,w-2*k,h-2)
  box(base,x+2,y+k,w-k-2,h-k-2);box(light,x+k,y+1,w-k*2,1);box(light,x+1,y+k,1,2)
 }
 let step=[0,1,0,-1][frame],bob=step?1:0
 const blue='#1e79ff',ice='#69faff',white='#f3ffff',purple='#6531a5'
 if(type===0){
  poly('#104bff',-10,3,-7,-5,-4,-1,step*2,-15,4,-8,5,-3,8,-6,11,4,8,11,0,14,-8,11)
  poly(ice,-9,4,-4,-4,-3,0,1,-9,3,-1,6,-3,9,5,5,11,-4,11)
  plate(-7,0,14,10,'#10194e','#2056df',white)
  for(let x of [-4,2])box(white,x,3,3,4)
  return a
 }
 if(!boss){
  let steel=(x,y,w,h)=>plate(x,y,w,h,'#817da3','#403655','#d9d7ff')
  for(let s of [-1,1])steel(s*(side?3+2*step:5)-4,8+step*s,8,7)
  c.translate(0,-bob)
  poly('#371b60',-7,-3,8,-3,side?15:9,10,3,8,-4,12,-8,9)
  steel(-7,-3,14,12);box(purple,-5,7,10,3);box('#aba5c4',-4,2,7,1);box(ice,-1,3,2,2)
  for(let x of side?[2]:[-11,5]){
   steel(x,2,6,7);steel(x-1,-3,8,7);box(ice,x+1,-2,3,1)
  }
  if(back){
   poly(purple,-7,-3,7,-3,8,10,2,8,-1,11,-7,8)
   poly('#49237b',-5,0,-2,3,-4,9,-6,8,0,9,3,3,5,9)
   box('#a774df',-6,0,10,1)
  }
  steel(-9,-12,18,14);box('#bcb7de',-5,-10,5,2);box('#625878',5,-9,2,8);box('#ccc9ed',-6,-8,2,2)
  if(!back){
   box(ink,-8,-6,side?9:16,4)
   box(ice,-8,-5,side?8:6,2);if(!side)box(ice,2,-5,5,2)
   box(white,-6,-5,3,1)
  }
  poly(blue,2,-10,-1,-15,-9,-14,-13,-16,-11,-11,-3,-12)
  box(ice,-9,-14,8,1)
  return a
 }
 let metal=(x,y,w,h)=>plate(x,y,w,h,'#484259','#251f32','#bdb0b4')
 const gold='#d48a53',red='#9e293a',wine='#54162e'
 let cape=()=> {
  poly(wine,-15,-17,14,-16,23+step*2,8,32,21,19,15,21,23,5,18,-1,26,-11,19,-22,24,-18,8)
  poly(red,-13,-14,12,-13,22,12,10,4,14,17,0,10,-10,18,-6,2,-18,16)
  poly('#cf4042',-14,-14,13,-14,1,-7)
 }
 cape()
 for(let s of [-1,1]){
  let x=s*(side?6+step*4:10),y=step*s*2
  metal(x-6,5+y,12,21);metal(x-7,10+y,14,10);metal(x-7,22+y,15,8)
  box(gold,x-4,12+y,5,1)
 }
 c.translate(0,-bob)
 metal(-15,-18,30,26)
 poly('#6c6069',-13,-15,1,-10,14,-16,10,-4,0,3,-10,-3)
 poly('#353040',1,-10,14,-16,10,-4,0,3)
 poly(gold,-13,-14,0,-9,13,-14,1,-6,0,-2,-2,-7)
 for(let i=0;i<3;i++){
  box('#241f2b',-12,i*2-3,7,1);box('#292031',6,i*2-3,7,1)
 }
 box('#e9b880',-10,-12,4,1);box('#84727b',-8,-7,3,2)
 box(ink,-13,4,26,4);box(gold,-3,4,6,4)
 poly(red,-5,8,5,8,4,22,0,18,-3,23)
 for(let x of [-19,18]){
  metal(x-5,-9,11,20);metal(x-6,3,12,10)
  metal(x-9,-19,18,14);box(gold,x-7,-8,14,1)
  poly('#5b5465',x-6,-16,x+4,-17,x+7,-13,x-4,-10)
  box('#221d2c',x+3,-11,3,2);box('#c89973',x+4,-9,2,1)
  box('#161324',x-4,0,9,2);box('#79707d',x-3,3,6,1)
  box('#847781',x-5,-16,7,3);box(gold,x+4,-13,2,2)
 }
 if(back)cape()
 let hx=side?-5:0
 metal(hx-9,-29,18,20)
 if(!back){
  box(ink,hx-8,-22,16,6)
  box('#ff5027',hx-8,-21,side?8:16,2)
  box('#ffe692',hx-6,-21,3,1);if(!side)box('#ffe692',hx+3,-21,3,1)
  box(gold,hx+(side?-9:-1),-26,2,16)
  box(ink,hx+3,-16,1,5);box(ink,hx+5,-16,1,4)
 }
 for(let x of [-8,0,7]){box(ink,hx+x-1,-34,4,9);box(gold,hx+x,-33,2,7)}
 // Blade and reinforced tower shield
 poly(ink,-24,8,-15,12,-29,32,-36,34,-35,26)
 poly('#a699a3',-23,9,-17,12,-30,31,-35,33,-33,26)
 poly('#fff1cd',-17,12,-29,31,-35,33,-30,28)
 poly(gold,-27,6,-13,13,-15,16,-28,9)
 if(type===2){
  let x=side?-9:back?-29:11
  metal(x,-11,21,41);box('#292638',x+11,-9,8,36)
  for(let u of [2,17]){
   box('#926048',x+u,-8,2,35)
   for(let y of [-7,6,24])box('#edbd85',x+u,y,2,2)
  }
  for(let i=0;i<13;i++){
   let u=(i*7)%13,v=(i*17)%30
   box(i%2?'#76606a':'#171722',x+4+u,v-7,1+i%3,2)
  }
  box('#776b70',x+5,-6,1,29)
  box(gold,x+3,-10,15,1);box(gold,x+3,27,15,1)
  poly('#ad7454',x+6,3,x+11,-1,x+15,3,x+10,17)
 }else{
  box(red,14,-7,10,3)
  poly('#ff6132',-11,-9,-5,-6,-7,-2,-3,1,-6,-1,-8,-5)
 }
 return a
}
const poses=Array.from({length:4},(_,t)=>Array.from({length:4},(_,d)=>Array.from({length:4},(_,f)=>sprite(t,d,f))))
