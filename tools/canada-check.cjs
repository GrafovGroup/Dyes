// Local-only checks. Start node server.mjs first. Never submits a quote.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base='http://127.0.0.1:9127'
async function check(engine,fr){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 const root=fr?'/fr/':'/'
 await p.route('**/*',r=>{
  if(r.request().method()==='GET'&&new URL(r.request().url()).origin===base)return r.continue()
  errors.push('Unexpected network request')
  return r.abort()
 })
 try{
  await p.goto(base+root)
  for(let k=0;k<7;k++){
   await p.selectOption('#goal',String(k))
   assert.equal(await p.locator('#goal-link').getAttribute('href'),await p.locator('#list a').nth(k).evaluate(a=>a.href))
  }
  await p.selectOption('#goal','4')
  await p.click('#goal-link')
  await p.fill('#planner [name=quantity]','48')
  await p.fill('#planner [name=sessions]','2')
  assert.match(await p.innerText('#outcome strong'),/^4 tables/)
  assert.match(await p.innerText('#outcome p'),/^48 /)
  await p.fill('#planner [name=sessions]','49')
  assert.equal(await p.locator('#planner').evaluate(f=>f.checkValidity()),false)
  await p.fill('#planner [name=sessions]','2')
  await p.click('.brief-example a')
  await p.waitForSelector("#cities option",{state:"attached"})
  assert.equal(await p.inputValue('#project'),'4')
  assert.equal(await p.locator('[data-city]').count(),170)
  assert.equal(await p.locator('[data-region]').count(),13)
  await p.fill('#city-filter','montreal')
  assert.equal(await p.locator('[data-city]:visible').count(),1)
  await p.click('[data-city="Montréal, QC"]')
  assert.equal(await p.inputValue('#destination'),'Montréal, QC')
  await p.click('#canada-quote button')
  assert.equal(await p.inputValue('#brief [name=service]'),'4')
  assert.equal(await p.inputValue('#brief [name=sessions]'),'2')
  assert.equal(await p.inputValue('#brief [name=quantity]'),'48')
  assert.equal(await p.inputValue('[name=city]'),'Montréal, QC')
  await p.fill('[name=customer]','Test')
  await p.fill('[name=email]','test@example.com')
  await p.click('#brief .btn')
  await p.click('dialog .language')
  await p.waitForSelector('html[lang="'+(fr?'en':'fr')+'-CA"] #review:visible')
  assert((await p.innerText('#review')).includes('Montréal, QC'))
  assert((await p.innerText('#review')).includes('4 tables'))
  await p.click('#edit')
  await p.fill('[name=city]','Other community, NU')
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog',{state:'hidden'})
  assert.equal(await p.inputValue('#destination'),'Other community, NU')
  assert(!p.url().includes('community'))
  await p.goto(base+root+'canada/')
  for(let k=0;k<7;k++){
   await p.selectOption('#project',String(k))
   await p.click('#canada-quote button')
   assert.equal(await p.inputValue('#brief [name=service]'),String(k))
   await p.keyboard.press('Escape')
   await p.waitForFunction(()=>!location.hash)
  }
  for(const path of ['', 'canada/', fr?'trousses-tie-dye-groupes/':'group-tie-dye-kits/']){
   await p.goto(base+root+path)
   await p.evaluate(()=>document.fonts.ready)
   for(const width of [320,390,768,1024,1152,1366,1920,2560,3440]){
    await p.setViewportSize({width,height:920})
    const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.equal(over,0,path+' at '+width)
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS',engine.name(),root)
 }finally{await browser.close()}
}
;(async()=>{for(const engine of [chromium,webkit])for(const fr of [false,true])await check(engine,fr)})()
