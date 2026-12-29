// Catalogue checks: node test-v26.js
const vm=require('vm'),fs=require('fs');
const context=vm.createContext({console,URL,URLSearchParams,structuredClone,navigator:{},history:{},location:{pathname:'/',search:'',protocol:'http:',href:'http://localhost/'},matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener(){},getElementById(){return null},querySelector(){return null}},window:{addEventListener(){}},fileExists:f=>fs.existsSync(f)});
for(const f of ['constants.js','demo-data.js','components.js','help-page.js','mytoy-page.js','partner-page.js','routes.js','quiet.js','i18n.js','i18n-cabinet.js','app.js'])
  vm.runInContext(fs.readFileSync(f,'utf8').replace(/^(startTranslation|bootRoute|render)\(\);\r?$/gm,''),context,{filename:f});
vm.runInContext(`
  const fail=m=>{throw Error(m)};
  if(new Set(venues.map(v=>v.id)).size!==40||new Set(venues.map(v=>v.slug)).size!==40)fail('IDs or slugs');
  if(cats.length!==6||catSeo.length!==6||new Set(cats.map(c=>c[1])).size!==6)fail('Categories and their icons');
  if(contactHints.length!==cats.length||contactHints.some(t=>translateText(t)===t))fail('Contact text of every category');
  if(S.date!==''||S.events.length)fail('Date and events must be empty by default');
  {
    const before=structuredClone(S),dom=[closeModal,render,toast];closeModal=render=toast=()=>{};
    S.events=[1,2,3].map(id=>({id,name:'Той '+id,type:'Свадьба',date:'',guests:0,budget:0}));S.eventId=2;S.plannerNotes={2:'x',3:'y'};
    deleteEvent(2);if(S.eventId!==3||S.plannerNotes[2]||!S.plannerNotes[3])fail('Delete event');
    deleteEvent(3);if(S.eventId!==1)fail('Delete last event in the list');
    deleteEvent(1);if(S.events.length||!mytoy().includes('eventModal()'))fail('No events left');
    Object.assign(S,before);[closeModal,render,toast]=dom;
  }
  {
    const before=structuredClone(S),dom=[save,render,document.querySelector,toast];save=render=toast=()=>{};Object.assign(globalThis,{scrollY:0,setTimeout(){}});document.querySelector=()=>({focus(){}});
    const [a,b]=venues.filter(v=>v.cat===0).map(v=>v.id),host=venues.find(v=>v.cat===2).id;
    leadDraft={event:'Юбилей',date:'2027-06-20',guests:80,budget:900000};S.leads=[{id:'TG-1',listing:a,status:'NEW',event:'Юбилей'}];
    leadTargets=[a];planLeads([],null);if(S.events.length!==1||S.events[0].guests!==80||S.selected.join()!==''+a||!leadPlan().includes('Добавлено'))fail('A request makes the first event');
    if(!mytoy().includes('clientLead(')||/undefined|NaN/.test(mytoy()))fail('Request status in the plan');
    leadTargets=[b,host];planLeads([],S.events[0].id);if(S.events.length!==1||S.selected.join()!==[a,b,host].join()||mainOffer(0).id!==a)fail('Second option in the category');
    const cost=id=>V(id).price*80+V(host).price,shown=()=>mytoy().includes('<strong>≈ '+fmt(planTotal(S.events[0])));
    if(planTotal(S.events[0])!==cost(a)||!shown())fail('Budget counts the main option only');
    const get=document.getElementById;document.getElementById=()=>null;setMainOffer(b);document.getElementById=get;
    if(mainOffer(0).id!==b||planTotal(S.events[0])!==cost(b)||cost(a)===cost(b)||!shown()||S.selected.join()!==[a,b,host].join())fail('Budget after another main option');
    {const h=mytoy();if(h.split('type="radio"').length!==4||h.split('Основной вариант</span>').length!==3||h.split('Сделать основным').length!==2||!h.includes('startLead(['+b+','+host+'])'))fail('Options in the plan');}
    selectOffer(a);if(S.selected.length!==3)fail('The same offer twice');
    if(planStatus(a)!=='SENT'||planStatus(b)!=='REVIEW'||mytoy().includes('>Заявка отправлена<')!==true)fail('Automatic statuses');
    {const get=document.getElementById;document.getElementById=()=>null;const total=planTotal(S.events[0]);
    for(const s of ['BOOKED','TALKS','AGREED']){setOfferStatus(b,s);if(planStatus(b)!==s||planTotal(S.events[0])!==total)fail('Status '+s);}
    setOfferStatus(b,'REFUSED');if(mainOffer(0).id!==a||planTotal(S.events[0])!==cost(a)||!mytoy().includes('Не участвует в плане'))fail('A refused option leaves the budget');
    setOfferStatus(a,'REFUSED');if(mainOffer(0)||/undefined|NaN/.test(mytoy()))fail('All options refused');
    setOfferStatus(a,'SENT');if(S.offerStatus[a]||mainOffer(0).id!==a)fail('Back to the automatic status');
    setOfferStatus(b,'BOOKED');if(mainOffer(0).id!==b||!mytoy().includes('забронировано: 1')||!mytoy().includes('✓ Забронировано'))fail('A booked option becomes the main one');
    setOfferStatus(host,'TALKS');if(!mytoy().includes("go('leads')")||mytoy().includes('Отправить заявки ('))fail('No requests left to send');
    document.getElementById=get;}
    removeSelected(b);if(mainOffer(0).id!==a||S.mainOffers[0]||S.offerStatus[b])fail('Main option after removal');
    {
      // Agreed price, prepayment and contractors of the client.
      const own=S.events[0],doc=document.getElementById,oldValid=formValid,close=closeModal,open=openModal;let form={},asked='';document.getElementById=k=>k in form?{value:form[k]}:null;formValid=p=>!p().some(([bad])=>bad);closeModal=()=>{};openModal=t=>{asked=t;};
      form={dprice:'1000000',dpaid:'1200000'};saveDeal(a);if(offerDeal(a))fail('Prepayment above the price');
      form.dpaid='300000';saveDeal(a);if(planTotal(own)!==1000000+V(host).price||planPaid()!==300000||planExact())fail('Agreed price in the budget');
      if(!mytoy().includes('Осталось заплатить')||!mytoy().includes(fmt(700000)))fail('Rest of the payment');
      form={oname:'Тамада Ерлан',ocat:'2',ophone:'701 123',oprice:'200000'};saveOwnOffer(0);if(S.ownOffers.length)fail('Unfinished phone number');
      form.ophone='701 123 45 67';form.onote=' Аванс <b>до пятницы</b> ';saveOwnOffer(0);const mine=S.ownOffers[0]?.id;
      if(V(mine).note!=='Аванс <b>до пятницы</b>'||!mytoy().includes('Аванс &lt;b&gt;'))fail('Note about the contractor');
      if(!(mine<0)||V(mine).name!=='Тамада Ерлан'||mainOffer(2).id!==host||planStatus(mine)!=='REVIEW')fail('Own contractor');
      setMainOffer(mine);form={dprice:'180000'};saveDeal(mine);if(planTotal(own)!==1180000||!planExact()||mytoy().includes('<strong>≈'))fail('Exact budget');
      if(/undefined|NaN/.test(mytoy())||mytoy().includes("startLead(["+mine)||mytoy().includes("'detail',-"))fail('Own contractor in the plan');
      removeSelected(mine);if(asked!=='Убрать из плана?'||!S.ownOffers.length)fail('Ask before removing');
      removeSelected(mine,true);if(S.ownOffers.length||S.offerDeals[mine]||S.selected.includes(mine)||mainOffer(2).id!==host)fail('Remove own contractor');
      // Every event has its own plan.
      const first=S.selected.join(),guests=S.events[0].guests;S.events[0].id=S.eventId=1;S.leads=[];
      addEvent({id:2,name:'Юбилей',type:'Юбилей',date:'',guests:0,budget:0});if(S.selected.length||S.eventId!==2||offerDeal(a)||!S.plans[1])fail('A new event starts with an empty plan');
      leadDraft={name:'А',event:'Юбилей',date:'2027-08-01',guests:50,budget:0,note:'',plan:'2'};leadTargets=[b];commitLead();
      if(S.leads[0].plan!==2||planStatus(b)!=='SENT'||S.events[1].guests!==50||S.selected.join()!==''+b)fail('Request for the chosen event');
      switchEvent(1);if(S.selected.join()!==first||!offerDeal(a)||planStatus(b)!=='REVIEW'||S.events[0].guests!==guests)fail('Plan of the first event');
      confirmClient(S.leads[0].id);if(S.plans[2].offerStatus[b]!=='BOOKED'||S.offerStatus[b])fail('Booking in the plan of another event');
      leadDraft.plan='new';leadDraft.note='Ещё';commitLead();if(S.events.length!==3||S.selected.join()!==''+b||S.plans[1].selected.join()!==first)fail('A new event from the request');
      deleteEvent(S.eventId);if(S.eventId!==2||planStatus(b)!=='BOOKED')fail('Plan after deleting an event');
      deleteEvent(1);if(S.eventId!==2||S.plans[1])fail('Delete an event that is not open');
      document.getElementById=doc;formValid=oldValid;closeModal=close;openModal=open;
    }
    Object.assign(S,before);leadTargets=[];[save,render,document.querySelector,toast]=dom;delete globalThis.setTimeout;
  }
  {
    const before=structuredClone(S),dom=[save,render,openModal];let title='',body='';save=render=()=>{};openModal=(t,b)=>{title=t;body=b;};
    S.leads=[];const send=(ids,more={})=>{leadTargets=ids;leadDraft={name:'А',event:'Юбилей',date:'2027-06-20',guests:80,budget:0,note:'',...more};commitLead();return title;};
    if(send([1])!=='Заявка отправлена!'||S.leads.length!==1)fail('First request');
    if(send([1])!=='Вы уже отправили эту заявку'||S.leads.length!==1)fail('Repeated request');
    if(send([1],{note:'Нужна сцена'})!=='Заявка отправлена!'||S.leads.length!==2)fail('Changed comment is a new request');
    if(send([1],{date:'2027-07-20'})!=='Заявка отправлена!'||S.leads.length!==3)fail('Changed date is a new request');
    if(send([1,2])!=='Заявка отправлена!'||S.leads.length!==4||body.split('отправлена раньше').length!==2)fail('Partly repeated requests');
    if(send([1,2])!=='Вы уже отправили эти заявки'||S.leads.length!==4)fail('Repeated requests');
    S.leads.forEach(l=>l.status='WITHDRAWN');if(send([1])!=='Заявка отправлена!')fail('Again after withdrawal');
    Object.assign(S,before);leadTargets=[];[save,render,openModal]=dom;
  }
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
  {const was=S.event;for(const [type,src] of Object.entries(heroArts)){S.event=type;if(!festiveEvents.includes(type)||!home().includes('src="'+src+'"')||!fileExists(src))fail('Picture for '+type);}S.event='Свадьба';if(!home().includes('img/hero/wedding.jpg'))fail('Picture for a wedding');for(S.event of ['','Другое'])if(!home().includes('img/hero/family.jpg')||!fileExists('img/hero/family.jpg'))fail('Default picture');S.event=was;}
  if(share.url!=='http://localhost/?offer=alma-vals'||!share.text.includes('Алма Вальс'))fail('Share link '+share.url);
  location.search='?offer=alma-vals';if(readRoute().id!==3)fail('Offer route');
  location.search='';location.pathname='/almaty/banketnye-zaly/alma-vals/';if(readRoute().id!==3)fail('Readable route');
  location.pathname='/almaty/dekor/';if(readRoute().cat!==4)fail('Category route');location.pathname='/';
  S.fav=[1,11];S.cmp=[1,2];S.selected=[1,11,17];
  if(!mytoy().includes('выбранные вами предложения'))fail('Chosen offers without an event');
  S.events=[{id:5,name:'Той',type:'Свадьба',date:'',guests:0,budget:0}];S.eventId=5;
  for(const h of [home(),favorite(),compare(),mytoy(),partnerPage(),helpPage()])if(/undefined|NaN|Астан|Казахстану/.test(h))fail('Page text: '+h.match(/.{0,40}(undefined|NaN|Астан|Казахстану).{0,20}/)[0]);
  {const h=legalPage();for(const title of ['Права и обязанности пользователей','Порядок отправки заявок и согласования услуг','Ответственность платформы и партнёров','Права пользователя в отношении персональных данных'])if(!h.includes('<h2>'+title+'</h2>'))fail('Rules page without '+title);const m=h.match(/демо|прототип|тестов|условн|localStorage|undefined/i);if(m)fail('Rules page mentions '+m[0]);}
  if(/[Дд]емо(?!нтаж)|рототип/.test(partnerPage()))fail('Demo wording on the partner page');
  {const open=openModal;let form='';openModal=(t,b)=>{form=b;};eventModal();openModal=open;if(quietEvents.some(t=>form.includes('>'+t+'<'))||[...festiveEvents,'Другое'].some(t=>!form.includes('>'+t+'<')))fail('Types of a new event');if(quietEvents.some(t=>!eventOptions('').includes(t)))fail('Calm types in the search');}
  {const lang=S.lang;for(const [l,src] of [['ru','partner-dashboard-white-pro.png'],['kk','partner-dashboard-white-pro-kk.png']]){S.lang=l;if(!partnerPage().includes('src="'+src+'"')||!fileExists(src))fail('Cabinet picture '+l);}S.lang=lang;}
  // Calm section: nothing festive on any page, own lists, own addresses.
  Object.assign(S,{fav:[1,17],cmp:[1,2],date:'2027-06-20',cat:3,page:'home'});
  const chosen=()=>home().match(/aria-current="true"[^>]*>.*?<strong>([^<]+)/)?.[1];
  {const h=home(),at=h.indexOf('id="direction-title"');if(at<h.indexOf('class="search')||at>h.indexOf('Что вы ищете?')||chosen()!=='Торжества и мероприятия')fail('No choice of direction under the search');}
  if(routeUrl('as')!=='/?section=as'||routeUrl('festive')!=='/')fail('Addresses of the directions');
  setEvent('Ас');
  if(!quiet()||S.fav.length||S.cmp.length||S.selected.length||S.date||S.cat)fail('Festive lists leaked into the calm section');
  const festive=/Мой той|Топ<|★|[♡♥❤🎉🎊]|праздник|Праздник|свадьб|Свадьб|тамад|Ведущ|Декор|Видео|жених|img.hero.|mytoy-hero|help-hero|iconbtn--favorite|undefined|NaN/;
  const calmHalls=venues.filter(v=>quietHalls[v.id]);
  const calmPages=()=>({header:header(),footer:footer(),home:home(),catalog:catalog(),favorites:favorite(),compare:compare(),plan:mytoy(),help:helpPage(),leads:clientLeads(),legal:legalPage()});
  const checkCalm=pages=>{for(const [name,h] of Object.entries(pages)){const m=h.match(festive);if(m)fail('Festive in calm '+name+': '+h.slice(Math.max(0,m.index-40),m.index+30));}};
  checkCalm(calmPages());
  {const own=structuredClone(S);S.selected=[];leadTargets=[8];if(!leadPlan().includes('Добавить в план'))fail('Calm plan before');S.selected=[1];if(!leadPlan().includes('Заменить в плане'))fail('Calm plan replaces a hall');Object.assign(S,own);leadTargets=[];}
  S.selected=[];addToPlan([1]);addToPlan([8]);if(S.selected.join()!=='8')fail('The calm plan keeps one hall');S.selected=[];
  if(chosen()!=='Ас и поминальные обеды'||routeUrl('festive')!=='/')fail('Way back from the calm section');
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
  S.role='partner';for(const [p] of pnav){S.page=p;if(/undefined|NaN|[Дд]емо(?!нтаж)|рототип/.test(workspace().replace(demo(),'')))fail('Partner '+p);}
  S.role='admin';for(const [p] of anav){S.page=p;if(/undefined|NaN|[Дд]емо(?!нтаж)|рототип/.test(workspace().replace(demo(),'')))fail('Admin '+p);}
  const names=[...venues.map(v=>v.name),'Айлуна Холл','Айгерим','Алихан','Мадина','Алия','Күн Групп','Күн Терраса','Гүлзар','Гүлзар Декор'];
  const inRussian=(html)=>[...html.replace(demo(),'').matchAll(/(?:placeholder|title|aria-label)="([^"]*)"|>([^<>]+)</g)].map(m=>(m[1]||m[2]||'').trim()).filter(t=>/[а-яё]{3}/i.test(t)&&!/[әғқңөұүһі]/i.test(t)&&!/^[0-9].*(мин|млн.₸)$/.test(t)&&!names.includes(t)&&!Object.hasOwn(kkText,t)&&translateText(t)===t);
  for(const [role,pages] of [['partner',[...pnav.map(p=>p[0]),'feedback']],['admin',anav.map(p=>p[0])]]){Object.assign(S,{role,lang:'kk'});for(const p of pages){S.page=p;const html=workspace(),left=inRussian(html);if(left.length)fail('No Kazakh text in '+role+' '+p+': '+left.join(' | '));if(!html.includes('class="lang-switch"'))fail('No language switch in '+role);}}S.lang='ru';
  {const left=inRussian(legalPage());if(left.length)fail('No Kazakh text on the rules page: '+left.join(' | '));}
  const kkMissing=[...venues.flatMap(v=>[v.resource,v.space,v.about]),...Object.values(perkNames),...cats.map(c=>c[0]),...catSeo.map(c=>c.h1),...offerIncludes.flat()].filter(t=>/[а-яё]/i.test(t)&&!Object.hasOwn(kkText,t)&&!['Лофт','Фото'].includes(t));
  if(kkMissing.length)fail('No Kazakh text: '+kkMissing.join(' | '));
  if(translateText('Дату 20 июня уточнить у партнёра')!=='20 маусым: серіктестен нақтылаңыз'||translateText('Медеуский район, ближе к горам')!=='Медеу ауданы, тауға жақын')fail('Kazakh rules');
  S.role='client';Object.assign(S,{cat:0,page:'catalog',event:'Корпоратив',view:'list',only:false,query:'',extra:{type:'',rating:0,perks:['kids']}});
  if((catalog().match(/card result/g)||[]).length!==3||!catalog().includes('filter-count">1<'))fail('Extra filters');
  Object.assign(S,noFilters(),{event:'Тұсаукесер'});if(catalog().includes('Алма Вальс'))fail('Event filter');
  console.log('40 fictional offers, 6 categories, 400 detail templates, routes, sharing, calm section and all pages passed');
`,context);
