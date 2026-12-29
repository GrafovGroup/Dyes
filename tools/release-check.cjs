// Every URL is fulfilled from the unpacked ZIP or an in-memory fixture. No pass-through.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=fs.mkdtempSync(path.resolve('.work','audit-'))
execFileSync('unzip',['-q','release/DYES.CA.zip','-d',root])
const origin='https://dyes.ca', endpoint='https://formspree.io/f/mljnazbo'
const read=file=>fs.readFileSync(path.join(root,file))
const locs=[...read('sitemap.xml').toString().matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const mime={mjs:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',ttf:'font/ttf'}
assert.equal(locs.length,18);assert.equal(new Set(locs).size,18)
assert.match(read('robots.txt').toString(),/Allow: \/\s+Sitemap: https:\/\/dyes.ca\/sitemap.xml/)
const problems=[],titles=new Set(),descriptions=new Set(),anchors=new Map(),links=[]
async function test(browser,engine,index){
 const url=locs[index],fr=index%2===1,service=index>=16?0:Math.max(0,Math.floor(index/2)-1)
 const ctx=await browser.newContext({locale:fr?'fr-CA':'en-CA',viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',proxy:{server:'http://127.0.0.1:1'}})
 let status=200,posts=[]
 await ctx.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url())
  if(req.url()===endpoint&&req.method()==='POST'){
   const data=Object.fromEntries(new URLSearchParams(req.postData()))
   posts.push(data)
   if(req.headers().accept!=='application/json')problems.push('Missing JSON accept')
   if(!status)return r.abort()
   await new Promise(resolve=>setTimeout(resolve,90))
   return r.fulfill({status,headers:{'Access-Control-Allow-Origin':origin},json:status===200?{ok:true,next:'/thanks'}:{errors:[{field:status===422?'email':undefined}]}})
  }
  if(u.origin!==origin||req.method()!=='GET'){problems.push([engine,'unexpected request',u.pathname]);return r.abort()}
  const file=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname
  try{return r.fulfill({body:read(file),contentType:mime[file.split('.').pop()]})}
  catch{problems.push(['missing',file]);return r.abort()}
 })
 const p=await ctx.newPage()
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>problems.push([engine,url,e.message]))
 try{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  const seo=await p.evaluate(()=>{
   const $=s=>document.querySelector(s)
   const all=s=>[...document.querySelectorAll(s)]
   return {title:document.title,description:$('meta[name=description]').content,lang:document.documentElement.lang,
    canonical:$('link[rel=canonical]').href,heading:all('h1').map(e=>e.textContent),alternate:Object.fromEntries(all('link[hreflang]').map(e=>[e.hreflang,e.href])),
    graph:JSON.parse($('script[type="application/ld+json"]').textContent)['@graph'],og:$('meta[property="og:url"]').content,image:$('meta[property="og:image"]').content,
    nav:all('a').map(a=>a.href),ids:all('[id]').map(a=>a.id),brokenAlt:all('img:not([alt])').length,
    action:$('#review').action,noindex:!!$('meta[name=robots]'),body:$('main').textContent.length}
  })
  assert.equal(seo.action,endpoint)
  assert.equal(seo.heading.length,1);assert.equal(seo.lang,fr?'fr-CA':'en-CA')
  assert.equal(seo.og,url);assert.equal(seo.canonical,url);assert(!seo.noindex)
  assert.equal(seo.brokenAlt,0);assert(seo.body>850)
  assert.equal(seo.graph[1].url,url)
  assert.deepEqual(seo.alternate,{'en-CA':locs[index-index%2],'fr-CA':locs[index-index%2+1],'x-default':locs[index-index%2]})
  for(const asset of [seo.image,seo.graph[0].logo])assert(read(new URL(asset).pathname).length>0)
  if(index>=2)assert.equal(seo.graph[2].itemListElement.at(-1).item,url)
  titles.add(seo.title);descriptions.add(seo.description)
  assert.equal(seo.ids.length,new Set(seo.ids).size)
  anchors.set(url,seo.ids);links.push(...seo.nav)
  const fit=async()=>{
   const overflow=await p.evaluate(()=>{
    const dialog=document.querySelector('dialog')
    const width=document.documentElement.scrollWidth-innerWidth
    return [width,dialog.open?dialog.scrollWidth-dialog.clientWidth:0]
   })
   assert.deepEqual(overflow,[0,0])
  }
  for(const width of [320,360,412,430,768,390]){
   await p.setViewportSize({width,height:844})
   await fit()
  }
  await p.locator('.menu').tap()
  await p.locator('.nav-services').tap()
  assert(await p.locator('#list').isVisible())
  await fit()
  await p.locator('.menu').tap()
  if(index<2||index>=16){
   await p.locator('header .btn').tap()
  }else if(service===0){
   await p.locator('.intro a').count()
   await p.fill('#qty','127')
   await p.locator('[data-item="1"]').tap()
   await p.locator('[data-finish="2"]').tap()
   await p.fill('#hex','#663392')
   await p.locator('#request').tap()
  }else{
   await p.fill('#planner [name=quantity]','127')
   await p.selectOption('#planner [name=product]','1')
   await p.locator('#planner .btn').tap()
  }
  assert.equal(await p.inputValue('#brief [name=service]'),String(service))
  await fit()
  await p.fill('[name=customer]','Local Tester')
  await p.fill('[name=email]','wrong')
  await p.locator('#brief .btn').tap()
  assert(await p.isVisible('#brief'))
  await p.fill('[name=email]','buyer@example.com')
  await p.fill('[name=company]','Studio A & B')
  await p.fill('[name=city]','Montréal')
  await p.fill('[name=notes]','Test 50% + a & b / Échantillon')
  if(service===0){await p.check('[name=sample]');await p.fill('[name=sizes]','M 127')}
  await p.locator('#brief .btn').tap()
  const values=await p.locator('#review dd').allTextContents()
  assert(values.includes('Montréal'))
  assert.equal(posts.length,0)
  assert.match(await p.innerText('.notice'),/Formspree/)
  for(const width of [320,390]){await p.setViewportSize({width,height:844});await fit()}
  if(index===0||index===1||index===10||index===11){
   for(status of [422,429,0,500]){
    await p.locator('#send').tap()
    await p.waitForSelector('#error:not(:empty)')
    assert(await p.isEnabled('#send'));assert.deepEqual(await p.locator('#review dd').allTextContents(),values)
   }
  }
  status=200
  const previous=posts.length
  await p.evaluate(()=>{const b=document.querySelector('#send');b.click();b.click()})
  await p.waitForSelector('#done:not([hidden])')
  assert.equal(posts.length,previous+1)
  const data=posts.at(-1)
  assert.equal(data.email,'buyer@example.com');assert.equal(data.name,'Local Tester')
  assert.equal(data.company,'Studio A & B');assert.equal(data.source,url)
  assert.equal(data.language,seo.lang)
  assert(data.subject.includes(values[0])&&data.subject.includes(seo.lang))
  assert(data.request_id&&posts.every(o=>o.request_id===data.request_id))
  for(const v of values)assert(data.message.includes(v),v)
  if(service===0&&index>=2&&index<16)assert(data.message.includes('#663392'))
  if(index>=2)assert(data.message.includes('127'))
  assert(!p.url().includes('Tester'))
  assert(!JSON.stringify(data).includes('base64'))
  console.log('PASS',engine,url)
 }catch(e){problems.push([engine,url,e.message.slice(0,600)])}
 finally{await ctx.close()}
}
;(async()=>{
 for(const [kind,opts] of [[chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],[webkit,{}]]){
  const browser=await kind.launch(opts)
  try{
   for(let n=0;n<locs.length;n+=3)await Promise.all(locs.slice(n,n+3).map((_,j)=>test(browser,kind.name(),n+j)))
  }finally{await browser.close()}
 }
 for(const l of new Set(links)){
  const u=new URL(l),base=u.origin+u.pathname
  if(!locs.includes(base)||u.hash&&!['#quote'].includes(u.hash)&&!anchors.get(base)?.includes(u.hash.substring(1)))problems.push(['link',l])
 }
 console.log('Unique titles and descriptions',titles.size,descriptions.size)
 console.log('Problems',JSON.stringify(problems,null,1))
 if(problems.length||titles.size!==locs.length||descriptions.size!==locs.length)process.exitCode=1
})()
