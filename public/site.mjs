import {destinations} from './destinations.mjs'
import {deliver} from './delivery.mjs'
import {attributes,extras,extraFields,result,filters,initialQty} from './plans.mjs'
import {catalogue,finishes,colours,sourcing} from './data.mjs'
import {paint,palette} from './paint.mjs'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const page=document.querySelector('#canada-quote')?-1:+document.body.dataset.service
// Preview and intake servers can never relay customer data to the live endpoint.
const live=['https://dyes.ca','https://www.dyes.ca'].includes(location.origin)
 && !document.querySelector('meta[name=robots][content*="noindex"]')
const look=live?null:new URLSearchParams(location.search).get('look')
function identity(){
 if(!/^[1-5]$/.test(look))return
 document.body.dataset.look=look
 if($('.hero')&&look!=='5'){
  const hero=$('.hero .wrap')
  $('.gallery-strip').remove()
  const template=$('#stack-option')
  if(look!=='4')template.replaceWith(template.content.cloneNode(true))
  if(look==='3'){
   const photo=document.createElement('img')
   photo.src='/media/offer4.webp'
   photo.alt=fr?'Fleurs et étoffes teintes':'Marigolds and dyed cloth'
   photo.className='detail-photo'
   hero.append(photo)
  }
  if(look==='4'){
   const live=document.createElement('canvas')
   live.id='live-item'
   live.setAttribute('aria-hidden','true')
   $('.hero-art').prepend(live)
  }
 }
 for(const img of all('.logo img')){img.src='/media/brand-'+look+'.svg';img.removeAttribute('height');img.removeAttribute('width')}
 for(const link of all('a[href^="/"]'))link.search='?look='+look
}
const intake=!live&&document.documentElement.dataset.intake==='on'
let fr=document.documentElement.lang.startsWith('fr')
const t=(en,ca)=>fr?ca:en
let offers=catalogue(fr),studio={item:0,hex:colours[0][0],finish:0},compare=null,extracted=[],qty='100'
let drafts={},contact={},active=0,step='brief',id=crypto.randomUUID(),sending=false
const shade=hex=>colours.find(c=>c[0]===hex)?.[fr?2:1]||t('Custom','Sur mesure')
const valid=val=>/^#?[0-9a-f]{6}$/i.test(val)
const normal=val=>'#'+val.replace('#','').toUpperCase()
function renderColour(){
 if(!$('#garment'))return
 const {hex,item,finish}=studio
 const fromImage=$('#extracted')
 fromImage.replaceChildren()
 extracted.forEach(code=>{
  const b=document.createElement('button')
  b.dataset.hex=code
  b.style.setProperty('--swatch',code)
  b.setAttribute('aria-label',code)
  b.title=code
  fromImage.append(b)
 })
 if(extracted.length)$('#status').textContent=t('Select a colour above. The image stays on your device.','Sélectionnez une couleur ci-dessus. L’image reste sur votre appareil.')
 for(const field of ['hex','item','finish'])all('[data-'+field+']').forEach(b=>b.setAttribute('aria-pressed',String(studio[field])===b.dataset[field]))
 all('[data-shade]').forEach(el=>el.textContent=shade(hex))
 if($('[data-code]'))$('[data-code]').textContent=hex
 $('#picker').value=$('#hex').value=hex
 $('#hex').setCustomValidity('')
 $('#effect').textContent=t(['An even colour across the garment.','A softer colour with a gently faded surface.','A broken-in look with varied tones across the fabric.'],['Une teinte uniforme sur le vêtement.','Une couleur adoucie, légèrement délavée.','Un aspect patiné aux nuances irrégulières.'])[finish]
 const describe=s=>[offers[0][3][s.item],s.hex,finishes(fr)[s.finish]].join(' · ')
 const draw=(canvas,s,isStack=false)=>paint(canvas,s,isStack).catch(()=>{$('#status').textContent=t('Preview unavailable. You can still request a quote.','Aperçu indisponible. Vous pouvez quand même demander un devis.')})
 if(!$('#live-item')&&$('#dyed')&&$('#dyed').dataset.shade!==hex){
  draw($('#dyed'),studio,true)
  $('#dyed').dataset.shade=hex
 }
 if($('#live-item'))draw($('#live-item'),studio)
 draw($('#garment'),studio)
 $('#garment').setAttribute('aria-label',describe(studio))
 $('#caption').textContent=describe(studio)
 const b=$('.compare')
 b.textContent=compare?t('Stop comparing','Fermer la comparaison'):t('+ Compare finishes','+ Comparer les finis')
 b.setAttribute('aria-pressed',!!compare)
 $('#swap').hidden=$('#previous').parentElement.hidden=!compare
 if(compare){
  draw($('#previous'),compare)
  $('#previous').nextElementSibling.textContent=describe(compare)
 }
}
function choose(patch){
 Object.assign(studio,patch)
 Object.assign(drafts[0]??={}, {colour:studio.hex,product:String(studio.item),finish:String(studio.finish)})
 renderColour()
}
function menu(open=false,drop=false){
 $('#nav').classList.toggle('open',open)
 $('.menu').setAttribute('aria-expanded',open)
 $('#list').hidden=!drop
 $('.nav-services').setAttribute('aria-expanded',drop)
}
const shared=['customer','city','date','company','email']
const fields=()=>$('#brief').elements
function remember(){
 const f=fields()
 for(const k of shared) contact[k]=f[k].value
 const draft=drafts[active]??={}
 for(const k of ['quantity','notes','product',...(!active?['colour','finish','reference','sizes','sourcing']:[])])draft[k]=f[k].value
 if(!active)draft.sample=f.sample.checked
 else for(const [k] of attributes(active,fr))draft[k]=f[k].value
}
function hair(){
 all('[data-hair]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hair===fields().product.value))
 $('.offer img').style.filter=active===6?['none','saturate(.55) brightness(.68)','saturate(.26) brightness(.42)','hue-rotate(-40deg) saturate(.85) brightness(.83)','hue-rotate(18deg) saturate(.75) brightness(1.5)'][+fields().product.value]:''
}
function fill(){
 const f=fields(),draft=drafts[active]||{},o=offers[active]
 f.service.value=active
 $('#qtitle').textContent=offers[active][1]
 $('#specific').innerHTML=extraFields(active,fr)
 $('#specific').hidden=!active
 for(const [k] of attributes(active,fr))if(draft[k]!==undefined)f[k].value=draft[k]
 $('#spec').hidden=!!active
 for(const el of all('#spec input,#spec select'))el.disabled=!!active
 $('#type').textContent=o[4]
 $('#units').textContent=o[5]+' *'
 $('#help').textContent=o[6]
 f.product.replaceChildren(...o[3].map((name,i)=>new Option(name,i)))
 f.product.value=draft.product??0
 f.quantity.value=draft.quantity??(active?initialQty[active]:qty)
 f.notes.value=draft.notes||''
 f.colour.value=draft.colour??studio.hex
 $('#qpick').value=valid(f.colour.value)?normal(f.colour.value):studio.hex
 f.finish.value=draft.finish??studio.finish
 f.reference.value=draft.reference||''
 f.sizes.value=draft.sizes||''
 f.sourcing.value=draft.sourcing||0
 f.sample.checked=!!draft.sample
 for(const k of shared)f[k].value=contact[k]||''
 checkSessions($('#brief'))
 $('.offer').hidden=!active
 $('.offer').classList.toggle('hair',active===6)
 $('#shades').hidden=active!==6
 if(active){
  $('.offer img').src='/media/offer'+(active-1)+'.webp'
  $('.offer img').alt=o[1]
  $('.offer p').textContent=o[2]
  hair()
 }
}
function rows(){
 const d=drafts[active],o=offers[active]
 return [
  ['Service',o[1]],[o[4],o[3][d.product]],[o[5],d.quantity],
  ...active?[...extras(active,fr,d),[t('Plan','Plan'),result(active,fr,d).join(' · ')]]:[[t('Colour','Couleur'),d.colour?normal(d.colour):''],[t('Finish','Fini'),finishes(fr)[d.finish]],[t('Colour reference','Référence'),d.reference],[t('Undyed garments','Articles non teints'),sourcing(fr)[d.sourcing]],[t('Sizes','Tailles'),d.sizes],[t('Sample','Échantillon'),d.sample?t('Requested','Demandé'):'']],
  [t('Project details','Détails du projet'),d.notes],[t('Delivery city','Ville de livraison'),contact.city],[t('Preferred date','Date souhaitée'),contact.date],
  [t('Name','Nom'),contact.customer],[t('Company','Entreprise'),contact.company],[t('Email','Courriel'),contact.email]
 ].filter(r=>r[1])
}
function show(view){
 step=view
 for(let k of ['brief','review','done'])$('#'+k).hidden=k!==step
 $('#qtitle').textContent=step==='brief'?(page>=0||active?offers[active][1]:t('Request a quote','Demander un devis')):step==='review'?t('Review your request','Vérifiez votre demande'):t('Preview complete','Aperçu terminé')
 if(step==='review'){
  const list=$('dl')
  list.replaceChildren()
  for(let [name,value] of rows()){
   const dt=document.createElement('dt'),dd=document.createElement('dd')
   dt.textContent=name;dd.textContent=value;list.append(dt,dd)
  }
  $('.notice').textContent=t('Private preview. Test the request here without sending your details to DYES.CA.','Aperçu privé. Testez la demande sans envoyer vos renseignements à DYES.CA.')
  $('#send').textContent=t('Test submission','Tester l’envoi')
  $('#error').textContent=''
 }
 if(intake||live){
  $('.notice').textContent=t('Send the details above to DYES.CA so we can review your project and contact you about this request.','Envoyez ces renseignements à DYES.CA pour que nous puissions examiner le projet et communiquer avec vous.')
  if(live)$('.notice').textContent=t('Formspree sends these details to DYES.CA so we can reply by email. Any artwork you used stays on your device.','Formspree transmet ces renseignements à DYES.CA pour que nous puissions vous répondre par courriel. Vos fichiers restent sur votre appareil.')
  $('#send').textContent=t('Send request','Envoyer')
  if(step==='done'){
   $('#qtitle').textContent=t('Request received','Demande reçue')
   $('#done p').textContent=t('We received your project details. We’ll contact you by email to discuss the quote.','Nous avons reçu votre demande. Nous communiquerons avec vous par courriel pour discuter du devis.')
  }
 }
 if(!intake&&!live&&step==='done')$('#done p').textContent=t('Your request passed the preview check. Nothing was sent. Save a copy for your records.','Votre demande a passé la vérification. Aucun envoi effectué. Vous pouvez en enregistrer une copie.')
 $('dialog').scrollTop=0
 $('#qtitle').tabIndex=-1
 $('#qtitle').focus({preventScroll:true})
}
function sync(){
 if($('#canada-quote')){projectIndex=active;updateProject()}
 if(active){
  if(page===active&&$('#planner'))restorePlan()
  return
 }
 const draft=drafts[0]
 if(!draft)return
 if(+draft.product<4)studio.item=+draft.product
 if(valid(draft.colour))studio.hex=normal(draft.colour)
 studio.finish=+draft.finish
 if(+draft.quantity>0){qty=draft.quantity;if($('#qty'))$('#qty').value=qty}
 renderColour()
}
function openQuote(i,view='brief'){
 active=i
 if($('#canada-quote'))projectIndex=active
 fill()
 $('dialog').showModal()
 show(view)
}
function dismiss(){
 if(sending)return
 remember()
 sync()
 $('dialog').close()
 if(history.state?.modal)history.back()
 else history.replaceState(null,'',location.pathname+location.search)
}
function quoteService(hash){
 if(hash!=='quote')return offers.findIndex(o=>o[0]===hash)
 return $('#canada-quote')?projectIndex:Math.max(page,0)
}
function route(){
 if(sending){
  history.pushState({modal:true},'','#'+(active===page?'quote':offers[active][0]))
  return
 }
 let hash=location.hash.slice(1)
 const i=quoteService(hash)
 if(i>=0){
  if(!$('dialog').open)openQuote(i)
 }else if($('dialog').open){
  remember();sync();$('dialog').close()
 }
}
async function language(url){
 if(sending)return
 const open=$('dialog').open
 if(open){remember();if($('#canada-quote'))projectIndex=active}
 const oldY=scrollY
 const faq=all('details').map(d=>d.open)
 const target=new URL(url)
 target.hash=location.hash
 try{
  const res=await fetch(url)
  if(!res.ok)throw Error()
  const doc=new DOMParser().parseFromString(await res.text(),'text/html')
  fr=doc.documentElement.lang.startsWith('fr')
  offers=catalogue(fr)
  document.documentElement.lang=doc.documentElement.lang
  document.title=doc.title
  for(const el of all('meta[name=description],meta[property],link[rel=canonical],link[rel=alternate],script[type="application/ld+json"]'))el.remove()
  for(const el of doc.querySelectorAll('meta[name=description],meta[property],link[rel=canonical],link[rel=alternate],script[type="application/ld+json"]'))document.head.append(el)
  document.body.replaceWith(doc.body)
  history.replaceState(history.state,'',target)
  init()
  all('details').forEach((d,i)=>{if(!cityFilter||!d.dataset.region)d.open=faq[i]})
  window.scrollTo({top:oldY,behavior:'instant'})
  if(open)openQuote(active,step)
 }catch{if(!open)location.assign(target);else $('#qtitle').textContent=t('Language unavailable. Please retry.','Langue indisponible. Réessayez.')}
}
function checkSessions(form){
 const {sessions,quantity}=form.elements
 if(!sessions)return true
 const valid=+sessions.value<=+quantity.value
 sessions.setCustomValidity(valid?'':t('Use at least one participant per session.','Prévoyez au moins une personne par séance.'))
 return valid
}
function readPlan(){
 const form=$('#planner')
 const v=Object.fromEntries(new FormData(form))
 Object.assign(drafts[page]??={},v)
 const sessionsValid=checkSessions(form)
 const ready=form.checkValidity()
 const out=ready?result(page,fr,v):[t('Check your quantities','Vérifiez les quantités'),t('Use whole numbers from 1 to 1,000,000.','Utilisez des nombres entiers de 1 à 1 000 000.')]
 $('#outcome strong').textContent=out[0]
 $('#outcome p').textContent=sessionsValid?out[1]:form.elements.sessions.validationMessage
 if(page===5){
  const bar=$('.plant-bar')
  bar.hidden=false
  bar.replaceChildren()
  for(const [k,colour] of ['#253f89','#ebac22','#ad3b31'].entries()){
   if(+v.plants===3||k===+v.plants){
    const tile=document.createElement('div')
    tile.style.background=colour
    bar.append(tile)
   }
  }
 }
 if(page===6){
  all('[data-pick]').forEach((b,k)=>{
   const tone=+(k?v.compareShade:v.product)
   b.querySelector('img').style.filter=filters[tone]
   b.querySelector('b').textContent=(k?'':'✓ ')+offers[6][3][tone]
   b.setAttribute('aria-pressed',!k)
  })
 }
}
function restorePlan(){
 const form=$('#planner'),draft=drafts[page]||{}
 for(const el of form.elements)if(el.name&&draft[el.name]!==undefined)el.value=draft[el.name]
 readPlan()
}
function initPlan(){
 const form=$('#planner')
 form.oninput=readPlan
 form.onchange=readPlan
 form.onsubmit=e=>{e.preventDefault();readPlan();launch(page)}
 for(const b of all('[data-pick]'))b.onclick=()=>{
  if(b.dataset.pick==='1'){
   const {product,compareShade}=form.elements
   ;[product.value,compareShade.value]=[compareShade.value,product.value]
   readPlan()
  }
 }
 restorePlan()
}
function initStudio(){
 $('#qty').value=qty
 renderColour()
 const f=fields()
 $('#hex').oninput=e=>{
  let v=e.target.value
  e.target.setCustomValidity(valid(v)?'':t('Enter a six-digit HEX colour.','Entrez un code HEX à six caractères.'))
  if(valid(v))choose({hex:normal(v)})
 }
 $('#picker').oninput=e=>choose({hex:normal(e.target.value)})
 $('#qty').oninput=e=>{qty=e.target.value;(drafts[0]??={}).quantity=qty}
 $('.upload').onclick=()=>$('#art').click()
 $('#art').onchange=async e=>{
  if(!e.target.files.length)return
  try{extracted=await palette(e.target.files[0]);renderColour()}
  catch{$('#status').textContent=t('Choose a PNG, JPEG or WebP under 12 MB.','Choisissez un PNG, JPEG ou WebP de moins de 12 Mo.')}
  e.target.value=''
 }
 $('#swap').onclick=()=>{
  const selected=compare
  compare={...studio}
  choose(selected)
 }
 $('.compare').onclick=()=>{
  compare=compare?null:{...studio,finish:(studio.finish+1)%3}
  renderColour()
 }
 $('#request').onclick=()=>{
  if(!$('#hex').reportValidity()||!$('#qty').reportValidity())return
  choose({})
  drafts[0].quantity=qty
  launch(0)
 }
}
// Only catalogue choices persist between pages. The location stays in this page's memory.
let goal=0,cityFilter='',projectIndex=Number(/^#plan-([0-6])$/.exec(location.hash)?.[1]||0)
function updateProject(){
 const form=$('#canada-quote')
 if(!form)return
 $('#project').value=projectIndex
 $('#destination').value=contact.city||''
 for(const p of all('.packing p'))p.hidden=+p.dataset.plan!==projectIndex
}
function initDestinations(){
 const list=$('#cities')
 for(const {code,cities} of destinations(fr)){
  for(const city of cities)list.append(new Option('',city+', '+code))
 }
 const picker=$('#goal')
 if(picker){
  picker.value=goal
  picker.onchange=()=>{
   goal=+picker.value
   const target=all('#list a')[goal]
   $('#goal-link').href=target.href
   $('#goal-link span').textContent=target.textContent.trim()
  }
  picker.onchange()
 }
 const form=$('#canada-quote')
 if(!form)return
 updateProject()
 $('#project').onchange=e=>{
  projectIndex=+e.target.value
  updateProject()
  if(/^#plan-/.test(location.hash))history.replaceState(history.state,'','#plan-'+projectIndex)
 }
 const search=$('#city-filter')
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
 search.value=cityFilter
 search.oninput=()=>{
  cityFilter=search.value
  const key=normalize(cityFilter)
  let count=0
  for(const group of all('[data-region]')){
   let matches=0
   const region=normalize(group.querySelector('summary').textContent)
   for(const button of group.querySelectorAll('[data-city]')){
    const city=normalize(button.dataset.city)
    button.hidden=!!key && !city.includes(key) && !region.includes(key) && !normalize(button.textContent).includes(key)
    if(!button.hidden)matches++
   }
   group.hidden=!matches
   group.open=!!key&&!!matches
   count+=matches
  }
  $('#city-count').textContent=!key?'':count?t('Destinations found','Destinations trouvées')+' · '+count:
   t('No match. Enter your community in the quote above.','Aucun résultat. Inscrivez votre localité dans le devis ci-dessus.')
 }
 if(cityFilter)search.oninput()
 $('#destination').oninput=e=>{contact.city=e.target.value}
 for(const option of all('[data-city]'))option.onclick=()=>{
  contact.city=option.dataset.city
  updateProject()
  $('#destination').focus({preventScroll:true})
  form.scrollIntoView({block:'center'})
 }
 form.onsubmit=e=>{
  e.preventDefault()
  contact.city=$('#destination').value.trim()
  launch(projectIndex)
 }
}
function init(){
 identity()
 initDestinations()
 if($('#qty'))initStudio()
 if($('#planner'))initPlan()
 const f=fields()
 $('dialog').oncancel=e=>{e.preventDefault();dismiss()}
 $('dialog').onclick=e=>{if(e.target===$('dialog')||e.target.closest('.close'))dismiss()}
 f.service.onchange=()=>{
  remember();sync();active=+f.service.value
  if($('#canada-quote')){projectIndex=active;updateProject()}
  history.replaceState(history.state,'','#'+(active===page?'quote':offers[active][0]))
  fill()
 }
 $('#brief').oninput=e=>checkSessions(e.currentTarget)
 f.product.onchange=hair
 $('#qpick').oninput=e=>f.colour.value=normal(e.target.value)
 f.colour.oninput=e=>{if(valid(e.target.value))$('#qpick').value=normal(e.target.value)}
 $('#brief').onsubmit=e=>{
  e.preventDefault();remember();sync();id=crypto.randomUUID();show('review')
 }
 $('#edit').onclick=()=>{if(!sending)show('brief')}
 $('#review').onsubmit=async event=>{
  event.preventDefault()
  if(sending||step!=='review'||!$('dialog').open)return
  sending=true
  const send=$('#send'),label=send.textContent
  $('#error').textContent=''
  $('#edit').disabled=send.disabled=true
  send.textContent=t('Sending…','Envoi…')
  $('#review').setAttribute('aria-busy','true')
  try{
   if(live){
    await deliver(event.currentTarget,{
     id,fr,contact,service:offers[active][1],details:rows(),
     source:$('link[rel=canonical]').href
    })
   }else{
    const body=intake?{id,contact,service:active,project:drafts[active],lang:fr?'fr':'en'}:{id}
    const response=await fetch(intake?'/api/quotes':'/api/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})
    if(!response.ok||!(await response.json())[intake?'received':'preview'])throw Error()
   }
   show('done')
  }catch(err){
   const problem=$('#error')
   problem.textContent=err.message==='email'?t('Select Edit and check your email address.','Sélectionnez Modifier et vérifiez votre adresse courriel.'):
    err.message==='limit'?t('Too many requests. Wait a few minutes before trying again.','Trop de demandes. Attendez quelques minutes avant de réessayer.'):
    intake||live?t('We couldn’t confirm receipt. Your details are still here. Please try again later.','Réception non confirmée. Vos renseignements sont conservés ici. Réessayez plus tard.'):
    t('Preview unavailable. Your details are still here. Try again.','Aperçu indisponible. Vos données sont conservées ici. Réessayez.')
   problem.scrollIntoView({block:'nearest'})
  }finally{
   sending=false
   $('#edit').disabled=send.disabled=false
   send.textContent=label
   $('#review').removeAttribute('aria-busy')
  }
 }
 $('#save').onclick=()=>{
  const a=document.createElement('a')
  a.download='DYES.CA-'+t('request','demande')+'.txt'
  a.href=URL.createObjectURL(new Blob(['DYES.CA — '+t('Draft','Brouillon')+'\n\n'+rows().map(r=>r.join(' — ')).join('\n')],{type:'text/plain;charset=utf-8'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
function launch(i){
 menu()
 history.pushState({modal:true},'','#'+(i===page||i===0&&page<0?'quote':offers[i][0]))
 openQuote(i)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button')
 const mobile=$('#nav').classList.contains('open')
 if(!e.target.closest('nav,.menu'))menu()
 if(!el)return
 if(el.matches('.menu'))return menu(!mobile)
 if(el.matches('.nav-services'))return menu(mobile,$('#list').hidden)
 if(el.matches('.language')){e.preventDefault();language(el.href);return}
 if(el.dataset.hair){fields().product.value=el.dataset.hair;hair()}
 if(el.dataset.hex)choose({hex:el.dataset.hex})
 if(el.dataset.item)choose({item:+el.dataset.item})
 if(el.dataset.finish){
  if(compare&&compare.finish===+el.dataset.finish)compare={...studio}
  choose({finish:+el.dataset.finish})
 }
 if(el.matches('a')){
  if(el.hash==='#quote'&&$('#canada-quote'))contact.city=$('#destination').value.trim()
  const hash=el.hash.slice(1)
  if(el.closest('dialog')){e.preventDefault();dismiss();return}
  const i=quoteService(hash)
  if(i>=0){e.preventDefault();launch(i)}
  else menu()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open){
  if(!$('#list').hidden){menu($('#nav').classList.contains('open'));$('.nav-services').focus()}
  else if($('#nav').classList.contains('open')){menu();$('.menu').focus()}
 }
})
window.addEventListener('popstate',()=>{
 if(location.pathname.startsWith('/fr')!==fr)history.replaceState(history.state,'',new URL($('link[rel=canonical]').href).pathname+location.search+location.hash)
 route()
})
// Retain only catalogue selections and counts across service navigation.
const safeKeys=i=>['product','quantity',...(i?attributes(i,false).map(a=>a[0]):['colour','finish','sourcing'])]
try{
 const saved=JSON.parse(sessionStorage.getItem('dyes-options')||'{}')
 for(let i=0;i<7;i++){
  const data=saved[i]
  if(!data)continue
  const d={}
  for(const k of safeKeys(i)){
   if(k==='colour'?valid(data[k]):/^\d{1,7}$/.test(data[k]))d[k]=data[k]
  }
  drafts[i]=d
 }
 const d=drafts[0]
 if(d){
  if(d.colour)studio.hex=normal(d.colour)
  if(+d.product<4)studio.item=+d.product
  if(+d.finish<3)studio.finish=+d.finish
  if(+d.quantity)qty=d.quantity
 }
}catch{}
window.addEventListener('pagehide',()=>{
 if($('dialog').open)remember()
 const saved={}
 for(const [key,d] of Object.entries(drafts))saved[key]=Object.fromEntries(safeKeys(+key).map(k=>[k,d[k]]))
 try{sessionStorage.setItem('dyes-options',JSON.stringify(saved))}catch{}
})
init()
route()
