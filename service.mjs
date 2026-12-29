import {canadaTitle,projectGuide} from './canada.mjs'
import {url,content} from './content.mjs'
import {catalogue} from './public/data.mjs'
import {extraFields,initialQty} from './public/plans.mjs'
export function meta(i,fr,title,description){
 const link=(k,l)=>'https://dyes.ca'+url(k,l),canonical=link(i,fr),home=link(-1,fr)
 const image='https://dyes.ca/media/'+(i>0&&i<7?'offer'+(i-1):'stack')+'.webp'
 const alt=i<0||i===7?content(fr)[0][4]:content(fr)[i][4]
 const lang=fr?'fr-CA':'en-CA'
 const brand={'@type':'Organization','@id':'https://dyes.ca/#brand',name:'DYES.CA',url:'https://dyes.ca/',logo:'https://dyes.ca/media/brand-5.svg'}
 const graph=[brand]
 if(i<0)graph.push({'@type':'WebSite',url:canonical,name:'DYES.CA',inLanguage:lang,publisher:{'@id':brand['@id']}})
 else{
  const name=i===7?canadaTitle(fr):content(fr)[i][0]
  const services=content(fr).map(([label],k)=>({'@type':'ListItem',position:k+1,name:label,url:link(k,fr)}))
  graph.push(i===7?{'@type':'CollectionPage',name,url:canonical,inLanguage:lang,description,about:{'@type':'Country',name:'Canada'},mainEntity:{'@type':'ItemList',itemListElement:services}}:
   {'@type':'Service','@id':canonical+'#service',name,serviceType:name,url:canonical,description,image,provider:{'@id':brand['@id']},audience:{'@type':'Audience',geographicArea:{'@type':'Country',name:'Canada'}}},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:fr?'Accueil':'Home',item:home},{'@type':'ListItem',position:2,name,item:canonical}]})
 }
 return `<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en-CA" href="${link(i,false)}"><link rel="alternate" hreflang="fr-CA" href="${link(i,true)}"><link rel="alternate" hreflang="x-default" href="${link(i,false)}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="${lang.replace('-','_')}"><meta property="og:site_name" content="DYES.CA"><meta property="og:locale:alternate" content="${fr?'en_CA':'fr_CA'}"><meta property="og:image" content="${image}"><meta property="og:image:alt" content="${alt}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`
}
export function serviceView(i,fr,studio,cta,icon){
 const t=(a,b)=>fr?b:a,items=content(fr)
 const [heading,,summary,tool,alt,a,b,...rest]=items[i]
 const related=rest.pop(),o=catalogue(fr)[i]
 const hero=`<div class="service-copy"><div class="crumb"><a href="${url(-1,fr)}">${t('Home','Accueil')}</a> / <a href="${url(-1,fr)}#services">Services</a></div>
 <h1>${heading}</h1><p>${summary}</p></div>`
 const image=`<img class="cover" width="${i?502:1536}" height="${i?502:1024}" fetchpriority="high" src="/media/${i?'offer'+(i-1):'stack'}.webp" alt="${alt}">`
 const swatch=i===6?`<div class="hair-pair">${[0,1].map(k=>`<button type="button" data-pick="${k}"><span><img src="/media/offer5.webp" alt=""></span><b></b></button>`).join('')}</div>`:''
 const planner=`<form id="planner" class="planner"><h2>${tool}</h2>${swatch}
 <div class="plan-inputs"><label>${o[4]}<select name="product">${o[3].map((label,k)=>`<option value="${k}">${label}</option>`).join('')}</select></label>
 <label>${o[5]}<input type="number" min="1" max="1000000" value="${initialQty[i]}" required name="quantity"></label>${extraFields(i,fr)}</div>
 <div id="outcome" aria-live="polite"><div class="plant-bar" hidden></div><strong></strong><p></p></div>
 <button class="btn blue">${t('Request a quote','Demander un devis')}${icon('up')}</button></form>`
 return `<section class="service-hero"><div class="wrap service-grid"><div>${hero}${i===0?`<div class="ctas"><a class="btn blue" href="#studio">${icon('palette')}${tool}</a>${cta}</div>`:i!==6?image:''}${i===6?'<div class="hair-stripe">'+image+'</div>':''}</div>${i?planner:image}</div></section>
 ${i?'':studio}
 <section id="process" class="section wrap guide"><h2>${t('Planning your project','Préparer votre projet')}</h2><div class="tips">${[a,b].map(([name,body])=>`<article><h3>${name}</h3><p>${body}</p></article>`).join('')}</div></section>
 ${projectGuide(i,fr,icon)}
 <section id="faq" class="wrap section"><h2>FAQ</h2><div>${rest.map(([q,answer])=>`<details><summary>${q}</summary><p>${answer}</p></details>`).join('')}</div></section>
 <section class="more"><div class="wrap section"><div class="section-head"><h2>${t('Related services','Services connexes')}</h2>${cta}</div><div class="tips">${related.map(j=>`<a href="${url(j,fr)}"><img src="/media/${j?'offer'+(j-1):'stack'}.webp" loading="lazy" alt="${items[j][4]}"><span>${items[j][0]}</span>${icon('up')}</a>`).join('')}</div></div></section>`
}
