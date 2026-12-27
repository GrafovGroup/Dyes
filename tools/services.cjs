const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const host='http://127.0.0.1:9127'
const errors=[],titles=new Set(),descriptions=new Set()
const urls=Array.from(fs.readFileSync('public/sitemap.xml','utf8').matchAll(/<loc>https:\/\/dyes.ca([^<]+)<\/loc>/g),m=>m[1])
assert.equal(urls.length,16)
async function check(b,path,n){
 const i=Math.floor(n/2)-1,fr=n%2===1
 const p=await b.newPage({viewport:{width:1440,height:980},reducedMotion:'reduce',locale:fr?'fr-CA':'en-CA'})
 p.setDefaultTimeout(4200)
 p.on('pageerror',e=>errors.push([path,e.message]))
 p.on('response',r=>{if(r.status()>=400)errors.push([path,r.url(),r.status()])})
 p.on('request',r=>{if(!r.url().startsWith(host)||r.method()==='POST'&&(r.url()!==host+'/api/preview'||Object.keys(r.postDataJSON()).join()!=='id'))errors.push([path,r.url()])})
 const res=await p.goto(host+path)
 assert.equal(res.status(),200)
 assert.match(res.headers()['x-robots-tag'],/noindex/)
 const seo=await p.evaluate(()=>({
 title:document.title,description:document.querySelector('meta[name=description]').content,
 canon:document.querySelector('link[rel=canonical]').href,headings:document.querySelectorAll('h1').length,
 alt:document.querySelector('a.language').pathname,links:[...document.links].map(a=>a.pathname),
 graph:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph']}))
 assert.equal(seo.headings,1)
 assert.equal(seo.canon,'https://dyes.ca'+path)
 assert.equal(seo.alt,urls[fr?n-1:n+1])
 for(let l of seo.links)assert(urls.includes(l),l)
 assert.equal(seo.graph[1]['@type'],i<0?'WebSite':'Service')
 titles.add(seo.title);descriptions.add(seo.description)
 await p.evaluate(()=>document.fonts.ready)
 for(let width of [1440,3440,2560,1920,1366,1024,960,768,640,320,390]){
  await p.setViewportSize({width,height:width<500?844:980})
  const dims=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('.bar').offsetWidth])
  if(dims[0]!==dims[1]||dims[2]<.87*width)errors.push([path,dims])
  if([390,1440].includes(width)){
   await p.screenshot({path:'review/'+(i<0?'main':'service-'+i)+(fr?'-fr':'-en')+'-'+width+'.jpg',quality:90})
   const click=s=>p.click(s)
   await click('.bar .btn')
   assert.equal(await p.inputValue('[name=service]'),String(Math.max(i,0)))
   await click('#brief .btn')
   if(width===1440)assert(await p.isVisible('#brief'))
   await p.keyboard.press('Escape')
   await p.waitForURL(host+path)
   if(i>0){
    await p.fill('#planner [name=quantity]','47')
    await p.selectOption('#planner [name=product]','1')
    if(i===6){
     await p.selectOption('#planner [name=compareShade]','2')
     await click('[data-pick="1"]')
    }
    await click('#planner .btn')
   }else{
    await p.fill('#qty','47')
    await click('[data-item="1"]')
    await click('#request')
   }
   assert.equal(await p.inputValue('#brief [name=quantity]'),'47')
   assert.equal(await p.inputValue('#brief [name=product]'),String(i===6?2:1))
   await p.fill('[name=customer]','Sample customer')
   await p.fill('[name=email]','test@example.com')
   await click('#brief .btn')
   await click('dialog .language')
   await p.waitForURL(host+seo.alt+'#quote')
   assert((await p.textContent('dl')).includes('Sample customer'))
   await click('#edit')
   await p.fill('#brief [name=quantity]','51')
   await click('#brief .btn')
   if(width===390){
    await p.route('**/api/preview',r=>r.abort(),{times:1})
    await click('#send');await p.waitForSelector('#error:not(:empty)')
   }
   await click('#send')
   await p.waitForSelector('#done:not([hidden])')
   await click('dialog header .close')
   await p.waitForURL(host+seo.alt)
   assert.equal(await p.inputValue(i>0?'#planner [name=quantity]':'#qty'),'51')
   await click('.bar .language')
   await p.waitForURL(host+path)
   await p.evaluate(()=>sessionStorage.clear());await p.goto('about:blank');await p.goto(host+path)
   await p.waitForLoadState('load')
  }
 }
 console.log('OK',path)
 await p.close()
}
;(async()=>{
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
 for(let n=0;n<urls.length;n+=4)await Promise.all(urls.slice(n,n+4).map((path,j)=>check(b,path,j+n).catch(e=>errors.push([path,e.message]))))
 console.log(titles.size,descriptions.size,errors)
 assert.equal(titles.size,16);assert.equal(descriptions.size,16);assert.deepEqual(errors,[])
}finally{await b.close()}
})()
