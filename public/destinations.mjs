// Canadian quote destinations, not storefronts. See SEARCH-REVIEW.md for scope.
const places = {
 BC: ["Abbotsford","Burnaby","Campbell River","Chilliwack","Coquitlam","Courtenay","Delta","Fort St. John","Kamloops","Kelowna","Langford","Langley","Maple Ridge","Mission","Nanaimo","New Westminster","North Vancouver","Penticton","Port Coquitlam","Port Moody","Prince George","Richmond","Saanich","Surrey","Vancouver","Vernon","Victoria","West Vancouver","Whistler","White Rock"],
 AB: ["Airdrie","Banff","Calgary","Edmonton","Fort McMurray","Grande Prairie","Lethbridge","Lloydminster","Medicine Hat","Red Deer","Rocky View County","Sherwood Park","Spruce Grove","St. Albert","Strathcona County","Wood Buffalo"],
 SK: ["Lloydminster","Moose Jaw","Prince Albert","Regina","Saskatoon","Swift Current","Yorkton"],
 MB: ["Brandon","Steinbach","Thompson","Winnipeg"],
 ON: ["Ajax","Aurora","Barrie","Belleville","Bradford West Gwillimbury","Brampton","Brantford","Burlington","Caledon","Cambridge","Chatham-Kent","Clarington","Cornwall","Georgina","Greater Sudbury","Guelph","Haldimand County","Halton Hills","Hamilton","Innisfil","Kawartha Lakes","Kingston","Kitchener","London","Markham","Milton","Mississauga","New Tecumseth","Newmarket","Niagara Falls","Niagara-on-the-Lake","Norfolk County","North Bay","Oakville","Orillia","Oshawa","Ottawa","Peterborough","Pickering","Quinte West","Richmond Hill","Sarnia","Sault Ste. Marie","St. Catharines","St. Thomas","Stratford","Thunder Bay","Timmins","Toronto","Vaughan","Waterloo","Welland","Whitby","Whitchurch-Stouffville","Windsor","Woodstock"],
 QC: ["Blainville","Brossard","Châteauguay","Dollard-Des Ormeaux","Drummondville","Gatineau","Granby","Joliette","Laval","Longueuil","Lévis","Mascouche","Mirabel","Montréal","Québec","Repentigny","Rimouski","Rouyn-Noranda","Saguenay","Saint-Georges","Saint-Hyacinthe","Saint-Jean-sur-Richelieu","Saint-Jérôme","Shawinigan","Sherbrooke","Terrebonne","Trois-Rivières","Val-d’Or","Victoriaville"],
 NB: ["Bathurst","Dieppe","Edmundston","Fredericton","Miramichi","Moncton","Saint John"],
 NS: ["Cape Breton","Dartmouth","Halifax","New Glasgow","Sydney","Truro"],
 PE: ["Charlottetown","Summerside"],
 NL: ["Conception Bay South","Corner Brook","Happy Valley-Goose Bay","Mount Pearl","St. John's"],
 YT: ["Dawson City","Whitehorse"],
 NT: ["Hay River","Inuvik","Yellowknife"],
 NU: ["Cambridge Bay","Iqaluit","Rankin Inlet"],
}
const regions = {
 BC:['British Columbia','Colombie-Britannique'],AB:['Alberta'],SK:['Saskatchewan'],MB:['Manitoba'],
 ON:['Ontario'],QC:['Quebec','Québec'],NB:['New Brunswick','Nouveau-Brunswick'],
 NS:['Nova Scotia','Nouvelle-Écosse'],PE:['Prince Edward Island','Île-du-Prince-Édouard'],
 NL:['Newfoundland and Labrador','Terre-Neuve-et-Labrador'],YT:['Yukon'],
 NT:['Northwest Territories','Territoires du Nord-Ouest'],NU:['Nunavut']
}
export function destinations(fr){
 return Object.entries(places).map(([code,names])=>({
  code,region:regions[code][+fr]||regions[code][0],
  cities:names.map(name=>name==='Québec'&&!fr?'Québec City':name==='Greater Sudbury'&&fr?'Grand Sudbury':name)
 }))
}
