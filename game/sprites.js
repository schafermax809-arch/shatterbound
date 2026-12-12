// Painted cast. Each view has its own bounds and center of balance in the atlas.
const cast=new Image()
cast.src='assets/cast.png'
const views=[
 [[60,0,395,406,224],[525,0,795,406,608],[927,0,1212,406,1034]],
 [[4,409,420,812,233],[427,409,827,812,622],[833,409,1247,812,1031]],
 [[0,815,410,1254,220],[414,815,819,1254,609],[826,815,1254,1254,1035]]
]
const motion=new Image()
motion.src='assets/motion.webp'
const poseCache=new Map()
function getPose(type,dir,frame){
 const key=type*100+dir*20+frame
 if(poseCache.has(key))return poseCache.get(key)
 const canvas=document.createElement('canvas'),s=type>1?320:192
 canvas.width=canvas.height=s
 const c=canvas.getContext('2d')
 c.imageSmoothingQuality='high'
 c.translate(s/2,s/2)
 if(!type)paintCore(c,frame)
 else{
  const side=dir%2,col=side?1:dir,row=type-1
  if(dir===3)c.scale(-1,1)
  if(frame<5){
   c.drawImage(motion,frame*256,(row*3+col)*256,256,256,-s/2,-s/2,s,s)
  }else{
   // Breathing is anchored at the waist. The helmet settles after the chest.
   const [l,t,r,b,axis]=views[row][col],w=r-l,h=b-t
   const k=s/(type===1?476:540),phase=(frame-5)*Math.PI/6
   const neck=Math.round(t+h*(row?.26:.44)),waist=Math.round(t+h*.65)
   const rise=4+4*Math.sin(phase),turn=Math.cos(phase)*.034
   c.scale(k,k);c.translate(-axis,-(t+b)/2)
   c.drawImage(cast,l,waist-2,w,b-waist+2,l,waist-2,w,b-waist+2)
   c.drawImage(cast,l,neck-2,w,waist-neck+2,l,neck-2-rise,w,waist-neck+2+rise)
   c.translate(axis,neck-rise);c.rotate(turn);c.translate(-axis,-neck)
   c.drawImage(cast,l,t,w,neck-t+4,l,t,w,neck-t+4)
  }
 }
 poseCache.set(key,canvas)
 return canvas
}

// AZUR is drawn from curved flame contours with an independently flickering tip.
function paintCore(c,frame){
 const f=Math.sin(frame*Math.PI/4)
 function shape(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
 const g=c.createLinearGradient(0,-82,0,82)
 g.addColorStop(0,'#2fbfff');g.addColorStop(.58,'#074afa');g.addColorStop(1,'#52ffff')
 shape(`M-12 -90 Q${42*f} -60 34 -29 Q51 -9 48 -36 C105 41 43 90 -7 84 Q-97 70 -53 -28 Q-48 -8 -40 -5 Q-16 -23 -25 -50 Q-17 -41 -13 -35 Q${24*f} -56 -12 -90`,g)
 shape('M-54 25 Q-56 4 -29 -12 L-29 1 Q8 -18 6 -51 Q37 -24 27 -3 L45 -14 Q74 33 33 62 Q-30 98 -54 25','#69ffff')
 shape('M-43 21 Q-24 -12 7 -5 Q43 -4 45 32 Q40 64 1 66 Q-48 61 -43 21','#10104b')
 c.fillStyle='white';c.shadowBlur=14;c.shadowColor='cyan'
 for(let x of [-18,19]){c.beginPath();c.ellipse(x,28,8,15,0,0,Math.PI*2);c.fill()}
 for(let x of [-62,56])shape(`M${x} ${-46+f*x*.25} l5 10 -5 9 -5 -9Z`,'#bfffff')
}

