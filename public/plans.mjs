import {catalogue} from './data.mjs'
export const filters=['none','saturate(.55) brightness(.68)','saturate(.26) brightness(.42)','hue-rotate(-40deg) saturate(.85) brightness(.83)','hue-rotate(18deg) saturate(.75) brightness(1.5)']
export const hairColours=['#af5125','#703c25','#382622','#722035','#d7a957']
export const initialQty=[100,1,1,25,30,1,12]
export function attributes(i,fr){
 const t=(a,b)=>fr?b:a
 const fibre=['fibre',t('Main fibre','Fibre principale'),t(['Cotton','Linen','Wool','Silk','Blend or unknown'],['Coton','Lin','Laine','Soie','Mélange ou inconnu'])]
 return [
 [],
 [fibre,['pieces',t('Pieces per batch','Articles par lot'),6],['grams',t('Dry grams per piece','Poids à sec par article (g)'),200],['tone',t('Colour depth','Intensité'),t(['Light','Medium','Deep'],['Pâle','Moyenne','Foncée']),1]],
 [fibre,['wear',t('Condition','État'),t(['Even fading','Local stains','Worn or thin areas'],['Décoloration uniforme','Taches localisées','Zones usées'])],['base',t('Current colour','Couleur actuelle'),t(['Faded black','Light','Medium','Dark'],['Noir délavé','Claire','Moyenne','Foncée'])]],
 [['cadence',t('Delivery schedule','Livraisons'),t(['One time','Monthly','Quarterly','Twice a year'],['Une seule fois','Chaque mois','Chaque trimestre','Deux fois par an']),1],['docs',t('Documents','Documents'),t(['Technical data sheet','Safety data sheet','Both sheets','Other requirements'],['Fiche technique','Fiche de données de sécurité','Les deux fiches','Autres exigences'])]],
 [['sessions',t('Sessions','Séances'),1],['seats',t('People per table','Personnes par table'),6],['shirts',t('T-shirts','T-shirts'),t(['Include shirts','We bring our own'],['Inclure les t-shirts','Nous fournissons les nôtres'])],['each',t('Shirts per person','T-shirts par personne'),1]],
 [fibre,['plants',t('Palette','Palette'),t(['Indigo blue','Marigold yellow','Madder red','All three colours'],['Bleu indigo','Jaune souci','Rouge garance','Les trois couleurs'])],['trials',t('Tests per colour','Essais par couleur'),2]],
 [['compareShade',t('Compare with','Comparer avec'),catalogue(fr)[6][3],2],['format',t('Salon product','Produit pour salon'),t(['Permanent colour','Demi-permanent colour','Direct dye','Toner'],['Coloration permanente','Coloration demi-permanente','Coloration directe','Tonifiant'])]]
 ][i]
}
export function extraFields(i,fr,values={}){
 return attributes(i,fr).map(([key,label,options,d=0])=>{
  const select=Array.isArray(options)
  const ctrl=select?'<select name="'+key+'">'+options.map((o,n)=>'<option value="'+n+'" '+(n===d?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<input name="'+key+'" type="number" required min="1" max="1000000" value="'+options+'">'
  return '<label>'+label+ctrl+'</label>'
 }).join('')
}
export function extras(i,fr,v){
 return attributes(i,fr).map(([key,label,options])=>[label,Array.isArray(options)?options[v[key]]:v[key]])
}
export function result(i,fr,v){
 const t=(a,b)=>fr?b:a
 const n=x=>Number(x).toLocaleString(fr?'fr-CA':'en-CA')
 const q=+v.quantity,p=+v.product
 if(i===1)return [n(v.pieces*v.grams/1000)+' kg',t('Dry fabric per batch. Kit coverage depends on fibre and colour depth.','Poids à sec du lot. La capacité de la trousse dépend des fibres et de l’intensité.')]
 if(i===2){
  if(+v.wear===2)return [t('Check the fabric first','Vérifier le tissu'),t('Describe thin areas and any repairs before considering a dye bath.','Décrivez les zones fragiles et les réparations avant d’envisager une reteinture.')]
  if(+v.wear===1)return [t('Stain review','Examen des taches'),t('Tell us what caused the marks. A darker shade may leave them visible.','Précisez la cause des taches. Elles peuvent rester visibles après la teinture.')]
  if(+v.fibre>=2)return [t('Fibre review','Examen des fibres'),t('Include the full care label and lining composition for review.','Précisez les consignes d’entretien et la composition de la doublure.')]
  if(p===2||+v.base>1)return [t('Compare both shades','Comparer les deux teintes'),t('Specify the current and target shades so we can assess the colour change.','Précisez la teinte actuelle et la teinte souhaitée pour évaluer le changement.')]
  return [t('Refresh candidate','Reteinture à évaluer'),t('Even fading is worth assessing. Wait for approval before mailing.','La décoloration uniforme mérite une évaluation. Attendez notre accord avant tout envoi.')]
 }
 if(i===3){
  const runs=[1,12,4,2][v.cadence]
  return [n(q*runs)+(runs===1?' kg':t(' kg / year',' kg / an')),n(runs)+' × '+n(q)+' kg · '+t('Estimated purchase volume','Volume d’achat estimé')]
 }
 if(i===4){
  const peak=Math.ceil(q/v.sessions),tables=Math.ceil(peak/v.seats),shirts=q*v.each
  const tableCount=n(tables)+(tables===1?' table':' tables')
  const session=v.sessions>1?t(' per session',' par séance'):''
  const stock=n(shirts)+(shirts===1?t(' shirt',' t-shirt'):t(' shirts',' t-shirts'))
  const supply=+v.shirts?t('Your group supplies the shirts.','Votre groupe fournit les articles.'):t('Include in the quote.','À inclure dans le devis.')
  return [tableCount+session,stock+' · '+supply+(v.sessions>1?t(' Assumes evenly divided groups.',' Suppose des groupes de taille égale.'):'')]
 }
 if(i===5)return [n((+v.plants===3?3:1)*v.trials+1)+t(' swatches',' échantillons'),t('Includes one undyed reference for this fabric.','Comprend un témoin non teint de ce tissu.')]
 if(i===6)return [catalogue(fr)[6][3][p],t('Selected shade for the salon quote','Nuance retenue pour le devis du salon')]
}
export function validOptions(i,v){
 if(i===4&&+v.sessions>+v.quantity)return false
 return attributes(i,false).every(([k,,opt])=>typeof v?.[k]==='string'&&(Array.isArray(opt)?/^\d$/.test(v[k])&&opt[v[k]]!==undefined:/^[1-9]\d{0,6}$/.test(v[k])&&+v[k]<=1000000))
}
