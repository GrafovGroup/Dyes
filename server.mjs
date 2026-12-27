import {validOptions,extras,result} from './public/plans.mjs'
import http from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {catalogue,finishes,sourcing} from './public/data.mjs'

const port=Number(process.env.PORT||9127)
const intake=process.argv.includes('--intake')
const inbox=fileURLToPath(new URL('./private/quotes/',import.meta.url))
const types={xml:'application/xml',html:'text/html; charset=utf-8',css:'text/css',mjs:'text/javascript',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',ttf:'font/ttf',txt:'text/plain'}
const counts=new Map()
setInterval(()=>counts.clear(),60000).unref()
function validRequest(body){
 const {service,project,contact,lang}=body
 const entry=catalogue(false)[service]
 const text=(s,n)=>typeof s==='string'&&s.length<=n
 if(!Number.isInteger(service)||!entry||!project||!contact||!['fr','en'].includes(lang))return null
 const {product,quantity,notes,reference,colour,finish,sample}=project
 if(!/^[0-9]$/.test(product)||!entry[3][product]||!/^\d{1,7}$/.test(quantity)||+quantity<1||+quantity>1000000||!text(notes,1800))return null
 if(!text(contact.email,200)||!/^\S+@[^\s@]+$/.test(contact.email)||!text(contact.customer,100)||!contact.customer.trim()||!text(contact.company,120)||!text(contact.city,100)||!text(contact.date,10))return null
 const record={received:new Date().toISOString(),lang,service:entry[1],product:entry[3][product],units:entry[5],quantity:+quantity,notes,contact:Object.fromEntries(['customer','company','email','city','date'].map(k=>[k,contact[k]]))}
 if(!service){
  if(!text(project.sizes,150)||!['0','1','2'].includes(project.sourcing)||!text(reference,100)||!text(colour,7)||colour&&!/^#?[0-9a-f]{6}$/i.test(colour)||!['0','1','2'].includes(finish)||typeof sample!=='boolean')return null
  Object.assign(record,{colour,reference,sizes:project.sizes,sourcing:sourcing(false)[project.sourcing],finish:finishes(false)[finish],sample})
 }
 if(service){
  if(!validOptions(service,project))return null
  record.requirements=Object.fromEntries(extras(service,false,project))
  record.plan=result(service,false,project)
 }
 return record
}
const server=http.createServer(async(req,res)=>{
 const send=(status,value='',mime='application/json')=>{
  res.writeHead(status,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex','Content-Security-Policy':"default-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"})
  res.end(value)
 }
 try{
  const path=new URL(req.url,'http://localhost').pathname
  if(req.method==='POST'){
   if(path!==(intake?'/api/quotes':'/api/preview'))return send(404)
   if(req.headers['sec-fetch-site']==='cross-site'||req.headers['content-type']!=='application/json')return send(403)
   let raw=''
   req.setEncoding('utf8')
   for await (const chunk of req){
    raw+=chunk
    if(raw.length>16000)return send(413)
   }
   let payload
   try{payload=JSON.parse(raw)}catch{return send(400)}
   if(typeof payload?.id!=='string'||!/^([\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12})$/.test(payload.id))return send(400)
   if(!intake)return Object.keys(payload).length===1?send(200,'{"preview":true}'):send(400)
   const ip=req.socket.remoteAddress
   counts.set(ip,(counts.get(ip)||0)+1)
   if(counts.get(ip)>20)return send(429)
   const data=validRequest(payload)
   if(!data)return send(422)
   await mkdir(inbox,{recursive:true,mode:0o700})
   try{await writeFile(inbox+payload.id+'.json',JSON.stringify(data,null,2),{flag:'wx',mode:0o600})}
   catch(err){if(err.code!=='EEXIST')throw err}
   return send(200,'{"received":true}')
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(405)
  if(!intake&&path==='/concepts/'){
   const html=await readFile(new URL('./review/concepts.html',import.meta.url),'utf8')
   return send(200,html.replaceAll('../public/media/','/media/'),types.html)
  }
  if(!intake&&/^\/concepts\/layout-[1-5](-fr)?-(390|1440)\.jpg$/.test(path)){
   return send(200,await readFile(new URL('./review/'+path.split('/').pop(),import.meta.url)),'image/jpeg')
  }
  if(/^\/(?:fr\/)?[a-z-]+$/.test(path)){
   const dir=path+'/'
   try{await readFile(new URL('./public'+dir+'index.html',import.meta.url))}catch{return send(404)}
   res.writeHead(308,{Location:dir+new URL(req.url,'http://localhost').search});return res.end()
  }
  const file=path.endsWith('/')?path+'index.html':path
  const ext=file.split('.').at(-1)
  if(!/^\/(?:fr\/)?(?:[a-z-]+\/)?[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(file)||!Object.hasOwn(types,ext))return send(404)
  let data=await readFile(new URL('./public'+file,import.meta.url))
  if(ext==='html')data=data.toString().replace('<head>','<head><meta name="robots" content="noindex,nofollow">')
  if(intake&&ext==='html')data=data.toString().replace('<html lang','<html data-intake="on" lang')
  send(200,data,types[ext])
 }catch(e){send(e.code==='ENOENT'?404:500)}
})
server.listen(port,'127.0.0.1',()=>console.log('Dyes.ca '+(intake?'private intake':'preview')+' http://127.0.0.1:'+port+'/'))
