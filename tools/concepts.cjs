const {chromium}=require('playwright'),sharp=require('sharp'),assert=require('node:assert/strict')
const host='http://127.0.0.1:9127'
const errors=[]
;(async()=>{
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
 await Promise.all([1,2,3,4,5].map(async i=>{
 const p=await b.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push([i,e.message]))
 for(let fr of [false,true]){
 await p.goto(host+(fr?'/fr/':'/')+'?look='+i)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.hero img,.bar img')].map(im=>im.decode()))})
 for(let width of [320,390,640,768,960,1000,1080,1366,1440,1920,2560,3440]){
  await p.setViewportSize({width,height:width<500?844:906})
  const dims=await p.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const info=['.intro h1','.intro em','.try','.bar>.logo','.actions','.intro .ctas'].map(k=>[k,rect(k).left,rect(k).right])
   const collides=(a,b)=>{let x=rect(a),y=rect(b);return y.width>0&&x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top}
   return {scroll:document.documentElement.scrollWidth,overflow:info.filter(([,x,y])=>x<-1||y>innerWidth+1),overlap:[collides('.bar>.logo','.actions'),collides('.bar>.logo','nav'),collides('.intro .ctas','.try'),collides('.intro h1','.try'),collides('.intro p','.try')]}
  })
  if(dims.scroll!==width||dims.overflow.length||dims.overlap.some(Boolean))errors.push([i,fr,width,dims])
  if([1440,390].includes(width)){
   await p.waitForTimeout(100)
   await p.screenshot({path:'review/layout-'+i+(fr?'-fr':'')+'-'+width+'.jpg',quality:94})
  }
 }
 }
 await p.click('header .btn')
 assert.equal(await p.getAttribute('dialog .logo img','src'),'/media/brand-'+i+'.svg')
 await p.keyboard.press('Escape')
 await p.waitForURL(host+'/fr/?look='+i)
 await p.click('.nav-services')
 await p.click('#list a:nth-child(3)')
 await p.waitForSelector('#planner')
 assert.equal(await p.getAttribute('header .logo img','src'),'/media/brand-'+i+'.svg')
 await p.close()
 }))
 console.log(JSON.stringify(errors))
}finally{await b.close()}
const images=[]
for(let i=1;i<=5;i++){
 for(let width of [1440,390]){
  const desktop=width===1440
  const input=await sharp('review/layout-'+i+'-'+width+'.jpg').resize(desktop?580:162).png().toBuffer()
  images.push({input,left:desktop?0:590,top:(i-1)*380})
 }
}
await sharp({create:{width:752,height:1890,channels:3,background:'#ddd'}}).composite(images).png().toFile('review/layouts.png')
})()
