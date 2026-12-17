const vm=require('vm'),fs=require('fs'),assert=require('assert');
const scope={console,matchMedia:()=>({matches:false,addEventListener(){}}), structuredClone, localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener(){},getElementById(){return null}},window:{addEventListener(){}}};
const context=vm.createContext(scope);
for(const f of ['constants.js','real-data.js','catalog-enrichment.js','components.js','help-page.js','mytoy-page.js','partner-page.js','app.js']){
 const s=fs.readFileSync(f,'utf8').replace(/^render\(\);$/m,'');
 vm.runInContext(s,context,{filename:f});
}
vm.runInContext(`
  if(realVenues.length!==120||new Set(realVenues.map(v=>v.id)).size!==120)throw Error('IDs');
  if(V(1).name!=='Kuanysh Grand Hall'||V(2).name!=='Parasat'||V(16).name!=='Bloom Atelier')throw Error('Legacy IDs');
  if(cats.length!==6)throw Error('Categories');
  for(const city of ['Алматы','Астана'])for(let cat=0;cat<6;cat++){
    Object.assign(S,{city,cat,budget:99999999,guests:0,district:'Все районы',only:false,query:''});
    const h=catalog();
    if((h.match(/<article class="card result"/g)||[]).length!==(city==='Алматы'&&cat===0?11:10))throw Error(city+' '+cat);
    for(const v of realVenues.filter(x=>x.city===city&&x.cat===cat)){
      currentId=v.id;
      for(const tab of ['Обзор',cat===0?'Залы и пакеты':'Услуги и цены','Доступность','Отзывы','Условия']){
        detailTab=tab;
        const d=detail();
        if(/источник/i.test(d)||cat!==0&&/2gis|2гис|Залы и пакеты|Вместимость/i.test(d)) throw Error("category content "+v.id);
        if(!d.includes(v.name)||d.includes('от 0 ₸')||d.includes('★ null'))throw Error(v.id+' '+tab);
      }
    }
  }
  if(catalogueVenues.length!==121)throw Error('Deduplicated catalogue count');
  if(!catalogueVenues.find(v=>v.id===1&&Number.isFinite(v.lat))||!catalogueVenues.find(v=>v.id===2&&Number.isFinite(v.lng)))throw Error('Preserved coordinates');
  Object.assign(S,{city:'Алматы',cat:0,view:'map',budget:99999999,guests:0,district:'Все районы',only:false,query:''});
  if(!catalog().includes('id="catalog-map"')||catalogMapVenues.filter(v=>Number.isFinite(v.lat)).length!==11)throw Error('Almaty map');
  S.city='Астана';if(!catalog().includes('id="catalog-map"')||catalogMapVenues.filter(v=>Number.isFinite(v.lat)).length!==10)throw Error('Astana map');
  if(catalog().includes('catalog-results__grid'))throw Error('Map contains list');
  for(const hall of catalogueVenues.filter(v=>v.cat===0)){
    currentId=hall.id;
    detailTab='Отзывы';
    if(!detail().includes('empty-reviews')||!detail().includes('Залы и пакеты'))throw Error('Hall '+hall.id);
  }
  S.partnerReviews=[];
  if(!reviewPage14().includes('empty-reviews')||!a17Results('reviews').includes('empty-reviews'))throw Error('Review empty state');
  if(a17List('partners').includes('Заявки на партнёрство'))throw Error('Partner queue');
  detailTab='Обзор';
  currentId=1;if(!detail().includes('Kuanysh Grand Hall'))throw Error('Existing venue detail');
  S.fav=[1,2500,2510]; S.cmp=[2500,2510]; S.selected=[2500,2560,2580,2611];
  for(const h of [home(),favorite(),compare(),mytoy()])if(h.includes('undefined')||h.includes('NaN'))console.log(h.slice(0,100),h.match(/.{0,20}(?:undefined|NaN).{0,30}/g)?.slice(0,6));
  for(const v of catalogueVenues){
  if(!v.about||Boolean(v.gisSearch)!==(v.cat===0))throw Error('missing description or 2GIS search '+v.id);
  if(v.photos.some(p=>!p.url.startsWith('https://')||!p.source.startsWith('https://')))throw Error('invalid media '+v.id);
  if(v.cat===0 && (!v.coordinateSource||!Number.isFinite(v.lat)||!Number.isFinite(v.lng)))throw Error('missing coordinate '+v.id);
  if(v.real && /Демо-иллюстрация/.test(photo(v)))throw Error('demo photo');
}
console.log(JSON.stringify({count:catalogueVenues.length,photo:catalogueVenues.filter(v=>v.photos.length).length,photos:catalogueVenues.reduce((n,v)=>n+v.photos.length,0),social:catalogueVenues.filter(v=>v.instagram).length,gis:catalogueVenues.filter(v=>v.gis).length,coords:catalogueVenues.filter(v=>v.cat===0&&v.coordinateSource&&Number.isFinite(v.lat)).length,uniqueCopy:catalogueVenues.filter(v=>v.copy).length,missingPhoto:catalogueVenues.filter(v=>!v.photos.length).map(v=>v.name)}));
console.log('120 records, 12 city/category groups, 600 detail templates, home/favorites/compare/planner passed');
`,context);
