const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
for (let width of [1440,390,1024,768]) {
let p=await b.newPage({viewport:{width,height:width===390?844:950},reducedMotion:'reduce'})
p.on('pageerror',console.error)
await p.goto('http://127.0.0.1:9127/',{waitUntil:'networkidle'})
await p.screenshot({path:'review/home-'+width+'.jpg',quality:94})
console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('h1').offsetHeight]))
await p.close()
}
await b.close()
})()
