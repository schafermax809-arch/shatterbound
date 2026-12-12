// Painted cast. Each view has its own bounds and center of balance in the atlas.
const cast=new Image()
cast.src='assets/cast.png'
const views=[
 [[60,0,395,406,224],[525,0,795,406,608],[927,0,1212,406,1034]],
 [[4,409,420,812,233],[427,409,827,812,622],[833,409,1247,812,1031]],
 [[0,815,410,1254,220],[414,815,819,1254,609],[826,815,1254,1254,1035]]
]
// Cut articulated greaves at the knee. A shield hides the near leg in profile.
const boots=[
 [[157,307,76,89],[288,307,76,89]],
 [[585,299,102,100]],
 [[976,343,76,53],[1095,343,76,53]],
 [[158,701,105,104],[326,742,85,63]],
 [[574,750,62,47],[652,769,104,39]],
 [[935,733,80,68],[1125,698,88,103]],
 [[130,1120,105,124],[325,1120,119,124]],
 [[575,1192,65,41],[641,1170,103,75]],
 [[954,1135,106,108],[1114,1135,98,108]]
]
const poseCache=new Map()
function getPose(type,dir,frame){
 const key=type*48+dir*12+frame
 if(poseCache.has(key))return poseCache.get(key)
 const canvas=document.createElement('canvas'),s=type>1?320:192
 canvas.width=canvas.height=s
 const c=canvas.getContext('2d')
 c.imageSmoothingQuality='high'
 c.translate(s/2,s/2)
 if(!type)paintCore(c,frame)
 else{
  const side=dir%2,col=side?1:dir,row=type-1
  const [l,t,r,b,axis]=views[row][col],w=r-l,h=b-t
  const k=s/(type===1?476:540),walk=frame<8
  const cycle=frame*Math.PI/4,step=walk?Math.sin(cycle):0
  c.scale(dir===3?-k:k,k)
  c.translate(-axis+step*4,-(t+b)/2-(walk?Math.abs(step)*9:Math.cos(cycle*2)*3))
  function draw(){c.drawImage(cast,l,t,w,h,l,t,w,h)}
  if(!walk||Math.abs(step)<.01)draw()
  else{
   const mask=new Path2D()
   mask.rect(l,t,w,h)
   const legs=boots[row*3+col]
   for(let i=0;i<legs.length;i++){
    const [x,y,width,height]=legs[i]
    const leg=new Path2D()
    leg.moveTo(x-width*.34,y)
    leg.lineTo(x+width*.34,y)
    leg.lineTo(x+width*.5,y+height)
    leg.lineTo(x-width*.5,y+height);leg.closePath()
    mask.addPath(leg)
    function bend(amount,far){
     c.save();c.translate(x,y)
     c.rotate(amount*(side?(row?.2:.37):.075))
     c.translate(-x,-y-Math.max(0,amount)*(row?6:9))
     if(far)c.filter='brightness(.62)'
     c.clip(leg);draw();c.restore()
    }
    if(legs.length===1)bend(-step,true)
    bend(i?-step:step,false)
   }
   c.clip(mask,'evenodd');draw()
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

