import {canadaPage,canadaTitle,canadaDescription,finder} from './canada.mjs'
import {endpoint} from './public/delivery.mjs'
import {url,content} from './content.mjs'
import {meta,serviceView} from './service.mjs'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {catalogue,finishes,colours,sourcing} from './public/data.mjs'
const icons={
 up:'<path d="M5 19 19 5M5 5h14v14"/>',
 right:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 palette:'<path d="M12 2a10 10 0 1 0 0 20c2 0 3-1.8 2-3.5s0-3.5 2.2-3.5H18a4 4 0 0 0 4-4C22 6 17.5 2 12 2Z"/><g fill="currentColor" stroke="none"><circle cx="7" cy="14" r="1.45"/><circle cx="8" cy="9" r="1.45"/><circle cx="12.7" cy="6.9" r="1.45"/><circle cx="17" cy="9.4" r="1.45"/></g>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20"/>',
 upload:'<path d="M12 15V3m-5 5 5-5 5 5M3 14v6h18v-6"/>',
 menu:'<path d="M2 7h20M2 16h20"/>',
 leaf:'<path fill="#e9382c" stroke="none" d="m12 0 2.3 4.9 2.4-1.3-1.3 7 3.3-3.4.7 1.9 4.5-.7-1.6 4.3 1.5.8-6.2 5 .7 2-5.8-.9.3 4.4h-1.6l.3-4.4-5.8.9.7-2-6.2-5 1.5-.8L0 8.4l4.5.7.8-1.9 3.3 3.4-1.3-7 2.4 1.3z"/>'
}
let icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[k]}</svg>`
const options=arr=>arr.map((a,i)=>`<option value="${i}">${a}</option>`).join('')
function page(fr,i=-1){
const logo=`<a class="logo" href="${url(-1,fr)}"><img src="/media/brand-5.svg" alt="DYES.CA" width="388" height="100"></a>`
const entry=content(fr)[i],canada=i===7
const t=(a,b)=>fr?b:a, lang=t('en','fr'), offers=catalogue(fr), studio=t('Colour Studio','Studio couleur'),how=t('How it works','Fonctionnement'),quote=t('Request a quote','Demander un devis'),close=t('Close','Fermer'),service=t('Services','Services'),title=canada?canadaTitle(fr)+' | DYES.CA':entry?entry[1]+' | DYES.CA':t('Custom Garment Dyeing & Dye Kits in Canada | DYES.CA','Teinture de vêtements et trousses au Canada | DYES.CA')
const description=canada?canadaDescription(fr):entry?entry[2]:t('Plan custom garment dyeing for your Canadian brand. Compare T-shirt and hoodie colours, request a sample or quote a production run by city.','Préparez une série de t-shirts ou de chandails pour votre marque au Canada. Comparez les teintes et demandez un échantillon ou un devis par ville.')
const cityLink=`<a href="${url(7,fr)}">${t('Quotes by city','Devis par ville')}</a>`
const nav=`<div class="drop"><button class="nav-services" aria-expanded="false" aria-controls="list">${service}${icon('down')}</button><div id="list" hidden>${offers.map(([id,n],i)=>`<a href="${url(i,fr)}">${n} ${icon('up')}</a>`).join('')}${cityLink}</div></div><a href="${i>0?url(0,fr):''}#studio">${studio}</a><a href="#process">${canada?t('Choose a service','Choisir un service'):how}</a><a href="#faq">FAQ</a>`
const change=`<a class="language" href="${url(i,!fr)}" lang="${t('fr','en')}" aria-label="${t('Français','English')}">${icon('globe')}${t('FR','EN')}</a>`
const cta=`<a class="btn dark" href="#quote">${quote} ${icon('up')}</a>`
const dots=count=>colours.slice(0,count).map(([hex,en,frname])=>`<button type="button" data-hex="${hex}" style="--swatch:${hex}" aria-label="${t(en,frname)}" title="${t(en,frname)}" aria-pressed="${hex===colours[0][0]}"></button>`).join('')
const steps=t([
 ['Share your brief','Choose a garment, colour and finish. Tell us how many pieces you need and whether you have blanks ready to dye.'],
 ['Review the quote','We check fabric compatibility and batch size, then outline costs, sampling options and timing for your approval.'],
 ['Approve the colour','Review a physical sample on your fabric before committing to the full run. We confirm production and delivery details with you.']
],[
 ['Décrivez le projet','Choisissez un article, une couleur et un fini. Indiquez la quantité et si vous fournissez les vêtements à teindre.'],
 ['Examinez le devis','Nous vérifions le tissu et la taille du lot avant de préciser les coûts, les options d’échantillonnage et les délais.'],
 ['Approuvez la couleur','Évaluez un échantillon physique sur votre tissu avant de lancer la série. Nous confirmons avec vous la production et la livraison.']
])
const qa=t([
 ['What is the minimum order?','Batch size depends on the dry weight of the garments, the fabric and the number of colours. Send your quantity per shade so we can check the minimum for your run.'],
 ['Can you match a Pantone colour?','Include the code and Pantone library in your request, or tell us if you have a physical swatch. We use it as a target and agree on a dyed sample before production.'],
 ['Can I supply my own blanks?','Yes, subject to a fabric review. Share the fibre content, fabric weight and any finishes or trims. Cotton prepared for dyeing is a useful starting point. Polyester stitching may stay its original colour.'],
 ['How much does garment dyeing cost?','We quote by project. Garment weight, colour count, finish, sampling, sourcing and freight all affect the price. Include the delivery city and requested date so we can check timing too.'],
 ['Can I have one piece re-dyed?','Use Clothing restoration under Services. Tell us the current colour and care label details so we can review the piece before you send it.']
],[
 ['Quelle est la commande minimale ?','Le minimum dépend du poids à sec des articles, du tissu et du nombre de teintes. Indiquez la quantité par couleur pour vérifier la taille du lot.'],
 ['Pouvez-vous reproduire une couleur Pantone ?','Précisez le code et le nuancier Pantone ou indiquez si vous avez un échantillon physique. Nous convenons de la teinte sur un échantillon teint avant la production.'],
 ['Puis-je fournir mes vêtements ?','Oui, après vérification du tissu. Indiquez les fibres, le grammage, les traitements et les garnitures. Le coton préparé pour la teinture est un bon point de départ. Les coutures en polyester peuvent conserver leur couleur.'],
 ['Combien coûte la teinture ?','Le prix dépend du poids, du nombre de couleurs, du fini, des échantillons, de l’approvisionnement et du transport. Indiquez la ville et la date souhaitée pour vérifier les délais.'],
 ['Puis-je faire reteindre un seul vêtement ?','Choisissez Restauration de vêtements dans les services. Indiquez la couleur et les renseignements sur l’étiquette pour une évaluation avant l’envoi.']
])
const studioSection=`<section class="section wrap" id="studio"><div class="section-head"><h2>${studio}</h2><p>${t('Choose a garment. Try a colour. Compare finishes.','Choisissez un article, essayez une couleur et comparez les finis.')}</p></div>
<div class="workbench">
<div class="stage"><div class="frames"><figure><canvas width="627" height="627" id="garment" role="img"></canvas><figcaption id="caption" aria-live="polite"></figcaption></figure><figure hidden><canvas id="previous" width="627" height="627"></canvas><figcaption></figcaption></figure></div>
<div class="compare-actions"><button class="compare" aria-pressed="false"></button><button id="swap" hidden>${t('Swap','Inverser')} ⇄</button></div></div>
<div class="controls">
<h3>01 <strong>${t('Garment','Article')}</strong></h3>
<div class="segments items">${offers[0][3].slice(0,4).map((n,i)=>`<button data-item="${i}"><img width="60" height="50" src="/media/item${i}.webp" alt="">${n}</button>`).join('')}</div>
<h3>02 <strong>${t('Colour','Couleur')}</strong><small data-shade></small></h3>
<div class="swatches">${dots(12)}</div>
<div class="custom"><div class="pick"><input type="color" id="picker" aria-label="${t('Choose colour','Choisir la couleur')}"><input id="hex" maxlength="7" pattern="#?[A-Fa-f0-9]{6}" required aria-label="HEX" spellcheck="false"></div>
<button class="upload" aria-describedby="private">${icon('upload')}${t('Pick from image','Extraire d’une image')}</button><input id="art" type="file" accept="image/jpeg,image/png,image/webp" hidden></div>
<p id="private" class="hint">${t("Extract colours from a logo or photo on this device.","Extrayez les couleurs d’un logo ou d’une photo sur cet appareil.")}</p><div class="swatches" id="extracted"></div><div id="status" role="status"></div>
<h3>03 <strong>${t('Finish','Fini')}</strong></h3>
<div class="segments">${finishes(fr).map((n,i)=>`<button data-finish="${i}">${n}</button>`).join('')}</div>
<p class="hint" id="effect"></p>
<div class="next"><label>${t('Quantity','Quantité')}<input type="number" min="1" max="1000000" id="qty" required value="100"></label><button class="btn blue" id="request">${quote}${icon('up')}</button></div></div></div></section>
`
const homepage=`<section class="hero"><div class="wrap">
<div class="intro"><div class="kicker">${icon('leaf')}${t('Custom garment dyeing','Teinture de vêtements sur mesure')}</div>
<h1>${t('Your colour.','Votre couleur.')} <em>${t('Your collection.','Votre collection.')}</em></h1>
<p>${t('We custom dye T-shirts, hoodies and more for Canadian brands, print shops and merch teams.','Nous teignons t-shirts, chandails et accessoires pour les marques et les ateliers de sérigraphie du Canada.')}</p>
<div class="ctas"><a class="btn blue" href="#studio">${icon('palette')}${t('Open Colour Studio','Studio couleur')}</a>${cta}</div></div>
<div class="hero-art"><template id="stack-option"><div class="stack"><img id="stack" fetchpriority="high" src="/media/stack.webp" width="1536" height="1024" alt="${t('Stack of five garment-dyed cotton T-shirts','Pile de cinq t-shirts en coton teints')}"><canvas hidden id="dyed"></canvas></div></template>
<div class="try"><div class="swatches">${dots(5)}</div><div class="tone" aria-live="polite"><b data-shade>${colours[0][fr?2:1]}</b><span data-code>#234EC6</span></div></div></div>
<div class="gallery-strip">${[4,1,0,6,2].map(k=>k===0
 ? `<a href="#studio" aria-label="${studio}"><canvas id="live-item" width="627" height="627" aria-hidden="true"></canvas></a>`
 : `<a href="${url(k,fr)}" aria-label="${offers[k][1]}"><img width="490" height="360" src="/media/offer${k-1}.webp" alt="${content(fr)[k][4]}"></a>`).join('')}</div>
