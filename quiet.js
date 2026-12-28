// «TOYGO · Ас»: a calm section for memorial meals. The event type decides the mode, so choosing
// «Ас» or «Поминальный обед» anywhere switches the whole site; each mode keeps its own lists.
const quietEvents = ["Ас", "Поминальный обед"];
const festiveEvents = ["Свадьба", "Қыз ұзату", "Құдалық", "День рождения", "Юбилей", "Бесік той", "Тұсаукесер", "Сүндет той", "Корпоратив"];
// «Другое» closes the full list: people reach it after finding nothing suitable above.
const eventTypes = [...festiveEvents, ...quietEvents, "Другое"];
const quietMenus = [["any", "Любое меню"], ["trad", "Традиционный дастархан"], ["lite", "Простой обед"], ["own", "Свои продукты"]];
const quietMenuText = {
  trad: "Бауырсақ, шелпек, мясо по-казахски, сорпа, салаты, чай и сладости",
  lite: "Суп, горячее, салат, шелпек и чай",
  own: "Зал, кухня, посуда и обслуживание. Продукты привозит семья",
};
// Halls suitable for a memorial meal: own prices per guest, text and photos without festive decor.
const quietHalls = {
  1: { menus: { trad: 12000, lite: 8000, own: 4500 }, photos: ["ailuna-holl", "ailuna-holl-2"], space: "Большой зал",
    about: "Светлый просторный зал с высокими окнами. В день поминального обеда здесь не проводят других мероприятий." },
  5: { menus: { trad: 11000, lite: 7500 }, photos: ["samal-terrasa"], space: "Зал с окнами",
    about: "Тихий светлый зал с большими окнами. Гостям старшего возраста удобно: вход без ступеней, места у стен." },
  8: { menus: { trad: 10000, lite: 7000, own: 4000 }, photos: ["tau-samaly"], space: "Большой зал",
    about: "Сдержанный зал с деревянным потолком и мягким светом. Столы можно поставить рядами или по семьям." },
  10: { menus: { trad: 8500, lite: 6000, own: 3500 }, photos: ["ak-perde-as"], space: "Основной зал",
    about: "Простой зал с длинными рядами столов. Подойдёт, если гостей много и важно быстро всех разместить." },
};
const quietIncludes = ["Отдельный зал без музыки", "Место для чтения Корана", "Посуда, сервировка и обслуживание"];
const quietReviews = [["Сауле", "Всё прошло спокойно. Персонал был внимателен и ненавязчив."], ["Марат", "Помогли с меню и рассадкой, еду подали вовремя."]];
const quietTasks = ["Выбрать зал и дату", "Согласовать меню", "Уточнить число гостей", "Договориться с имамом, если нужно", "Сообщить родным и близким"];
const quietSeo = {
  home: { title: "Зал для аса и поминального обеда в Алматы", desc: "Подберите зал и меню для аса или поминального обеда в Алматы. Цены за гостя, вместимость и свободные даты." },
  catalog: { h1: "Залы для аса и поминальных обедов", title: "Залы для аса и поминальных обедов в Алматы: меню и цены",
    desc: "Залы в Алматы для аса и поминального обеда: традиционный дастархан, простой обед или свои продукты. Сравните цены за гостя и вместимость." },
};

function isQuietEvent(type) { return quietEvents.includes(type); }
function quiet() { return S.role === "client" && isQuietEvent(S.event); }
function planName() { return quiet() ? "Мой план" : "Мой той"; }

