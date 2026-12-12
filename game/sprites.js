// Original layered pixel art. Coordinates use a 144-unit grid, facing left in profile.
function paintPose(type,dir,frame){
 const boss=type>1,shielded=type===2,side=dir%2,back=dir===2
 const a=document.createElement('canvas'),size=boss?144:type?72:44
 a.width=a.height=size
 const c=a.getContext('2d'),ink='#090817'
 c.translate(size/2,size/2);c.scale((dir===3?-1:1)*size/152,size/152)
 const run=frame<8,phase=frame*Math.PI/4,stride=run?Math.sin(phase):0
 const lift=run?Math.abs(stride)*4:Math.cos((frame-8)*Math.PI/2)*1.6
 const flow=Math.round(Math.sin(phase)*4)
 const [deep,low,mid,high,edge,glint]=boss?
 ['#191523','#302938','#514756','#786771','#b89c90','#ffe3bb']:
 ['#201938','#48385e','#75678c','#a49bbd','#d5d4ec','#fcfcff']
 const brass=boss?'#b47446':'#d39b66',gold='#ffd697'
 const [hem,dark,cloth,fold]=boss?['#250f21','#56172a','#902338','#d64741']:['#210e40','#431779','#7331c3','#ae61ff']
 const cyan='#48eeff',snow='#ebffff',blue='#0877ff'
 function path(s,color,line=ink,w=2.6){
  const q=new Path2D(s)
  if(color){c.fillStyle=color;c.fill(q)}
  if(line){c.lineWidth=w;c.lineJoin='round';c.strokeStyle=line;c.stroke(q)}
 }
 function fill(s,col){path(s,col,null)}
 function line(s,col,w=2){path(s,null,col,w)}
 function group(x,y,f,flip=1,angle=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip,1);c.rotate(angle);f();c.restore()
 }
 function dot(x,y,r,col){c.fillStyle=col;c.fillRect(x,y,r,r)}
 function pin(x,y,r=2){dot(x-r,y-r,2*r+1,deep);dot(x-r+1,y-r+1,r+1,brass);dot(x-r+1,y-r+1,r,gold)}
 function steel(s){
  const shape=new Path2D(s),g=c.createLinearGradient(-14,-11,11,14)
  ;[edge,mid,high,mid,low,deep].forEach((v,i)=>g.addColorStop([0,.24,.31,.54,.79,1][i],v))
  path(s,g)
  if(!boss)return
  // Chipped facets follow each part rather than sliding across the animation.
  c.save();c.clip(shape)
  for(let i=0;i<42;i++){
   let x=(i*17%43)-21,y=(i*i*5+i*3)%37-18
   c.fillStyle=i%3?'#10091c55':'#f1b38755';c.fillRect(x,y,i%4+1,i%3+1)
  }
  c.restore()
 }
 function plasma(){
  path('M-42 12 Q-42 -9 -29 -23 L-27 -10 Q-8 -32 -16 -48 L-4 -41 L'+flow+' -67 Q32 -43 21 -20 L34 -29 Q56 11 39 36 Q27 60 0 59 Q-42 58 -42 12Z','#074dec','#142c98',4)
  fill('M-35 22 L-24 -6 L-19 4 Q10 -24 3 -44 Q23 -32 13 -4 L31 -14 Q47 28 17 47 Q-23 60 -35 22',cyan)
  fill('M-25 12 L-12 0 L0 2 L9 -17 L15 0 L28 6 L33 25 L18 45 L-12 46 L-31 31Z',snow)
  path('M-25 18 Q-16 -5 7 3 Q29 4 25 27 Q20 44 -1 42 Q-28 40 -25 18Z','#090e4d','#1b96ff',5)
  for(let x of [-15,6]){dot(x,13,11,cyan);dot(x,19,11,cyan);dot(x,12,8,snow);dot(x,18,8,snow)}
  dot(-45,-28+flow,7,cyan);dot(25,-48-flow,6,snow);dot(47,6-flow,5,blue)
 }
 if(!type){plasma();return a}
 function cloak(){
  const fly=side?11:0
  group(fly,0,()=>{
   path(`M-28 -27 Q0 -42 26 -24 L${40+flow} 7 L${52+flow} 38 L37 28 L40 45 L23 36 L24 50 L10 42 L3 54 L-7 44 L-16 51 L-22 36 L-33 44 L-31 28 L-46 39 L-36 11Z`,hem)
   fill(`M-27 -24 L19 -26 L${42+flow} 27 L24 16 L28 36 L13 29 L16 42 L1 36 L-12 45 L-21 25 L-32 34Z`,dark)
   fill('M-24 -21 L-4 -13 L21 -23 L36 18 L20 5 L20 28 L9 14 L3 43 L-5 36 L-5 4 L-17 26 L-15 -1 L-29 24Z',cloth)
   fill('M-20 -17 L1 -7 L21 -16 L4 1 L-5 -2Z',dark)
   line('M-22 -23 L-3 -14 L15 -20 M-15 -11 L-22 10 M3 6 L0 30 M22 -6 L33 13',fold,2.4)
  })
 }
 function leg(){
  path('M-9 -18 L10 -17 L8 17 L-10 18Z',deep)
  steel('M-11 -7 L-3 -13 L9 -9 L10 1 L3 8 L-10 6Z')
  line('M-10 -5 L-4 -10 L4 -9',edge)
  fill('M-9 1 L-2 -4 L6 -2 L-2 4Z',mid)
  line('M-9 9 L6 11 M-9 13 L6 15',high)
  steel('M-10 13 L6 14 L9 24 L-16 24 L-15 19Z')
  line('M-14 20 L-9 17 L0 18',edge,2.4);line('M-15 23 L7 23',low)
  pin(5,-3)
 }
 function arm(){
  path('M-8 -7 L8 -6 L10 22 L-7 24Z',deep)
  for(let y of [0,7,14])group(0,y,()=>{
   steel('M-9 -5 L9 -3 L8 5 L-7 3Z')
   line('M-8 -4 L1 -3',edge)
  })
  group(0,23,()=>{
   steel('M-9 -6 L8 -5 L9 4 L2 10 L-8 7Z')
   line('M-6 2 L5 3 M-3 3 L-4 8 M2 3 L1 8',deep,2);pin(-4,-3)
  })
 }
 function shoulder(){
  steel('M-19 4 L-14 -9 L-5 -15 L8 -14 L17 -5 L18 6 L7 14 L-9 12Z')
  fill('M-17 4 L-11 -6 L-4 -9 L8 -10 L-4 -5 L-10 5Z',high)
  fill('M-15 5 L-6 8 L9 6 L15 -2 L16 5 L7 12 L-8 10Z',low)
  line('M-16 0 L-12 -8 L-5 -13 L5 -12',edge,2.5)
  line('M-17 5 L-8 11 L7 12 L15 6',boss?brass:edge,2.5)
  line('M-11 -8 L-6 -11',glint,2.4)
  if(boss){pin(-10,4);pin(9,4);line('M5 -12 L1 -6 L5 -5 L0 0',deep)}
  else path('M-13 -6 L-18 -26 L-8 -18 L-6 -10Z',cyan,blue,3)
 }
 function torso(){
  path('M-20 -14 L20 -13 L19 18 L10 27 L-17 21Z',low)
  for(let y of [7,13,19])line('M-19 '+y+' l19 4 18 -4',deep,4)
  steel('M-25 -14 L-16 -22 L1 -15 L20 -22 L26 -7 L19 8 L0 17 L-19 9Z')
  fill('M0 -7 L19 -16 L17 4 L0 14Z',low)
  fill('M-19 -9 L-3 -3 L0 13 L-12 6Z',high)
  line('M-22 -12 L0 -3 L21 -14',boss?brass:edge,3)
  line('M-15 -8 L-4 -4 L0 5',glint,2.4)
  path('M-5 -2 L0 -6 L5 -2 L0 8Z',boss?gold:cyan,boss?brass:blue,2)
  path('M-21 18 L-8 21 L3 22 L21 17 L19 25 L-3 30 L-20 25Z','#3b2330')
  path('M-6 21 L5 21 L4 28 L-5 28Z',deep,brass,2)
  pin(0,24);pin(-14,22);pin(13,21)
  path('M-9 29 L10 27 L8 46 L2 40 L-2 49 L-8 42Z',cloth)
  fill('M-5 31 L4 32 L0 43Z',dark)
 }

 function helm(){
  steel('M-21 -10 L-13 -21 L4 -24 L16 -19 L22 -9 L21 10 L13 19 L0 23 L-14 18 L-22 8Z')
  fill('M-18 -9 L-10 -19 L4 -21 L13 -14 L-5 -14 L-13 -5Z',high)
  line('M-19 -9 L-12 -18 L0 -21 L10 -20',edge,3)
  line('M-14 -15 L-8 -18',glint,3)
  line('M11 -19 L17 -10 L18 9 L11 17',deep,3)
  if(back){
   line('M-18 9 L-10 15 L9 15 L18 8',low,4)
   line('M-17 10 L-9 16 L6 16',edge,2)
   line('M-12 -6 L-8 -11 L0 -13',edge,2)
   pin(12,10);pin(-12,10)
  }else{
   const eye=boss?'#ff6026':cyan
   if(side){
    path('M-24 -6 L4 -6 L0 14 L-11 20 L-23 13Z',low)
    fill('M-24 -4 H1 V4 H-24Z',ink)
    line('M-24 -1 H-5',eye,3.8);line('M-20 -2 H-13',snow,2)
    line('M-21 6 L-19 13 L-12 17',edge,3)
    line('M-14 6 V12 M-9 6 V12',deep)
    line('M5 -10 L10 -5 L8 11 L1 15',high,3);pin(6,1,3)
   }else{
    path('M-21 -7 L0 -2 L21 -7 L18 12 L1 24 L-17 14Z',mid)
    fill('M0 0 L19 -5 L15 12 L0 22Z',low)
    for(let s of [-1,1])group(0,0,()=>{
     path('M-20 -6 L-2 -1 L-3 7 L-17 4Z',ink)
     line('M-17 -2 L-6 2',eye,4.5);line('M-14 -2 L-8 0',snow,2)
     line('M-12 8 L-11 13 M-7 9 L-7 16',deep,2.4)
     line('M-20 -8 L-5 -4',boss?brass:edge,2)
    },s)
    fill('M-3 -6 L0 -13 L3 -5 L1 21 L-2 17Z',boss?brass:high)
    line('M-2 -5 L-1 16',boss?gold:edge,2)
   }
  }
  if(boss){
   for(let x of [-18,0,17])group(x,-16,()=>{
    path('M-3 5 L-4 -14 L1 -18 L3 -4 L6 1 L0 8Z',low,ink,2)
    line('M-2 -14 L-1 3 L2 0',brass,2.6);dot(-3,-15,3,gold)
   })
  }else{
   const f=flow*.8
   path(`M-5 -16 L-12 -24 L-24 -21 L-38 ${-25+f} L-30 ${-28+f} L-42 ${-36+f} L-23 -31 L-7 -35 L4 -30 L7 -19 L1 -11Z`,'#1341ce')
   fill(`M-3 -17 L-8 -28 L-24 -24 L-35 ${-28+f} L-7 -33 L2 -29 L4 -20Z`,blue)
   line(`M-30 ${-29+f} L-11 -31 L0 -29 L2 -23`,cyan,3)
   line('M-8 -31 L-3 -31',snow,2.5)
  }
 }
 function sword(){
  path('M-4 -16 H4 V6 H-4Z','#703c30')
  path('M-8 3 H8 L8 40 L0 53 L-9 42Z',mid)
  fill('M-7 5 L0 6 L-1 47 L-7 41Z',edge)
  fill('M1 7 L5 9 L4 39 L1 47Z',low)
  line('M-7 8 L-7 29 L-5 31 L-7 33 L-7 41 L-1 49',glint,2)
  line('M6 9 L6 39 L0 50',brass,2)
  path('M-14 -3 H13 L16 4 L3 2 L0 8 L-5 2 L-15 4Z',brass)
  pin(-1,0,3)
 }
 function shield(){
  path('M-20 -37 L-10 -42 L12 -42 L21 -37 L21 38 L15 42 L-16 42 L-21 37Z',deep)
  steel('M-18 -36 L-9 -39 H10 L18 -36 L17 36 L-15 39Z')
  fill('M2 -37 L14 -35 L14 34 L2 36Z',low)
  fill('M-14 -34 L-8 -36 L-11 31 L-15 34Z',high)
  for(let x of [-16,15]){
   line('M'+x+' -36 v72',brass,2.4)
   for(let y of [-32,-12,10,32])pin(x,y)
  }
  line('M-18 -35 L-7 -39 L12 -39 L18 -35 M-17 36 H17',brass,3)
  line('M-15 -36 L-7 -39 H3 M-16 -29 V-17',gold,2)
  line('M-4 -36 L-7 -27 L-3 -25 L-9 -17 M12 35 L8 28 L11 24',deep,2)
  line('M-6 -28 L-4 -26 M-11 18 L-6 12 M8 4 L11 1',edge,1.5)
  path('M-10 -5 L-3 -7 L0 -16 L4 -7 L11 -5 L4 -1 L0 17 L-4 -1Z',brass)
  fill('M-8 -5 L0 -9 V11 L-3 -2Z',gold);pin(0,-5,2)
 }
 const reach=boss?35:32,profile=side?1:0
 cloak()
 for(let s of [-1,1]){
  const step=stride*s
  group(s*(side?7:16)+profile*step*14,39-Math.max(0,step)*8,leg,side?1:-s,step*.14)
 }
 group(side?-3:stride*2,-lift,()=>{
  group(side?-4:0,1,torso,side?.81:1)
  for(let s of [-1,1]){
   const x=side?s*12:s*reach,y=boss?-13:-4
   group(x,y,arm,-s,.12+s*stride*.23)
   group(x,y-5,shoulder,-s)
  }
  if(back){
   cloak()
   if(!boss){
    line('M-25 -5 L-12 5 L0 9 L12 5 L25 -5',hem,4)
    line('M-25 -6 L-12 3 L0 7 L12 3 L25 -6',fold,2)
    path('M-7 12 L0 8 L7 12 L0 27Z',dark,fold,2)
    fill('M-3 13 L0 10 L3 13 L0 21Z',cyan)
   }
  }
  if(boss){
   group(back?33:side?-26:-34,12,sword,back?-1:1,side?.85:.56+stride*.07)
   if(shielded)group(back?-36:side?6:34,16,shield,side?.84:1,stride*.045)
   else {
    group(side?-4:0,-2,()=>{
     line('M-19 -9 L-11 -4 L-14 1 L-4 5 L-6 13','#ed4126',3)
     line('M-17 -8 L-12 -4 L-14 1',gold)
    })
   }
  }
  group(side?-11:0,boss?-34:-24,()=>{
   let k=boss?.85:1.08
   c.scale(k,k);helm()
  })
 })
 return a
}
// Eight strides, then four resting frames. Cache only the poses that are seen.
const poseCache=new Map()
function getPose(type,dir,frame){
 const key=type*48+dir*12+frame
 if(!poseCache.has(key))poseCache.set(key,paintPose(type,dir,frame))
 return poseCache.get(key)
}

