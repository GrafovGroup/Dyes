const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs'),{spawn}=require('node:child_process')
;(async()=>{
 const {url}=await import('../content.mjs')
 const {catalogue}=await import('../public/data.mjs')
 const host='http://127.0.0.1:49128'
 const server=spawn(process.execPath,['server.mjs','--intake'],{env:{...process.env,PORT:'49128'}})
 await new Promise(resolve=>server.stdout.once('data',resolve))
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
  for(const fr of [false,true]){
   const p=await b.newPage({reducedMotion:'reduce'})
   p.setDefaultTimeout(5000)
   for(let i=0;i<7;i++){
    await p.goto(host+url(i,fr))
    if(i)await p.fill('#planner [name=quantity]','48')
    if(i===4)await p.fill('#planner [name=each]','2')
    if(i===5)await p.selectOption('#planner [name=plants]','3')
    if(i===6)await p.click('[data-pick="1"]')
    await p.click(i?'#planner .btn':'#request')
    await p.fill('[name=customer]','Synthetic example')
    await p.fill('[name=email]','example@example.com')
    await p.click('#brief .btn')
    const [req]=await Promise.all([p.waitForRequest('**/api/quotes'),p.click('#send')])
    const file='private/quotes/'+req.postDataJSON().id+'.json'
    try{
     await p.waitForSelector('#done:not([hidden])')
     const data=JSON.parse(fs.readFileSync(file))
     assert.equal(data.lang,fr?'fr':'en')
     assert.equal(data.service,catalogue(false)[i][1])
     if(i)assert.equal(data.quantity,48)
     if(i===1)assert.equal(data.plan[0],'1.2 kg')
     if(i===3)assert.equal(data.plan[0],'576 kg / year')
     if(i===4)assert.match(data.plan[1],/^96 shirts/)
     if(i===5)assert.equal(data.plan[0],'7 swatches')
     if(i===6)assert.equal(data.plan[0],'Espresso')
    }finally{if(fs.existsSync(file))fs.unlinkSync(file)}
   }
   await p.close()
  }
  console.log('All 14 synthetic intake checks passed')
 }finally{await b.close();server.kill()}
})()