const sectionKeys = ["event", "date", "guests", "budget", "cat", "view", "query", "district", "only", "extra", "sort", "fav", "cmp", "selected", "eventId"];
function sectionDefaults(calm) {
  const base = Object.fromEntries(sectionKeys.map((k) => [k, structuredClone(initial[k])]));
  return calm ? { ...base, event: "Ас", eventId: "quiet" } : base;
}
// The date, guests, saved halls and plan of a wedding never show up next to a memorial meal.
function setEvent(type) {
  const was = isQuietEvent(S.event), now = isQuietEvent(type);
  if (was !== now) {
    S.sections = { ...S.sections, [was ? "quiet" : "festive"]: Object.fromEntries(sectionKeys.map((k) => [k, S[k]])) };
    Object.assign(S, sectionDefaults(now), S.sections[now ? "quiet" : "festive"]);
  }
  S.event = type;
}
function setSection(calm) {
  if (isQuietEvent(S.event) !== calm) setEvent((S.sections?.[calm ? "quiet" : "festive"] || sectionDefaults(calm)).event);
}
function openSection(calm, page = "home") { setSection(calm); go(page); }
function pickEvent(type) {
  if (!isQuietEvent(type)) return showHeroArt(type);
  const date = get("hdate");
  setEvent(type);
  if (date) S.date = date;
  go("home");
}
// Choosing «Ас» inside a request opened in the festive section moves the request to the calm one.
function pickLeadEvent(type) {
  if (!isQuietEvent(type) || quiet()) return;
  const date = get("ld"), guests = +get("lg"), name = get("lfio"), hall = leadTargets.find((id) => quietHalls[id]);
  closeModal();
  setEvent(type);
  if (date) S.date = date;
  if (guests > 0) S.guests = guests;
  if (hall) { go("detail", hall); startLead([hall]); document.getElementById("lfio").value = name; }
  else { go("catalog"); toast("Показываем залы для аса и поминальных обедов"); }
}

function quietHall(v) {
  const q = quietHalls[v.id];
  if (!q) return v;
  return { ...v, resource: "Зал для поминального обеда", about: q.about, space: q.space, menus: q.menus,
    price: q.menus[S.quietMenu] || Math.min(...Object.values(q.menus)), photos: q.photos.map((p) => ({ url: `img/offers/${p}.jpg` })) };
}
function quietOffers() {
  return venues.filter((v) => quietHalls[v.id] && (!quietMenuText[S.quietMenu] || quietHalls[v.id].menus[S.quietMenu])).map(quietHall);
}
function menuName(id) { return quietMenus.find(([key]) => key === id)?.[1] || ""; }

