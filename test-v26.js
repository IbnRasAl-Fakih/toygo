// Catalogue checks: node test-v26.js
const vm=require('vm'),fs=require('fs');
const context=vm.createContext({console,URL,URLSearchParams,structuredClone,navigator:{},history:{},location:{pathname:'/',search:'',protocol:'http:',href:'http://localhost/'},matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener(){},getElementById(){return null},querySelector(){return null}},window:{addEventListener(){}},fileExists:f=>fs.existsSync(f)});
for(const f of ['constants.js','demo-data.js','components.js','help-page.js','mytoy-page.js','partner-page.js','routes.js','quiet.js','i18n.js','app.js'])
  vm.runInContext(fs.readFileSync(f,'utf8').replace(/^(startTranslation|bootRoute|render)\(\);\r?$/gm,''),context,{filename:f});
vm.runInContext(`
  const fail=m=>{throw Error(m)};
  if(new Set(venues.map(v=>v.id)).size!==40||new Set(venues.map(v=>v.slug)).size!==40)fail('IDs or slugs');
  if(cats.length!==6||catSeo.length!==6||new Set(cats.map(c=>c[1])).size!==6)fail('Categories and their icons');
  if(S.date!==''||S.events[0].date!=='')fail('Date must be empty by default');
  for(const v of venues){
    if(v.city!=='Алматы'||!v.about||!v.price||!v.photos.length)fail('Data '+v.id);
    if(v.photos.some(p=>!fileExists(p.url)))fail('Missing picture '+v.id);
    if(v.cat===0&&(!Number.isFinite(v.lat)||!v.cap))fail('Hall '+v.id);
  }
  for(let cat=0;cat<6;cat++){
    Object.assign(S,{cat,budget:0,guests:0,district:'Все районы',only:false,query:'',date:'',view:'list'});
    const h=catalog();
    if((h.match(/<article class="card result"/g)||[]).length!==venues.filter(v=>v.cat===cat).length)fail('Catalogue '+cat);
    if(/Требует подтверждения|Астан/.test(h))fail('Old text in catalogue '+cat);
    for(const v of venues.filter(v=>v.cat===cat))for(const tab of ['Обзор','Цены','Даты','Отзывы','Условия'])for(const date of ['','2027-06-20']){
      currentId=v.id;detailTab=tab;S.date=date;const d=detail();
      if(!d.includes(v.name)||/undefined|NaN|null/.test(d))fail(v.id+' '+tab);
      if((d.match(new RegExp('<h3[^>]*>'+v.resource+'</h3>','g'))||[]).length)fail('Repeated type heading '+v.id);
      if(!d.includes('shareOffer('+v.id+')'))fail('Share '+v.id);
    }
  }
  S.cat=0;S.date='2027-06-20';S.only=true;
  if(catalogMapVenues.length===0)fail('Empty');catalog();
  if(!catalogMapVenues.length||catalogMapVenues.some(v=>offerState(v)!=='AVAILABLE'))fail('Free dates filter');
  S.only=false;S.view='map';if(!catalog().includes('id="catalog-map"'))fail('Map');
  const share=shareData(3);
  if(share.url!=='http://localhost/?offer=alma-vals'||!share.text.includes('Алма Вальс'))fail('Share link '+share.url);
  location.search='?offer=alma-vals';if(readRoute().id!==3)fail('Offer route');
  location.search='';location.pathname='/almaty/banketnye-zaly/alma-vals/';if(readRoute().id!==3)fail('Readable route');
  location.pathname='/almaty/dekor/';if(readRoute().cat!==4)fail('Category route');location.pathname='/';
  S.fav=[1,11];S.cmp=[1,2];S.selected=[1,11,17];
  for(const h of [home(),favorite(),compare(),mytoy(),partnerPage(),helpPage()])if(/undefined|NaN|Астан|Казахстану/.test(h))fail('Page text: '+h.match(/.{0,40}(undefined|NaN|Астан|Казахстану).{0,20}/)[0]);
  // Calm section: nothing festive on any page, own lists, own addresses.
  Object.assign(S,{fav:[1,17],cmp:[1,2],date:'2027-06-20',cat:3,page:'home'});
  if(!home().includes('Ас и поминальные обеды'))fail('No calm entrance on the home page');
  setEvent('Ас');
  if(!quiet()||S.fav.length||S.cmp.length||S.selected.length||S.date||S.cat)fail('Festive lists leaked into the calm section');
  const festive=/Мой той|Топ<|★|[♡♥❤🎉🎊]|праздник|Праздник|свадьб|Свадьб|тамад|Ведущ|Декор|Видео|жених|hero-wedding|mytoy-hero|help-hero|iconbtn--favorite|undefined|NaN/;
  const calmHalls=venues.filter(v=>quietHalls[v.id]);
  const calmPages=()=>({header:header(),footer:footer(),home:home(),catalog:catalog(),favorites:favorite(),compare:compare(),plan:mytoy(),help:helpPage(),leads:clientLeads()});
  const checkCalm=pages=>{for(const [name,h] of Object.entries(pages)){const m=h.match(festive);if(m)fail('Festive in calm '+name+': '+h.slice(Math.max(0,m.index-40),m.index+30));}};
  checkCalm(calmPages());
  for(const v of calmHalls){if(quietHall(v).photos.some(p=>!fileExists(p.url)))fail('Missing calm picture '+v.id);currentId=v.id;for(const tab of ['Обзор','Меню','Даты','Отзывы','Условия'])for(const date of ['','2027-06-20']){detailTab=tab;S.date=date;checkCalm({['detail '+v.id+' '+tab]:detail()});}}
  Object.assign(S,{fav:[1,5],cmp:[1,8],selected:[8],leads:[{id:'T1',listing:1,event:'Свадьба',status:'NEW'},{id:'T2',listing:8,event:'Ас',status:'NEW',guests:90}]});
  checkCalm(calmPages());
  if(clientLeads().includes('T1'))fail('Wedding request shown in the calm section');
  S.quietMenu='own';if(quietOffers().length!==calmHalls.filter(v=>quietHalls[v.id].menus.own).length||V(8).price!==4000)fail('Menu filter');S.quietMenu='any';
  if(!shareData(8).url.endsWith('?offer=tau-samaly&section=as')||!shareData(8).text.includes('поминального обеда'))fail('Calm share link');
  setEvent('Свадьба');if(S.fav.join()!=='1,17'||S.date!=='2027-06-20'||S.cat!==3)fail('Festive lists were not restored');
  location.pathname='/almaty/as/';if(readRoute().page!=='home'||!readRoute().quiet)fail('Calm home route');
  location.pathname='/almaty/as/zaly/';if(readRoute().page!=='catalog'||!readRoute().quiet)fail('Calm catalogue route');
  location.pathname='/almaty/as/tau-samaly/';if(readRoute().id!==8||!readRoute().quiet)fail('Calm hall route');
  location.pathname='/almaty/as/inzhu-saray/';if(readRoute().page!=='catalog')fail('Unsuitable hall in the calm section');location.pathname='/';
  S.role='partner';for(const [p] of pnav){S.page=p;if(/undefined|NaN/.test(workspace()))fail('Partner '+p);}
  S.role='admin';for(const [p] of anav){S.page=p;if(/undefined|NaN/.test(workspace()))fail('Admin '+p);}
  const kkMissing=[...venues.flatMap(v=>[v.resource,v.space,v.about]),...Object.values(perkNames),...cats.map(c=>c[0]),...catSeo.flatMap(c=>[c.h1,c.heading,...c.text]),...offerIncludes.flat()].filter(t=>/[а-яё]/i.test(t)&&!Object.hasOwn(kkText,t)&&!['Лофт','Фото'].includes(t));
  if(kkMissing.length)fail('No Kazakh text: '+kkMissing.join(' | '));
  if(translateText('Дату 20 июня уточнить у партнёра')!=='20 маусым: серіктестен нақтылаңыз'||translateText('Медеуский район, ближе к горам')!=='Медеу ауданы, тауға жақын')fail('Kazakh rules');
  S.role='client';Object.assign(S,{cat:0,page:'catalog',event:'Корпоратив',view:'list',only:false,query:'',extra:{type:'',rating:0,perks:['kids']}});
  if((catalog().match(/card result/g)||[]).length!==3||!catalog().includes('filter-count">1<'))fail('Extra filters');
  Object.assign(S,noFilters(),{event:'Тұсаукесер'});if(catalog().includes('Алма Вальс'))fail('Event filter');
  console.log('40 fictional offers, 6 categories, 400 detail templates, routes, sharing, calm section and all pages passed');
`,context);