</div></section>
<div class="wrap">${finder(fr,icon)}</div>
${studioSection}
<section id="process" class="section"><div class="wrap"><h2>${how}</h2><div class="columns">${steps.map(([h,p],i)=>`<article><span>0${i+1}</span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div><div class="ctas project-actions">${cta}${cityLink}</div></div></section>
<section id="services" class="section wrap"><div class="section-head"><h2>${t('More dye services','Autres services')}</h2><a class="all-garments" href="${url(0,fr)}">${offers[0][1]} ${icon('up')}</a></div><div class="cards">${offers.slice(1).map(([id,name,desc])=>`<a href="${url(offers.findIndex(x=>x[0]===id),fr)}"><img loading="lazy" width="490" height="360" src="/media/offer${offers.findIndex(x=>x[0]===id)-1}.webp" alt="${t(["Jars of textile pigments","Faded and dark denim","Flasks of liquid colour","Tie-dyed cotton","Marigold petals and dyed fabric","Wavy copper hair"][offers.findIndex(x=>x[0]===id)-1],["Pots de pigments textiles","Denim délavé et foncé","Fioles de colorant liquide","Coton teint sur nœuds","Soucis et tissu teint","Cheveux cuivrés ondulés"][offers.findIndex(x=>x[0]===id)-1])}"><h3>${name}${icon('up')}</h3><p>${desc}</p></a>`).join('')}</div></section>
<section id="faq" class="wrap section"><h2>FAQ</h2><div>${qa.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
`
return `<!doctype html><html lang="${lang}-CA"><head><meta charset="utf-8"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="viewport" content="width=device-width,initial-scale=1">${meta(i,fr,title,description)}<link rel="icon" href="/media/studio-icon.svg"><link rel="preload" href="/media/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/design.css"><script type="module" src="/site.mjs"></script></head>
<body id="home" data-look="5" data-service="${i}"><header><div class="wrap bar">${logo}<nav id="nav">${nav}</nav><div class="actions">${change}${cta}<button class="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon('menu')}</button></div></div></header>
<main>
${canada?canadaPage(fr,icon):entry?serviceView(i,fr,studioSection,cta,icon):homepage}
</main><footer><div class="wrap">${logo}<a href="${i>=0?url(-1,fr):''}#services">${service}</a><a href="${i>0?url(0,fr):''}#studio">${studio}</a>${cityLink}${change}${cta}</div></footer>
<datalist id="cities"></datalist>
<dialog aria-labelledby="qtitle"><div class="sheet"><header><div>${logo}${change}</div><button aria-label="${close}" class="close">${icon('close')}</button></header>
<h2 id="qtitle">${quote}</h2>
<form id="brief" method="post"><input type="hidden" name="source" value="${entry?entry[0]:'DYES.CA'}"><label>${t('Service','Service')}<select name="service">${options(offers.map(x=>x[1]))}</select></label>
<div class="offer" hidden><div class="crop"><img alt=""></div><p></p></div>
<div class="swatches" id="shades" hidden>${['#af5125','#703c25','#382622','#722035','#d7a957'].map((hex,i)=>`<button data-hair="${i}" type="button" aria-label="${offers[6][3][i]}" title="${offers[6][3][i]}" style="--swatch:${hex}"></button>`).join('')}</div>
<div class="pair"><label><span id="type"></span><select name="product"></select></label><label><span id="units"></span><input type="number" min="1" max="1000000" name="quantity" required></label></div>
<div id="specific" class="plan-inputs" hidden></div><div id="spec"><div class="pair"><label>${t('Target colour','Couleur cible')}<div class="target"><input type="color" id="qpick" aria-label="${t('Colour picker','Sélecteur de couleur')}"><input aria-label="${t('Target HEX colour','Couleur HEX cible')}" name="colour" placeholder="#234EC6" maxlength="7" pattern="#?[A-Fa-f0-9]{6}"></div></label>
<label>${t('Finish','Fini')}<select name="finish">${options(finishes(fr))}</select></label></div>
<label>${t('Colour reference (optional)','Référence de couleur (facultatif)')}<input name="reference" maxlength="100" placeholder="${t('Pantone code, swatch or colour name','Code Pantone, échantillon ou nuance')}"></label>
<div class="pair"><label>${t('Undyed garments','Articles non teints')}<select name="sourcing">${options(sourcing(fr))}</select></label>
<label>${t('Size breakdown','Répartition des tailles')}<input name="sizes" maxlength="150" placeholder="${t('25 S, 50 M, 25 L','25 P, 50 M, 25 G')}"></label></div>
<label class="check"><input name="sample" type="checkbox">${t('Include a pre-production sample in the quote','Inclure un échantillon de préproduction dans le devis')}</label></div>
<label>${t('Project details','Détails du projet')}<small id="help"></small><textarea maxlength="1800" name="notes" rows="3"></textarea></label>
<div class="pair"><label>${t('City & province or territory','Ville et province ou territoire')}<input name="city" list="cities" placeholder="${t('e.g. Toronto, ON','Ex. Québec, QC')}" maxlength="100" autocomplete="address-level2"></label><label>${t('Preferred date','Date souhaitée')}<input type="date" name="date"></label></div>
<div class="pair"><label>${t('Name','Nom')} *<input required name="customer" pattern=".*\\S.*" maxlength="100" autocomplete="name"></label><label>${t('Company','Entreprise')}<input name="company" maxlength="120" autocomplete="organization"></label></div>
<label>${t('Email','Courriel')} *<input name="email" type="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="200" autocomplete="email" required></label>
<button class="btn blue">${t('Review request','Vérifier la demande')}${icon('right')}</button></form>
<form id="review" method="post" action="${endpoint}" hidden><dl></dl><p class="notice"></p><p id="error" role="alert"></p><div class="ctas"><button type="button" id="edit" class="btn">${t('Edit','Modifier')}</button><button type="submit" id="send" class="btn blue"></button></div></form>
<div id="done" hidden><p role="status"></p><div class="ctas"><button class="btn blue" id="save">${t('Save a copy','Enregistrer')}</button><button class="btn close">${close}</button></div></div>
</div></dialog>
<noscript>${t('Enable JavaScript to preview colours and prepare your quote.','Activez JavaScript pour essayer les couleurs et préparer votre devis.')}</noscript>
</body></html>`
}
// Use the exact outlined D from Studio Poster at favicon size.
const initial=readFileSync('public/media/brand-5.svg','utf8').match(/<path [^>]+fill="#de4325"\/>/)[0]
writeFileSync('public/media/studio-icon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 0 86 86"><rect x="-7" width="86" height="86" rx="19" fill="#ffefcf"/>${initial}</svg>`)
const pages=[]
for(let i=-1;i<=7;i++)for(const fr of [false,true]){
 const route=url(i,fr)
 mkdirSync('public'+route,{recursive:true})
 writeFileSync('public'+route+'index.html',page(fr,i))
 pages.push('https://dyes.ca'+route)
}
writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(link=>'<url><loc>'+link+'</loc></url>').join('\n')}
</urlset>`)
writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nSitemap: https://dyes.ca/sitemap.xml\n')