function brand() {
  return `<div class="logo" onclick="go('home')"><img src="toygo-logo.svg" alt="TOYGO" class="logo__image">${quiet() ? '<span class="logo__section">· Ас</span>' : ""}</div>`;
}
function favButton(id) {
  return quiet() ? icon("bookmark", `toggleArr('fav',${id})`, S.fav.includes(id), "Сохранить") : icon("heart", `toggleArr('fav',${id})`, S.fav.includes(id), "Избранное");
}
// Right under the search on both home pages: what the visitor is planning. The calm page gets a neutral photo and text.
function directionSection() {
  const calm = quiet();
  const card = (page, photo, title, text, on) => routeLink(page, null, null, `<img src="${photo}" alt=""><span class="direction__copy"><strong>${title}</strong><span>${text}</span><span class="direction__state">${on ? `${I("check")}<span>Вы в этом разделе</span>` : `<span>Перейти в раздел</span>${I("arrow")}`}</span></span>`, `class="direction__card"${on ? ' aria-current="true"' : ""}`);
  return `<section class="section direction" aria-labelledby="direction-title"><div class="direction__head"><h2 id="direction-title">Выберите направление</h2><p>Покажем подходящие залы, услуги и цены</p></div><div class="direction__cards">${
    card("festive", calm ? "img/offers/alma-vals.jpg" : "img/offers/inzhu-saray.jpg", "Торжества и мероприятия", calm ? "Залы и услуги для других мероприятий" : "Свадьбы, тои, юбилеи и корпоративы: залы, ведущие, фото и декор", !calm)}${
    card("as", "img/quiet/tea.jpg", "Ас и поминальные обеды", "Отдельный спокойный раздел: зал, меню и количество гостей", calm)}</div></section>`;
}
// Emerald band with a hall photo and a thin «қошқар мүйіз» ornament: the visual sign of the section.
function quietBanner(title, text, photo, cls = "") {
  return `<section class="quiet-banner ${cls}"><img src="${photo}" alt=""><div><h1>${title}</h1><p>${text}</p></div></section>`;
}
function quietSearch() {
  return `<div class="search quiet-search"><label><small>${I("file")} Мероприятие</small>${select("hevent", quietEvents, S.event)}</label><label><small>${I("calendar")} Дата</small>${input("hdate", S.date, "date", futureOnly() + ' data-placeholder="Когда планируется?"')}</label><label><small>${I("users")} Количество гостей</small>${groupedInput("hguests", S.guests || "", 'placeholder="Например, 100"')}</label><label><small>${I("list")} Меню</small>${select("hmenu", quietMenus, S.quietMenu)}</label>${btn("Найти зал", "searchQuiet()", "", "search")}</div>`;
}
function searchQuiet() {
  setEvent(get("hevent"));
  Object.assign(S, { date: get("hdate"), guests: Math.max(0, +get("hguests") || 0), quietMenu: get("hmenu"), ...noFilters() });
  go("catalog");
}
const quietGuests = [[50, "До 50 гостей", 1], [150, "До 150 гостей", 3], [300, "До 300 гостей", 6]];
// Tables seen from above: more guests, more tables.
function tablesArt(n) {
  const spots = { 1: [[24, 40]], 3: [[24, 40], [60, 40], [96, 40]], 6: [[24, 21], [60, 21], [96, 21], [24, 59], [60, 59], [96, 59]] }[n];
  return `<svg viewBox="0 0 ${{ 1: 48, 3: 120, 6: 120 }[n]} 80" aria-hidden="true">${spots.map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<circle r="3" cx="14" transform="rotate(${a})" fill="var(--p)"/>`).join("")}<circle r="9.5" fill="var(--art-paper)" stroke="var(--art-gold)" stroke-width="2"/></g>`).join("")}</svg>`;
}
function openHalls(filter) {
  Object.assign(S, noFilters(), { quietMenu: "any" }, filter);
  go("catalog");
}
function quietHome() {
  const halls = venues.filter((v) => quietHalls[v.id]);
  const from = (id) => Math.min(...halls.map((v) => quietHalls[v.id].menus[id] || Infinity));
  return `${quietBanner("Подберём зал для аса", "Залы и меню для аса и поминальных обедов в Алматы", "img/offers/ailuna-holl.jpg", "quiet-banner--home")}${quietSearch()}${directionSection()}
  <section class="section"><h2 class="quiet-title">Меню</h2><div class="quiet-menus">${quietMenus.slice(1).map(([id, name]) => `<button class="quiet-photo" onclick="openHalls({ quietMenu: '${id}' })"><img src="img/quiet/menu-${id}.jpg" alt=""><span><strong>${name}</strong><small>от ${fmt(from(id))} за гостя</small></span></button>`).join("")}</div></section>
  <section class="section"><h2 class="quiet-title">Сколько будет гостей</h2><div class="quiet-guests">${quietGuests.map(([n, name, tables]) => `<button onclick="openHalls({ guests: ${n} })">${tablesArt(tables)}<strong>${name}</strong></button>`).join("")}</div></section>
  <section class="section"><div class="row between quiet-title"><h2>Залы в Алматы</h2>${routeLink("catalog", null, 0, "Все залы", 'class="linkbtn"')}</div><div class="grid g3">${halls.slice(0, 3).map((v) => card(quietHall(v))).join("")}</div></section>
  <section class="section quiet-care"><img src="img/quiet/tea.jpg" alt="" loading="lazy"><div><h2>В каждом зале</h2><ul>${[["hall", quietIncludes[0]], ["file", quietIncludes[1]], ["users", quietIncludes[2]]].map(([ic, text]) => `<li>${I(ic)}${text}</li>`).join("")}</ul></div></section>
  <p class="quiet-note">В этом разделе нет рекламы, акций и рассылок. <button class="linkbtn" onclick="openSection(false)">Перейти к другим мероприятиям</button></p>`;
}
function quietMenuList(v) {
  return `<div class="stack">${Object.entries(v.menus).map(([id, price]) => `<div class="panel quiet-menu"><img src="img/quiet/menu-${id}.jpg" alt=""><div><h3>${menuName(id)}</h3><p>${quietMenuText[id]}</p></div><div class="quiet-menu__price"><strong>${fmt(price)} <small>/ гость</small></strong>${btn(S.selected.includes(v.id) && S.quietMenu === id ? "Выбрано" : "Выбрать", `pickMenu(${v.id},'${id}')`, "sec")}</div></div>`).join("")}<ul class="offer-includes">${quietIncludes.map((x) => `<li>${I("check")}${x}</li>`).join("")}</ul></div>`;
}
function pickMenu(id, menu) { S.quietMenu = menu; selectOffer(id); }
function quietPlan() {
  const v = S.selected.length ? V(S.selected[0]) : null, lead = v && offerLead(v.id);
  const menuId = v ? (v.menus[S.quietMenu] ? S.quietMenu : Object.keys(v.menus)[0]) : S.quietMenu;
  const checked = S.plannerTasks?.quiet || [], notes = S.plannerNotes?.quiet || "";
  return `<div class="quiet-plan">${quietBanner("Мой план", "Дата, зал, меню и список дел в одном месте", "img/quiet/tea.jpg")}
  <section class="panel quiet-plan__fields">${field("Мероприятие", select("pevent", quietEvents, S.event, `onchange="set('event',this.value)"`))}${field("Дата", input("pdate", S.date, "date", futureOnly() + ` onchange="set('date',this.value)"`))}${field("Количество гостей", groupedInput("pguests", S.guests || "", `onchange="set('guests',+get('pguests')||0)"`))}${field("Меню", select("pmenu", v ? Object.keys(v.menus).map((k) => [k, menuName(k)]) : quietMenus, menuId, `onchange="set('quietMenu',this.value)"`))}</section>
  <div class="quiet-plan__grid"><section class="panel stack"><h2>Зал</h2>${v ? card(v) + `<button class="linkbtn" onclick="removeSelected(${v.id})">Убрать из плана</button>` : `<div class="quiet-nohall">${emptyArt("table")}<p>Зал пока не выбран</p></div><div class="actions-end">${btn("Подобрать зал", "go('catalog')")}</div>`}</section>
  <div class="stack">${v ? `<section class="panel stack"><h2>Примерная стоимость</h2><p>${menuName(menuId)}: ${fmt(v.menus[menuId])} за гостя${S.guests ? `, гостей: ${groupDigits(S.guests)}` : ""}</p><strong class="quiet-total">${S.guests ? fmt(v.menus[menuId] * S.guests) : "Укажите количество гостей"}</strong>${lead ? `<div class="toy-lead"><small>Заявка</small> ${tag(lead.status)}</div>${btn("Открыть заявку", `clientLead('${lead.id}')`, "", "mail")}` : btn("Оставить заявку", `startLead([${v.id}])`, "", "mail")}</section>` : ""}
  <section class="panel stack"><div class="row between"><h2>Список дел</h2><small>${checked.length} из ${quietTasks.length}</small></div><progress class="quiet-progress" max="${quietTasks.length}" value="${checked.length}" aria-label="Выполнено дел"></progress><div class="quiet-tasks">${quietTasks.map((t, i) => `<label class="check"><input type="checkbox" ${checked.includes(i) ? "checked" : ""} onchange="togglePlannerTask(${i},this.checked)"> ${t}</label>`).join("")}</div></section>
  <section class="panel stack"><div class="row between"><h2>Заметки</h2><button class="linkbtn" onclick="editPlannerNotes()">Изменить</button></div><p>${notes ? esc(notes) : "Здесь можно записать важные детали."}</p></section></div></div></div>`;
}
function quietHelp() {
  const steps = [["Укажите дату и количество гостей", "Если дата ещё не определена, оставьте поле пустым."], ["Выберите зал и меню", "В карточке видно цену за гостя и что входит в обслуживание."], ["Отправьте заявку", "Зал свяжется с вами и подтвердит дату и условия."]];
  const faq = [["Можно ли привезти свои продукты?", "Да, в некоторых залах. Выберите в поиске меню «Свои продукты»."], ["Можно ли изменить количество гостей?", "Да. Согласуйте с залом, до какого дня это можно сделать."], ["Будете ли вы присылать рекламу?", "Нет. По заявкам из этого раздела мы не отправляем акции и рассылки."]];
  return `<div class="quiet-plan">${quietBanner("Как это работает", "Подбор зала для аса или поминального обеда", "img/offers/tau-samaly.jpg")}<ol class="quiet-steps">${steps.map(([t, d], i) => `<li class="panel"><img src="img/${["offers/ak-perde-as", "quiet/menu-trad", "quiet/tea"][i]}.jpg" alt="" loading="lazy"><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol><section class="section stack"><h2>Частые вопросы</h2>${faq.map(([q, a]) => `<div class="panel"><h3>${q}</h3><p>${a}</p></div>`).join("")}</section><div class="actions-end">${btn("Подобрать зал", "go('catalog')")}</div></div>`;
}
