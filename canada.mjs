import {destinations} from './public/destinations.mjs'
import {url,content} from './content.mjs'

export const canadaTitle=fr=>fr?'Devis de teinture par ville au Canada':'Dyeing Quotes by Canadian City'
export const canadaDescription=fr=>fr?'Préparez un devis pour la teinture de vêtements, la restauration ou les trousses. Choisissez votre ville au Canada et indiquez la date de livraison souhaitée.':'Choose a Canadian city and plan a quote for garment dyeing, mail-in restoration, dye kits or supplies. Include your project size and preferred delivery date.'

// These are sample briefs, never presented as completed projects or prices.
const decisions=[
 ['Dye a collection','Teindre une collection',
 'What affects a garment dyeing quote?','De quoi dépend le prix de la teinture de vêtements ?',
 'List the number of pieces per colour, fibre content and who supplies the blanks. Ask for a sample and production costs separately if you need approval before the full run.',
 'Précisez le nombre d’articles par couleur, les fibres et qui fournit les vêtements. Pour faire approuver la couleur avant la production, demandez un prix distinct pour l’échantillon.',
 'Toronto, ON · 120 cotton tees, 80 navy and 40 pine. Quote one sample per shade and delivery to our printer.',
 'Toronto, ON · 120 t-shirts en coton, 80 marine et 40 vert pin. Chiffrer un échantillon par teinte et la livraison à notre atelier de sérigraphie.'],
 ['Dye fabric yourself','Teindre du tissu soi-même',
 'Should I request a kit or a refill?','Faut-il une trousse ou une recharge ?',
 'For a first batch, request a starter kit and list the tools you own. For a repeat colour, give the previous kit reference and dry fabric weight so we can check refill options.',
 'Pour un premier lot, demandez une trousse de départ et indiquez les outils que vous avez. Pour reproduire une couleur, donnez la référence de la trousse et le poids du tissu sec.',
 'Vancouver, BC · Six linen napkins at 100 g each. Compare a starter kit and a refill for a 600 g batch.',
 'Vancouver, BC · Six serviettes en lin de 100 g chacune. Comparer une trousse de départ et une recharge pour un lot de 600 g.'],
 ['Refresh faded clothing','Raviver un vêtement délavé',
 'Can I mail in one garment?','Puis-je envoyer un seul vêtement ?',
 'You can request an assessment for one piece. Describe the fibre label, original shade and any stains. Wait for acceptance, return costs and mailing instructions before sending it.',
 'Vous pouvez demander une évaluation pour un seul article. Précisez les fibres, la couleur d’origine et les taches éventuelles. Attendez notre accord, les frais de retour et les consignes avant l’envoi.',
 'Montréal, QC · One faded black cotton jacket. Can the stitching stay as it is? Please include return shipping.',
 'Montréal, QC · Une veste noire en coton délavé. Les coutures peuvent-elles rester telles quelles ? Inclure les frais de retour.'],
 ['Source dyes in bulk','Acheter des colorants en gros',
 'How do I compare a trial with repeat supply?','Comment comparer un essai et un approvisionnement régulier ?',
 'Separate the trial amount from the recurring volume. Specify the substrate, target shade, kilograms per shipment and documents your purchasing team needs.',
 'Distinguez la quantité d’essai du volume récurrent. Indiquez le support, la teinte, les kilogrammes par envoi et les documents exigés par votre service des achats.',
 'Winnipeg, MB · Quote a 2 kg textile trial and a separate 25 kg monthly order if approved. Include available technical sheets.',
 'Winnipeg, MB · Chiffrer un essai textile de 2 kg et, après approbation, une commande mensuelle de 25 kg. Joindre les fiches techniques disponibles.'],
 ['Plan a tie-dye event','Organiser une activité de tie-dye',
 'How should I size a group order?','Comment estimer les besoins d’un groupe ?',
 'Give total attendance and the number of sessions. Request shirts by size or say you are bringing your own. Use the date you need supplies on site, ahead of the event.',
 'Indiquez le nombre total de participants et le nombre de séances. Précisez les tailles des t-shirts ou dites si vous les fournissez. Choisissez la date à laquelle le matériel doit arriver avant l’activité.',
 'Halifax, NS · 48 students in two groups of 24. Four tables of six per session. We supply the shirts.',
 'Halifax, NS · 48 élèves en deux groupes de 24. Quatre tables de six par séance. Nous fournissons les t-shirts.'],
 ['Compare plant colours','Comparer des teintures végétales',
 'How many botanical swatches should I plan?','Combien d’échantillons de teinture végétale prévoir ?',
 'Multiply the number of colours by the trials per colour and the number of fabrics. Keep an untreated piece of each fabric for comparison and list its weight separately.',
 'Multipliez le nombre de couleurs par le nombre d’essais par couleur et par le nombre de tissus. Gardez un morceau non teint de chaque tissu et notez son poids séparément.',
 'Calgary, AB · Three colours, two trials each on cotton and linen. We need supplies for 12 dyed swatches and two undyed references.',
 'Calgary, AB · Trois couleurs, deux essais par couleur sur coton et sur lin. Prévoir le matériel pour 12 échantillons teints et deux témoins non teints.'],
 ['Order colour for a salon','Commander pour un salon',
 'Can I request a salon supply quote by shade?','Puis-je demander un devis par nuance pour mon salon ?',
 'Choose the closest shade and product format, then list the professional line, shade codes, pack sizes and units per code. We check product availability for your order.',
 'Choisissez la nuance la plus proche et le type de produit. Précisez la gamme professionnelle, les codes, les formats et la quantité par code. Nous vérifions la disponibilité des produits.',
 'Ottawa, ON · Quote 12 units of permanent colour for a salon, eight copper and four chestnut. Confirm pack sizes.',
 'Ottawa, ON · Chiffrer 12 unités de coloration permanente pour un salon, huit cuivrées et quatre châtain. Préciser les formats.']
]
export function projectGuide(i,fr,icon){
 const [q,a,example]=[2,4,6].map(k=>decisions[i][k+Number(fr)])
 return `<section class="brief-guide"><div class="wrap"><div><h2>${q}</h2><p>${a}</p></div>
 <div class="brief-example"><b>${fr?'Exemple de demande':'Example request'}</b><p>${example}</p>
 <a href="${url(7,fr)}#plan-${i}">${fr?'Préparer un devis par ville':'Plan a quote by city'} ${icon('right')}</a></div></div></section>`
}
export function finder(fr,icon){
 const products=content(fr)
 return `<div class="finder"><label for="goal">${fr?'Votre projet':'What are you planning?'}</label>
 <select id="goal">${decisions.map((d,k)=>`<option value="${k}">${d[+fr]}</option>`).join('')}</select>
 <a id="goal-link" href="${url(0,fr)}"><span>${products[0][0]}</span>${icon('right')}</a></div>`
}
export function canadaPage(fr,icon){
 const t=(a,b)=>fr?b:a,services=content(fr)
 const questions=[
  [t('What if my community is missing?','Ma localité ne figure pas dans la liste. Que faire ?'),t('Enter your community and province or territory in the city field. Include any special delivery arrangements in the project notes. We check the destination before confirming a quote.','Saisissez la localité et la province ou le territoire dans le champ de la ville. Précisez toute contrainte de livraison dans les notes. Nous vérifions la destination avant de confirmer le devis.')],
  [t('Can I arrange a local drop-off?','Puis-je déposer mes vêtements sur place ?'),t('The cities here are delivery destinations for quote requests. Wait for written instructions before dropping off or mailing garments. For restoration, ask about return shipping too.','Les villes proposées sont des destinations à préciser dans votre demande. Attendez les consignes écrites avant de déposer ou d’expédier des vêtements. Pour une restauration, demandez aussi les frais de retour.')],
  [t('How do I request delivery to two cities?','Comment demander une livraison dans deux villes ?'),t('Enter one destination and give quantities for each city in the notes. For example, a run of 150 hoodies might need 100 sent to Ottawa, ON and 50 to Gatineau, QC. Ask for separate freight costs.','Inscrivez une destination, puis répartissez les quantités dans les notes. Pour 150 chandails, vous pourriez en demander 100 à Ottawa (ON) et 50 à Gatineau (QC). Demandez les frais de transport pour chaque envoi.')],
  [t('When should I ask for delivery?','Quelle date de livraison indiquer ?'),t('Use the date the order needs to arrive. For garment dyeing, also mention when blanks will be ready, who approves samples and whether a print shop needs the finished pieces first.','Indiquez la date à laquelle la commande doit arriver. Pour la teinture de vêtements, précisez quand les articles seront prêts, qui approuve les échantillons et si un atelier d’impression doit recevoir le lot en premier.')]
 ]
 return `<section class="canada-hero">${services.map((_,i)=>`<span id="plan-${i}" class="project-anchor"></span>`).join('')}<div class="wrap">
 <div class="canada-copy"><div class="crumb"><a href="${url(-1,fr)}">${t('Home','Accueil')}</a> / Canada</div>
 <h1>${t('Dyeing quotes','Devis de teinture')} <em>${t('by city.','par ville.')}</em></h1>
 <p>${t('Tell us where in Canada you need your order. We’ll check availability, delivery costs and timing for your project before you commit.','Indiquez où vous souhaitez recevoir votre commande au Canada. Nous vérifierons la disponibilité, les frais et les délais de livraison avant tout engagement.')}</p>
 <div class="dye-arches" aria-hidden="true">${['stack','offer0','offer4'].map(img=>`<img src="/media/${img}.webp" alt="">`).join('')}</div></div>
 <form id="canada-quote" method="post">
 <label>${t('Service','Service')}<select id="project">${services.map(([name],k)=>`<option value="${k}">${name}</option>`).join('')}</select></label>
 <label>${t('City and province or territory','Ville et province ou territoire')}<input id="destination" list="cities" maxlength="100" autocomplete="off" placeholder="${t('e.g. Calgary, AB','Ex. Montréal, QC')}"></label>
 <a href="#cities-list">${t('Browse by province or territory','Parcourir par province ou territoire')} ↓</a>
 <div class="packing" aria-live="polite"><b>${t('What to include','À préciser')}</b>${services.map((_,k)=>`<p data-plan="${k}"${k?' hidden':''}>${decisions[k][4+Number(fr)]}</p>`).join('')}</div>
 <button class="btn blue">${t('Start a quote','Préparer un devis')}${icon('right')}</button>
 </form></div></section>
 <section class="section wrap destinations" id="cities-list"><h2>${t('Choose a destination','Choisissez une destination')}</h2>
 <p>${t('Select a city to fill in your request, or enter another community above. Wait for instructions before mailing or dropping off garments.','Choisissez une ville ou entrez une autre localité dans le formulaire. Attendez notre accord avant tout déplacement ou envoi.')}</p>
 <label class="city-filter">${t('Filter destinations','Filtrer les destinations')}<input type="search" id="city-filter" maxlength="100" autocomplete="off" placeholder="${t('City, province or territory','Ville, province ou territoire')}"></label>
 <p role="status" id="city-count"></p>
 <div class="region-list">${destinations(fr).map(({code,region,cities})=>`<details data-region="${code}"><summary>${region}</summary><div>${cities.map(city=>`<button type="button" data-city="${city}, ${code}">${city}</button>`).join('')}</div></details>`).join('')}</div></section>
 <section id="process" class="wrap section project-menu"><h2>${t('Which service fits your project?','Quel service choisir ?')}</h2>
 ${services.map(([name],i)=>`<a href="${url(i,fr)}"><b>${decisions[i][+fr]}</b><span>${name} ${icon('right')}</span></a>`).join('')}</section>
 <section id="faq" class="wrap section"><h2>${t('Delivery questions','Questions sur la livraison')}</h2><div>${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`
}
