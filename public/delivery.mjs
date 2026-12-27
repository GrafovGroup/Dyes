// The static release uses the same reviewed, localized details as the customer's copy.
export const endpoint='https://formspree.io/f/mljnazbo'
export function notification({id,fr,contact,service,details,source}){
 const language=fr?'fr-CA':'en-CA'
 const data=new URLSearchParams({
  subject:'DYES.CA | '+(fr?'Devis':'Quote')+' | '+service+' | '+language,
  name:contact.customer.trim(),email:contact.email.trim(),service,language,
  message:details.map(([label,value])=>label+' — '+value).join('\n'),
  source,request_id:id
 })
 if(contact.company.trim())data.set('company',contact.company.trim())
 return data
}
export async function deliver(form,request){
 if(form.action!==endpoint)throw Error('endpoint')
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),20000)
 try{
  const response=await fetch(endpoint,{
   method:'POST',body:notification(request),headers:{Accept:'application/json'},
   credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',signal:controller.signal
  })
  const body=await response.json().catch(()=>null)
  if(response.status===429)throw Error('limit')
  if(body?.errors?.some?.(e=>e.field==='email'))throw Error('email')
  if(!response.ok||!body||body.error||body.errors?.length||body.ok===false||body.nextStep)throw Error('unconfirmed')
 }finally{clearTimeout(timer)}
}
