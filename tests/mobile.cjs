const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
for(const [engine,width,height] of [[chromium,844,390],[chromium,390,844],[chromium,1194,834],[webkit,1024,768]]){
const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})})
try{
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true})
const errors=[]
page.on('pageerror',e=>errors.push(String(e)))
page.setDefaultTimeout(45000)
await page.goto(process.argv[2]||require('url').pathToFileURL(require('node:path').join(__dirname,'..','index.html')).href)
await page.tap('#start');await page.locator('#move').waitFor()
assert(await page.evaluate(()=>!bond.started&&p===azur&&$('bind').disabled))
await page.touchscreen.tap(232,333);await page.touchscreen.tap(232,333)
assert.equal(await page.evaluate(()=>visualViewport.scale),1)
const readPoints=()=>page.evaluate(()=>['move','aim','dash','bind'].map((id,i)=>{const r=$(id).getBoundingClientRect();return{x:r.x+r.width/2+(i?0:30),y:r.y+r.height/2,id:i}}))
let pts=await readPoints()
const cdp=engine===chromium?await page.context().newCDPSession(page):null
const send=(type,...ids)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:ids.map(i=>pts[i])})
if(cdp){
 await send('touchStart',0)
 await page.waitForFunction(()=>canSwitch(),null,{polling:20})
 await send('touchEnd')
}else{
 await page.keyboard.down('d');await page.waitForFunction(()=>canSwitch());await page.keyboard.up('d')
}
await page.tap('#bind')
await page.waitForFunction(()=>bond.started)
assert(await page.evaluate(()=>azur.vessel===shell&&shell.hp===5&&azur.hp===2))
await page.evaluate(()=>{p.x=W/2;p.y=H*.202})
await page.waitForFunction(()=>prepAction()==='Zur Halle')
await page.tap('#bind');await page.waitForFunction(()=>!training())
const gate=async index=>{
 await page.evaluate(i=>{let g=gates()[i];p.x=g.x;p.y=g.y},index)
 await page.waitForFunction(()=>destination())
 await page.tap('#bind');await page.waitForFunction(()=>!inHall()&&!busy())
}
await gate(0)
if(cdp){
 // The arena can reposition controls after leaving the workshop.
 pts=await readPoints()
 await send('touchStart',0,1,2);await page.waitForFunction(()=>bond.cd>0&&shots.length>0);await send('touchEnd')
}
await page.evaluate(()=>{shell.hp=1;hurt(shell);azur.hp=1;impact({x:p.x,y:p.y,dmg:999,a:0})})
await page.waitForFunction(()=>run.offers.length===3)
assert(await page.evaluate(()=>azur.hp===1&&p===shell&&shell.hp===5))
await page.tap('#bind');await page.waitForFunction(()=>mode==='reward')

await page.tap('#report button:first-of-type')
await gate(1)
await page.evaluate(()=>{impact({x:p.x,y:p.y,dmg:350,a:0})})
await page.waitForFunction(()=>b.kind!=='break')
await page.tap('#pause');await page.waitForFunction(()=>mode==='pause')
assert(await page.evaluate(()=>run.items.length===1&&!!document.querySelector('.relic')))
await page.tap('#again')
const fps=await page.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();function f(now){if(now-t>1400)r(Math.round(n*1000/(now-t)));else{n++;requestAnimationFrame(f)}}requestAnimationFrame(f)}))
await page.evaluate(()=>impact({x:p.x,y:p.y,dmg:999,a:0}))
await page.waitForFunction(()=>mode==='win')
await page.tap('#again');await page.waitForFunction(()=>p===azur&&!run.items.length&&inHall())
console.log(width,engine.name(),fps,errors.slice(0,3));assert(!errors.length)
}finally{await browser.close()}}})()

