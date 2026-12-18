const I = (n) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n] || paths.file}</svg>`;
let S;
try {
  S = {
    ...initial,
    ...JSON.parse(localStorage.getItem("toygo-demo-v2") || "{}"),
  };
} catch {
  S = structuredClone(initial);
}
let currentId = 1,
  selectedSlot = null,
  leadTargets = [],
  modalMode = "",
  detailTab = "Обзор",
  pendingAction = null;
// Retain existing real halls with their original IDs and coordinates.
// The second Kuanysh record is retained for old V25 links, but not duplicated in catalog.
const catalogueVenues = [...venues.filter(v => v.realVenue), ...realVenues.filter(v => v.id !== 2509)];
const V = (id) => [...venues, ...realVenues].find((v) => v.id == id) || venues[0],
  fmt = (n) => Number(n).toLocaleString("ru-RU") + " ₸",
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    ),
  dateFmt = (s) =>
    s
      ? new Date(s + "T12:00:00").toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Дата не определена";
const tag = (s) => {
  let a = states[s] || [s, "gray", "file"];
  return `<span class="tag ${a[1]}">${I(a[2])}${a[0]}</span>`;
};
const btn = (t, act, cl = "", ic = "") =>
  `<button class="btn ${cl}" onclick="${act}">${ic ? I(ic) : ""}${t}</button>`;
const icon = (n, act, on = false, label = n) =>
  `<button class="iconbtn ${n === "heart" ? "iconbtn--favorite" : ""} ${on ? "on" : ""}" title="${label}" aria-label="${label}" ${n === "heart" ? `aria-pressed="${on}"` : ""} onclick="${act}">${I(n)}</button>`;
const field = (label, html) => `<label class="field">${label}${html}</label>`;
const input = (id, value = "", type = "text", more = "") =>
  `<input id="${id}" type="${type}" value="${esc(value)}" ${more}>`;
const select = (id, opts, value, more = "") =>
  `<select id="${id}" ${more}>${opts
    .map((o) => {
      let a = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(a[0])}" ${String(a[0]) === String(value) ? "selected" : ""}>${esc(a[1])}</option>`;
    })
    .join("")}</select>`;
const get = (id) => document.getElementById(id)?.value;
function save() {
  try {
    localStorage.setItem("toygo-demo-v2", JSON.stringify({...S,user:null}));
  } catch {}
}
function dismissToast() {
  clearTimeout(window.tt);
  document.getElementById("toast").innerHTML = "";
}
function toast(t, status = "info") {
  const e = document.getElementById("toast");
  const type = ["success", "error", "info"].includes(status) ? status : "info";
  const title = {success: "Успешно", error: "Ошибка", info: "Информация"}[type];
  const symbol = type === "success" ? I("checkCircle") : `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="${type === "error" ? "M12 7v6m0 3h.01" : "M12 11v6m0-10h.01"}"/></svg>`;
  e.innerHTML = `<div class="toast toast--${type}" role="${type === "error" ? "alert" : "status"}">${symbol}<div class="toast__copy"><strong>${title}</strong><span>${esc(t)}</span></div><button type="button" class="toast__close" aria-label="Закрыть сообщение" onclick="dismissToast()">${I("x")}</button></div>`;
  clearTimeout(window.tt);
  window.tt = setTimeout(dismissToast, type === "error" ? 8000 : 5000);
}
function go(p, id) {
  partnerNavMobile16=false;
  if (document.querySelector(".object-sidebar")) closeModal();
  closeNotifications();
  closeProfile();
  S.page = p === "account" ? "home" : p;
  if (p === "detail") detailTab = "Обзор";
  if (id != null) currentId = id;
  save();
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}
function switchRole(r) {
  S.role = r;
  go(r === "client" ? "home" : "overview");
}
function toggleArr(k, id) {
  let a = S[k];
  if (a.includes(id)) S[k] = a.filter((x) => x !== id);
  else {
    if (k === "cmp" && a.length >= 4)
      return toast("Можно сравнивать до 4 предложений", "error");
    if (k === "cmp" && a.length && V(a[0]).cat !== V(id).cat)
      return toast("Сравнивайте предложения одной категории", "error");
    a.push(id);
  }
  save();
  render();
  toast(k === "fav" ? "Избранное обновлено" : "Список сравнения обновлён", "success");
}
function set(k, v) {
  S[k] = v;
  save();
  render();
}
function audit(t) {
  S.audit.unshift({ time: new Date().toLocaleString("ru-RU"), text: t });
  save();
}
function header() {
  return `<div class="top"><div class="topin"><div class="logo" onclick="go('home')"><img src="toygo-logo.svg" alt="TOYGO" class="logo__image"></div><nav class="nav">${[
    ["catalog", "Каталог"],
    ["mytoy", "Мой той"],
    ["help", "Как это работает"],
    ["join", "Партнёрам"],
  ]
    .map(
      ([p, t]) =>
        `<button class="${S.page === p ? "active" : ""}" onclick="go('${p}')">${t}</button>`,
    )
    .join(
      "",
    )}</nav><div class="row">${icon("heart", "go('favorites')", S.page === "favorites", "Избранное " + S.fav.length)}${icon("compare", "go('compare')", S.page === "compare", "Сравнение " + S.cmp.length)}${notificationBell()}${profileTrigger()}</div></div></div>`;
}
function demo() {
  return `<details class="demo-control ${S.role === "client" ? "demo-control--client" : ""}">
    <summary class="demo-control__trigger" aria-label="Управление прототипом" title="Управление прототипом">
      <span class="demo-control__open">${I("gear")}</span>
      <span class="demo-control__close">${I("x")}</span>
    </summary>
    <div class="demo-control__panel">
      <div class="demo-control__heading"><strong>Управление прототипом</strong></div>
      <div class="demo-control__label">Режим просмотра</div>
      <div class="demo-control__roles">${[
        ["client", "Клиент", "user"],
        ["partner", "Партнёр", "users"],
        ["admin", "Администратор", "shield"],
      ].map(([r, t, i]) => `<button class="demo-control__role ${S.role === r ? "sel" : ""}" aria-pressed="${S.role === r}" onclick="switchRole('${r}')">${I(i)}<span>${t}</span>${S.role === r ? I("check") : ""}</button>`).join("")}</div>
      <button class="demo-control__reset" onclick="resetDemo()">${I("reset")} Сбросить демо-данные</button>
    </div>
  </details>`;
}
function footer() {
  return `<div class="footer"><div class="footin"><div class="logo" onclick="go('home')"><img src="toygo-logo.svg" alt="TOYGO" class="logo__image"></div><div class="row"><button onclick="go('help')">Помощь</button><button onclick="go('legal')">Правила и данные</button><button onclick="go('join')">Стать партнёром</button></div></div></div><div class="mobilebar">${[
    ["home", "search", "Поиск"],
    ["favorites", "heart", "Избранное"],
    ["mytoy", "calendar", "Мой той"],
    ["account", "user", "Профиль"],
  ]
    .map(
      ([p, i, t]) =>
        `<button class="${S.page === p ? "active" : ""}" onclick="${p === "account" ? "openProfile(this)" : `go('${p}')`}" ${p === "account" ? 'aria-haspopup="true" aria-expanded="false"' : ""}>${I(i)}${t}</button>`,
    )
    .join("")}</div>`;
}
function offerPrice(v) {
  return v.real ? (v.price == null ? "Цена по запросу" : "от " + fmt(v.price) + " <small>/ " + esc(v.unit) + "</small>") : "от " + fmt(v.price) + " <small>" + (v.cat === 0 ? "/ гость" : "/ пакет") + "</small>";
}
function offerRating(v) {
  return v.rating == null ? "Пока без оценок" : "★ " + v.rating + " (" + v.reviews + ")";
}
function offerLocation(v) {
  return esc(v.city || "Алматы") + (v.district ? ", " + esc(v.district) : "");
}
function offerCapacity(v) { return v.cap == null ? "Вместимость по запросу" : "до " + v.cap + " гостей"; }
function externalOfferLink(url, label, iconName) {
  return /^https:\/\//.test(url || "") ? `<a class="catalog-contact" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${I(iconName)}<span>${label}</span>${I("arrow")}</a>` : "";
}
function offerContacts(v) {
  if (!v.real) return "";
  const links = [
    v.phone && '<a class="catalog-contact" href="tel:' + esc(v.phone.replace(/[^+0-9]/g,"")) + '">' + I("phone") + esc(v.phone) + '</a>',
    externalOfferLink(v.instagram,"Instagram","camera"),
    v.cat === 0 && externalOfferLink(v.gis || v.gisSearch,v.gis ? "2ГИС" : "Найти в 2ГИС","map"),
    externalOfferLink(v.website,"Сайт / портфолио","arrow")
  ].filter(Boolean).join("");
  const address = v.address ? '<p class="catalog-address">' + I("pin") + esc(v.address) + '</p>' : "";
  if (!address && !links) return "";
  return '<div class="catalog-contacts"><h3>' + (links ? "Контакты" : "Адрес") + '</h3>' + address + '<div class="catalog-contact-links">' + links + '</div></div>';
}
function image(v, index = 0) {
  if (v.real) {
    const p = v.photos?.[index];
    return `<div class="catalog-media"><div class="catalog-media-placeholder" style="background:${cats[v.cat][2]};color:${cats[v.cat][3]}">${I(cats[v.cat][1])}<span>Фото ${p ? "недоступно" : "не добавлено"}</span></div>${p ? `<img src="${esc(p.url)}" alt="${esc(v.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</div>`;
  }
  return v.img
    ? `<img src="${ASSETS[v.img]}" alt="Иллюстрация ${esc(v.name)}">`
    : `<div style="height:100%;display:grid;place-items:center;background:${cats[v.cat][2]};color:${cats[v.cat][3]}"><div style="transform:scale(3.4)">${I(cats[v.cat][1])}</div></div>`;
}
function photo(v) {
  return `<div class="photo" onclick="go('detail',${v.id})">${image(v)}${v.real ? "" : '<span class="real-photo-label">Архивная демо-карточка</span>'}<div class="actions" onclick="event.stopPropagation()">${icon("heart", `toggleArr('fav',${v.id})`, S.fav.includes(v.id), "Избранное")}${icon("compare", `toggleArr('cmp',${v.id})`, S.cmp.includes(v.id), "Сравнить")}</div></div>`;
}
function catalogGallery(v) {
  const count = v.photos?.length || 0;
  if (!v.real) return `<div class="detailhero">${image(v)}<div>${image(v)}${image(V(v.id === 2 ? 3 : 2))}</div></div>`;
  return `<div class="detailhero catalog-gallery catalog-gallery--${Math.min(count,3)}">${image(v)}${count>1 ? `<div>${image(v,1)}${count>2 ? image(v,2) : ""}</div>` : ""}</div>`;
}
function card(v, list = false) {
  return `<article class="card ${list ? "result" : ""}">${photo(v)}<div class="cardbody"><div class="row between"><h3><button style="padding:0;text-align:left;font-weight:inherit" onclick="go('detail',${v.id})">${esc(v.name)}</button></h3><span style="color:#996000;font-weight:700">${v.rating == null ? "" : `★ ${v.rating} <small>(${v.reviews})</small>`}</span></div><small>${I("pin")} ${v.cat === 0 && v.address ? esc(v.address) : offerLocation(v)}</small><div class="row"><span class="tag gray">${I(cats[v.cat][1])}${v.resource}</span>${v.cat === 0 ? `<span class="tag gray">${I("users")} ${offerCapacity(v)}</span>` : ""}</div><div class="row between">${tag(S.date ? v.state : "NEEDS_CHECK")}<span class="price">${offerPrice(v)}</span></div><div class="row">${btn("Подробнее", `go('detail',${v.id})`, "sec")}${btn(v.state === "AVAILABLE" ? "Оставить заявку" : v.state === "CLOSED" ? "Другая дата" : "Уточнить дату", `startLead([${v.id}])`, "", "arrow")}</div></div></article>`;
}
function searchBar() {
  return `<div class="search"><label><small>${I("pin")} Город</small><select>${["Алматы","Астана"].map(city=>`<option ${city===S.city?"selected":""}>${city}</option>`).join("")}</select></label><label><small>${I("calendar")} Дата</small>${input("hdate", S.date, "date")}</label><label><small>${I("spark")} Событие</small>${select("hevent", ["Свадьба", "Юбилей", "Корпоратив", "Другое"], S.event)}</label><label><small>${I("list")} Категория</small>${select("hcategory",cats.map(([name],i)=>[i,name]),S.cat)}</label>${btn("Найти", "searchHome()", "", "search")}</div>`;
}
function searchHome() {
  S.city = document.querySelector(".search select")?.value || "Алматы";
  S.district = "Все районы"; S.only = false;
  S.date = get("hdate");
  S.cat = Number(get("hcategory"));
  S.budget = S.cat === 0 ? 40000 : 1000000;
  S.query = "";
  S.event = get("hevent");
  S.guests = 0;
  go("catalog");
}
function category(i) {
  S.cat = i;
  S.query = "";
  if (i !== 0) S.view = "list";
  S.budget = i === 0 ? 40000 : 1000000;
  S.only = false; S.district = "Все районы";
  S.guests = i === 0 ? S.guests : 0;
  go("catalog");
}
function home() {
  return `<section class="home-hero"><div class="home-hero__content"><div class="home-hero__text"><h1>Ваш праздник<br>начинается здесь</h1><p>Найдите подходящее место и команду<br>для вашего события в Алматы и Астане</p></div><img class="home-hero__art" src="hero-wedding.png" alt=""></div>${searchBar()}</section><section class="section"><div class="row between" style="margin-bottom:12px"><h2>Что вы ищете?</h2><small>6 категорий для вашего события</small></div><div class="categories">${cats.map((c, i) => `<button class="cat" style="background:${c[2]};color:${c[3]}" onclick="category(${i})">${I(c[1])}<span style="color:var(--ink)">${c[0]}</span></button>`).join("")}</div></section><section class="section"><div class="row between" style="margin-bottom:15px"><h2>Предложения в ${esc(S.city || "Алматы")}</h2></div><div class="grid g3">${cats.map((_,i) => catalogueVenues.find(v => v.cat === i && v.city === (S.city || "Алматы") && v.photos?.length) || catalogueVenues.find(v => v.cat === i && v.city === (S.city || "Алматы"))).filter(Boolean)
    .map((v) => card(v))
    .join(
      "",
    )}</div></section><section class="section steps" aria-label="Как это работает"><article class="steps__card steps__card--1"><div class="steps__art steps__art--1" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">1</span><h3>Найдите</h3></div><p>Откройте каталог и выберите подходящие варианты.</p></div></article><article class="steps__card steps__card--2"><div class="steps__art steps__art--2" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">2</span><h3>Сравните</h3></div><p>Проверьте условия, доступность и цены.</p></div></article><article class="steps__card steps__card--3"><div class="steps__art steps__art--3" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">3</span><h3>Свяжитесь</h3></div><p>Оставьте заявку и получите контакты партнёра.</p></div></article></section>`;
}
let catalogMapVenues = [];
let catalogMap = null;
function catalog() {
  let a = catalogueVenues.filter(
    (v) =>
      v.cat === S.cat &&
      v.city === (S.city || "Алматы") &&
      (!S.guests || v.cat !== 0 || (v.cap == null || v.cap >= S.guests)) &&
      (v.price == null || v.price <= S.budget) &&
      (S.cat !== 0 || S.district === "Все районы" || v.district === S.district) &&
      (!S.only || v.state === "AVAILABLE") &&
      (!S.query || v.name.toLowerCase().includes(S.query.toLowerCase())),
  );
  if (S.sort === "price") a.sort((x, y) => (x.price ?? Infinity) - (y.price ?? Infinity));
  if (S.sort === "rating") a.sort((x, y) => y.rating - x.rating);
  if (S.sort === "desc") a.sort((x, y) => (y.price ?? -1) - (x.price ?? -1));
  catalogMapVenues = a;
  return `<div class="crumb">Главная / Каталог / ${cats[S.cat][0]}</div><div class="catalog-heading"><div class="catalog-title"><h1>${S.cat === 0 ? "Банкетные залы" : cats[S.cat][0]}</h1><small>Найдено ${a.length} предложений</small></div><div class="catalog-heading__controls"><div class="catalog-results__sort"><span>Сортировка</span>${select(
    "sort",
    [
      ["recommended", "Рекомендовано"],
      ["price", "Цена ↑"],
      ["desc", "Цена ↓"],
      ["rating", "Рейтинг"],
    ],
    S.sort,
    'class="control" style="width:auto" onchange="set(\'sort\',this.value)"',
  )}</div>${S.cat === 0 ? `<div class="toggle"><button class="${S.view === "list" ? "active" : ""}" onclick="set('view','list')">${I("list")} Список</button><button class="${S.view === "map" ? "active" : ""}" onclick="set('view','map')">${I("map")} Карта</button></div>` : ""}</div></div><div class="catalog-filter"><div class="catalog-filter__field"><span>${I("pin")} Город</span>${select("fcity", ["Алматы","Астана"], S.city, 'onchange="changeCatalogCity(this.value)"')}</div><div class="catalog-filter__field"><span>${I("calendar")} Дата</span>${input("fdate", S.date, "date")}</div>${S.cat === 0 ? `<label class="catalog-filter__field"><span>${I("users")} Гости</span>${input("fg", S.guests, "number", 'min="0"')}</label>` : ""}<label class="catalog-filter__field"><span>${I("wallet")} Цена до, ₸</span>${input("fb", S.budget, "number", 'min="0"')}</label><details class="catalog-filter__more"><summary>${I("filter")} Ещё фильтры</summary><div class="catalog-filter__extra">${field("Название", input("fquery", S.query, "search", 'placeholder="Поиск..."'))}${S.cat === 0 ? field("Район", select("fd", ["Все районы", ...new Set(catalogueVenues.filter(v => v.city === S.city && v.district).map(v => v.district))], S.district)) : ""}<label class="check"><input id="fo" type="checkbox" ${S.only ? "checked" : ""}> Только подтверждённо свободные на дату</label></div></details><button class="catalog-filter__reset" onclick="resetFilters()">${I("reset")} Сбросить</button>${btn("Применить", "applyFilters()", "", "filter")}</div><div class="catalog-results">${S.cat === 0 && S.view === "map" ? `<div class="catalog-map-wrap"><div id="catalog-map" class="map" aria-label="Карта банкетных залов: ${esc(S.city)}"></div><p id="catalog-map-status" class="catalog-map-status" role="status"></p></div>` : a.length ? `<div class="catalog-results__grid">${a.map((v) => card(v, true)).join("")}</div>` : empty("Ничего не найдено", "Попробуйте изменить дату или бюджет.", "Сбросить фильтры", "resetFilters()")}</div>`;
}
function initCatalogMap() {
  const element = document.getElementById("catalog-map");
  if (!element) return;
  const status = document.getElementById("catalog-map-status");
  if (!window.L) {
    status.textContent = "Не удалось загрузить карту. Проверьте подключение к интернету.";
    return;
  }
  catalogMap = L.map(element, { scrollWheelZoom: false }).setView(S.city === "Астана" ? [51.1694, 71.4491] : [43.2389, 76.8897], 13);
  const tiles = L.tileLayer("https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_5rjn_1_13db5a8fd990b7793490cbec", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(catalogMap);
  tiles.on("tileerror", () => { status.textContent = "Не удалось загрузить карту. Проверьте подключение к интернету."; });
  const located = catalogMapVenues.filter(v => v.cat === 0 && Number.isFinite(v.lat) && Number.isFinite(v.lng) && (S.city === "Астана" ? v.lat >= 50.95 && v.lat <= 51.35 && v.lng >= 71.15 && v.lng <= 71.8 : v.lat >= 43.05 && v.lat <= 43.45 && v.lng >= 76.65 && v.lng <= 77.15));
  if (located.length) catalogMap.fitBounds(L.latLngBounds(located.map(v => [v.lat, v.lng])), { padding: [50, 50], maxZoom: 14 });
  located.forEach(v => {
    const marker = L.marker([v.lat, v.lng], {
      title: v.name,
      icon: L.divIcon({className: "catalog-map-marker", html: '<span>' + esc(v.price == null ? "По запросу" : fmt(v.price)) + '</span>', iconSize: null})
    }).addTo(catalogMap);
    const content = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = v.name;
    const address = document.createElement("div");
    address.textContent = v.address || "";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalog-map-detail";
    button.textContent = "Подробнее";
    button.addEventListener("click", () => go("detail", v.id));
    if (v.photos?.length) {
      const img = document.createElement("img");
      img.src = v.photos[0].url; img.alt = v.name; img.className = "catalog-map-thumb";
      img.referrerPolicy = "no-referrer"; img.onerror = () => img.remove(); content.append(img);
    }
    content.append(name, address, button);
    marker.bindPopup(content);
  });
  if (!catalogMapVenues.length) status.textContent = "Залы не найдены. Попробуйте изменить фильтры.";
  else if (!located.length) status.textContent = "У залов в каталоге пока не указаны проверенные координаты, поэтому метки на карте недоступны. Переключитесь на список, чтобы увидеть все залы.";
  else status.textContent = `На карте: ${located.length} из ${catalogMapVenues.length} площадок` + (catalogMapVenues.length > located.length ? " · для остальных точное местоположение пока не подтверждено." : "");
}
function changeCatalogCity(city) {
  S.city=city; S.district="Все районы"; save(); render();
}
function applyFilters() {
  S.city = get("fcity") || S.city;
  S.query = get("fquery");
  S.date = get("fdate");
  S.guests = +get("fg") || 0;
  S.budget = +get("fb") || 99999999;
  S.district = get("fd") || "Все районы";
  S.only = document.getElementById("fo").checked;
  save();
  render();
}
function resetFilters() {
  Object.assign(S, {
    query: "",
    guests: 0,
    budget: S.cat === 0 ? 40000 : 1000000,
    district: "Все районы",
    only: false,
  });
  save();
  render();
}
function empty(t, d, bt, act) {
  return `<div class="empty"><div class="illustr">${I("spark")}</div><h2>${t}</h2><p>${d}</p>${btn(bt, act)}</div>`;
}
function emptyReviews(filtered = false, action = "") {
  return `<div class="empty-reviews">
    <svg viewBox="0 0 164 112" width="164" height="112" aria-hidden="true">
      <ellipse cx="82" cy="99" rx="54" ry="6" fill="#eee9ff"/>
      <path fill="#e7dfff" d="M61 35h67q12 0 12 12v29q0 12-12 12h-4v13l-19-13H61q-12 0-12-12V47q0-12 12-12"/>
      <g stroke="#6940e9" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path fill="white" d="M36 15h70q13 0 13 13v33q0 13-13 13H62L39 90V74h-3q-13 0-13-13V28q0-13 13-13Z"/>
        <path stroke="#c5b4ff" d="M44 58h54"/>
        <path fill="#ffda79" stroke="#efa925" stroke-width="2" d="m71 24 4 8 9 1-6.5 6.5L80 49l-9-4.5-9 4.5 1.5-9.5L57 33l10-1Z"/>
        <path stroke="#a68bff" d="M136 11v14m-7-7h14M9 62v8m-4-4h8"/>
      </g>
    </svg>
    <h3>${filtered ? "Отзывы не найдены" : "Отзывов пока нет"}</h3>
    ${filtered ? "<p>Попробуйте изменить фильтры.</p>" : ""}
    ${action}
  </div>`;
}
function offerReviews(v) {
  const action = btn("Оставить отзыв", `review(${v.id})`, "sec");
  if (v.real || !v.reviews) return emptyReviews(false, action);
  return `<h2>Отзывы</h2><p style="margin:12px 0">${offerRating(v)} · условные оценки</p>
    <div class="panel"><strong>Алия · Коммуникация</strong><p>Быстро ответили, подробно рассказали о пакетах.</p></div><br>${action}`;
}
function detail() {
  let v = V(currentId);
  const serviceTab = v.cat === 0 ? "Залы и пакеты" : "Услуги и цены";
  return `<div class="crumb"><button class="linkbtn" onclick="go('catalog')">← Каталог</button> / ${v.name}</div><div class="row between" style="margin-bottom:18px"><div><div class="row"><span class="tag gray">${I(cats[v.cat][1])} ${esc(v.resource)}</span>${tag(v.state)}</div><h1 style="margin:8px 0">${v.name}</h1><p>${offerRating(v)} · ${offerLocation(v)}</p></div><div class="row">${icon("heart", `toggleArr('fav',${v.id})`, S.fav.includes(v.id), "Избранное")}${icon("compare", `toggleArr('cmp',${v.id})`, S.cmp.includes(v.id), "Сравнение")}</div></div>${catalogGallery(v)}<div class="detailgrid"><div class="panel"><div class="tabs">${["Обзор", serviceTab, "Доступность", "Отзывы", "Условия"].map((t) => `<button class="${detailTab === t ? "active" : ""}" onclick="detailTab='${t}';render()">${t}</button>`).join("")}</div>${detailTab === "Обзор" ? `<h2>О предложении</h2><p style="margin:12px 0">${esc(v.about)}</p>${offerContacts(v)}<div class="pilllist"><span>${I("users")} ${v.cat === 0 ? offerCapacity(v) : "Условия по запросу"}</span><span>${I("pin")} ${offerLocation(v)}</span><span>${I("check")} Индивидуальное согласование</span></div><h3 style="margin:22px 0 10px">${v.resource}</h3>${resource(v)}` : detailTab === serviceTab ? resource(v) : detailTab === "Доступность" ? `<h3>Выберите дату</h3><p class="availability-intro">Выберите дату, чтобы уточнить доступность у партнёра.</p><input id="availability-date" type="hidden" value="${esc(S.date)}" onchange="set('date',this.value)"><div id="availability-calendar" class="date-popup availability-calendar"></div><div class="availability-status">${tag(S.date ? v.state : "NEEDS_CHECK")}<small>Статус демонстрационный. Доступность подтверждает партнёр.</small></div>` : detailTab === "Отзывы" ? `${offerReviews(v)}` : `<h3>Коммерческие условия</h3><p>Уточните у партнёра размер предоплаты, условия отмены и стоимость дополнительных услуг. TOYGO не принимает оплату.</p>`}</div><aside class="panel sticky stack"><small>Ориентировочная стоимость</small><h2>${offerPrice(v)}</h2>${field(v.cat === 0 ? "Площадка" : "Услуга", `<select><option>${v.resource}</option></select>`)}${field("Дата мероприятия", input("ds", S.date, "date", "onchange=\"set('date',this.value)\""))}${tag(S.date ? v.state : "NEEDS_CHECK")}${btn("Оставить заявку", `startLead([${v.id}])`, "", "mail")}${btn("Добавить в Мой той", `selectOffer(${v.id})`, "sec", "plus")}<div class="notice">${I("shield")} ${v.real ? "Заявка сохраняется в демо и не отправляется исполнителю." : "Контакт партнёра доступен после отправки заявки. Это не мгновенная бронь."}</div></aside></div>`;
}
const serviceTerms = [
  "Уточните меню, рассадку и продолжительность банкета.",
  "Обсудите концепцию мероприятия, смету и координацию в день события.",
  "Согласуйте язык, сценарий и длительность программы.",
  "Уточните длительность съёмки, количество фотографий и сроки обработки.",
  "Согласуйте эскиз, материалы, доставку и монтаж декора.",
  "Уточните количество операторов, формат фильма и сроки монтажа."
];
function resource(v) {
  return `<div class="panel stack"><div class="row between"><h3>${v.resource}</h3>${tag(v.state)}</div><p>${v.cat === 0 ? offerCapacity(v) : "Услуга"} · ${v.real ? "Условия по запросу" : "Пакет «Стандарт»"}</p><strong>${offerPrice(v)}</strong><p>${v.real ? serviceTerms[v.cat] : "Включения: базовая услуга. Доплаты и дополнительные условия — по запросу."}</p>${btn("Выбрать предложение", `selectOffer(${v.id})`, "soft")}</div>`;
}
function selectOffer(id) {
  S.selected = S.selected.filter((x) => V(x).cat !== V(id).cat);
  S.selected.push(id);
  save();
  toast("Предложение добавлено в «Мой той»", "success");
  render();
}
// Dedicated empty states for saved offers and comparison.
function collectionEmpty(kind) {
  const favorite = kind === "favorites";
  const artwork = favorite
    ? `<svg viewBox="0 0 320 240" fill="none" aria-hidden="true">
        <circle cx="160" cy="120" r="99" fill="#EDE6FF"/>
        <circle cx="160" cy="120" r="119" stroke="#DCD0FF" stroke-dasharray="3 8"/>
        <g transform="translate(76 48) rotate(-12 61 78)">
          <rect width="122" height="156" rx="17" fill="#F8F5FF" stroke="#D9CDF8" stroke-width="1.5"/>
          <rect x="12" y="12" width="98" height="73" rx="10" fill="#DCD0FA"/>
          <path d="m12 72 28-27 23 21 18-15 29 27v7H12Z" fill="#C2B0F3"/>
          <circle cx="86" cy="31" r="9" fill="#F7F2FF"/>
          <rect x="13" y="100" width="67" height="7" rx="3.5" fill="#C8B9E9"/>
          <rect x="13" y="117" width="47" height="6" rx="3" fill="#E3DBF5"/>
        </g>
        <g transform="translate(140 57) rotate(10 61 78)">
          <rect x="0" y="5" width="122" height="156" rx="17" fill="#D5C4F6" opacity=".5"/>
          <rect width="122" height="156" rx="17" fill="white" stroke="#E5DBF9" stroke-width="1.5"/>
          <rect x="12" y="12" width="98" height="73" rx="10" fill="#FCE3EC"/>
          <path d="m12 69 27-24 23 21 16-12 32 26v5H12Z" fill="#EBC1D5"/>
          <circle cx="84" cy="32" r="9" fill="#FFF6F8"/>
          <rect x="13" y="100" width="75" height="7" rx="3.5" fill="#B5A3DC"/>
          <rect x="13" y="117" width="53" height="6" rx="3" fill="#E7DFF5"/>
          <rect x="13" y="134" width="31" height="6" rx="3" fill="#E7DFF5"/>
        </g>
        <circle cx="236" cy="62" r="30" fill="#DACCF8"/>
        <circle cx="236" cy="58" r="30" fill="white" stroke="#F0E9FA" stroke-width="1.5"/>
        <path d="M236 70.5 222.5 57a8.3 8.3 0 0 1 11.7-11.7l1.8 1.8 1.8-1.8A8.3 8.3 0 0 1 249.5 57Z" fill="#E980A6" stroke="#D45B87" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M49 62v18m-9-9h18M277 170v14m-7-7h14" stroke="#B8A3EC" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="63" cy="188" r="4" fill="#D8C6F6"/>
      </svg>`
    : `<svg viewBox="0 0 320 240" fill="none" aria-hidden="true">
        <circle cx="160" cy="120" r="99" fill="#EDE6FF"/>
        <circle cx="160" cy="120" r="119" stroke="#DCD0FF" stroke-dasharray="3 8"/>
        <rect x="55" y="49" width="210" height="148" rx="17" fill="#D5C4F6" opacity=".5"/>
        <rect x="55" y="43" width="210" height="148" rx="17" fill="white" stroke="#E0D5F7" stroke-width="1.5"/>
        <rect x="68" y="56" width="90" height="48" rx="9" fill="#E2D6FC"/>
        <path d="m68 94 27-23 20 16 17-12 26 22v7H68Z" fill="#C3AEF0"/>
        <rect x="162" y="56" width="90" height="48" rx="9" fill="#DDF3EC"/>
        <path d="m162 94 27-23 20 16 17-12 26 22v7h-90Z" fill="#B5DFD0"/>
        <path d="M160 115v62M68 135h184M68 157h184" stroke="#E8E2F3" stroke-width="1.5"/>
        <rect x="77" y="118" width="49" height="6" rx="3" fill="#C0AFE6"/>
        <rect x="171" y="118" width="60" height="6" rx="3" fill="#A5D2C2"/>
        <rect x="77" y="143" width="63" height="6" rx="3" fill="#E0D7F3"/>
        <rect x="171" y="143" width="38" height="6" rx="3" fill="#CCE6DD"/>
        <rect x="77" y="165" width="41" height="6" rx="3" fill="#E0D7F3"/>
        <rect x="171" y="165" width="57" height="6" rx="3" fill="#CCE6DD"/>
        <circle cx="251" cy="49" r="30" fill="#DACCF8"/>
        <circle cx="251" cy="45" r="30" fill="white" stroke="#F0E9FA" stroke-width="1.5"/>
        <path d="M251 32v27m-9 0h18m-22-21h26m-24 0-7 12h14l-7-12Zm22 0-7 12h14l-7-12Z" stroke="#7954D9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M43 78v16m-8-8h16M275 169v14m-7-7h14" stroke="#B8A3EC" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="74" cy="212" r="4" fill="#D8C6F6"/>
      </svg>`;
  return `<section class="collection-empty collection-empty--${kind}" aria-labelledby="collection-empty-title">
    <div class="collection-empty__art">${artwork}</div>
    <div class="collection-empty__copy">
      <h2 id="collection-empty-title">${favorite ? "Здесь будут ваши любимые предложения" : "Найдите лучший вариант"}</h2>
      <p>${favorite ? "Сохраняйте площадки и услуги, которые вам понравились, чтобы вернуться к ним в удобный момент." : "Добавьте предложения одной категории, чтобы сравнить цены и условия и выбрать подходящее."}</p>
      ${btn(favorite ? "Открыть каталог" : "Найти предложения", "go('catalog')", "collection-empty__cta", "arrow")}
      <div class="collection-empty__hint"><span class="collection-empty__hint-icon">${I(favorite ? "heart" : "compare")}</span><span>${favorite ? "Нажмите на сердечко на карточке предложения" : "Нажмите на иконку сравнения — до 4 предложений"}</span></div>
    </div>
  </section>`;
}
function favorite() {
  return `<h1>Избранное</h1><p style="margin:9px 0 22px">Сохранённые варианты · ${S.fav.length}</p>${S.fav.length ? `<div class="grid g3">${S.fav.map((id) => card(V(id))).join("")}</div>` : collectionEmpty("favorites")}`;
}
function compare() {
  let a = S.cmp.map(V);
  return `<h1>Сравнение предложений</h1><p style="margin:8px 0 20px">Сравнивайте до четырёх предложений одной категории.</p>${
    a.length
      ? `<div class="tablewrap"><table><thead><tr><th>Критерий</th>${a.map((v) => `<th style="min-width:190px"><div class="row between"><span>${v.name}</span>${icon("x", `toggleArr('cmp',${v.id})`, false, "Удалить")}</div></th>`).join("")}</tr></thead><tbody><tr><td>Фото</td>${a.map((v) => `<td><div class="photo" style="height:110px;border-radius:10px">${image(v)}</div></td>`).join("")}</tr>${[
          [a[0].cat === 0 ? "Площадка" : "Услуга", (v) => v.resource],
          ["Пакет", (v) => v.real ? "По запросу" : "Стандарт"],
          [
            "Цена",
            (v) =>
              offerPrice(v),
          ],
          ...(a[0].cat === 0 ? [["Вместимость", offerCapacity]] : []),
          ["Дата", (v) => dateFmt(S.date)],
          ["Доступность", (v) => tag(v.state)],
          ["Рейтинг", (v) => offerRating(v)],
          ["Доплаты", (v) => "Уточнить"],
          ["Условия отмены", (v) => "Уточнить"],
          ["Выбор", (v) => btn("В Мой той", `selectOffer(${v.id})`, "soft")],
        ]
          .map(
            ([t, f]) =>
              `<tr><td>${t}</td>${a.map((v) => `<td>${f(v)}</td>`).join("")}</tr>`,
          )
          .join(
            "",
          )}</tbody></table></div><div class="row" style="margin-top:18px">${btn("Отправить выбранным", `startLead([${S.cmp.join(",")}])`, "", "mail")}${btn("Добавить варианты", "go('catalog')", "sec")}</div>`
      : collectionEmpty("compare")
  }`;
}
function removeSelected(id) {
  S.selected = S.selected.filter((x) => x !== id);
  save();
  render();
}
function eventModal(edit = false) {
  let e = S.events.find((x) => x.id === S.eventId);
  openModal(
    edit ? "Изменить мероприятие" : "Новое мероприятие",
    `${field("Название", input("ename", edit ? e.name : ""))}${field("Дата", input("edate", edit ? e.date : S.date, "date"))}${field("Гости", input("eg", edit ? e.guests : 150, "number"))}${field("Бюджет, ₸", input("eb", edit ? e.budget : 5000000, "number"))}${btn("Сохранить", `saveEvent(${edit})`, "", "check")}`,
  );
}
function saveEvent(edit) {
  if (!get("ename").trim()) return toast("Введите название", "error");
  let e = {
    id: edit ? S.eventId : Date.now(),
    name: get("ename"),
    date: get("edate"),
    guests: Math.max(1, +get("eg") || 1),
    budget: Math.max(0, +get("eb") || 0),
  };
  if (edit) S.events = S.events.map((x) => (x.id === e.id ? e : x));
  else S.events.push(e);
  S.eventId = e.id;
  closeModal();
  save();
  render();
  toast("Мероприятие сохранено", "success");
}
function leadsEmpty() {
  return `<section class="collection-empty collection-empty--leads" aria-labelledby="leads-empty-title">
    <div class="collection-empty__art"><svg viewBox="0 0 320 240" fill="none" aria-hidden="true">
      <circle cx="160" cy="120" r="99" fill="#EDE6FF"/><circle cx="160" cy="120" r="119" stroke="#DCD0FF" stroke-dasharray="3 8"/>
      <g transform="translate(72 48) rotate(-10 65 78)"><rect width="130" height="156" rx="16" fill="#F8F5FF" stroke="#D9CDF8" stroke-width="1.5"/><rect x="17" y="22" width="80" height="9" rx="4.5" fill="#C8B9E9"/><path d="M17 48h96M17 67h96M17 86h68" stroke="#E1D7F5" stroke-width="6" stroke-linecap="round"/></g>
      <g transform="translate(126 38) rotate(8 68 82)"><rect y="5" width="136" height="164" rx="17" fill="#D5C4F6" opacity=".5"/><rect width="136" height="164" rx="17" fill="white" stroke="#E5DBF9" stroke-width="1.5"/><rect x="15" y="15" width="106" height="33" rx="9" fill="#EDE6FF"/><path d="M28 31h10m-5-5v10" stroke="#7954D9" stroke-width="2.5" stroke-linecap="round"/><path d="M47 31h58" stroke="#B5A3DC" stroke-width="6" stroke-linecap="round"/><g fill="#DDF3EC"><circle cx="24" cy="68" r="8"/><circle cx="24" cy="97" r="8"/><circle cx="24" cy="126" r="8"/></g><path d="m21 68 2 2 4-4m-6 31 2 2 4-4m-6 31 2 2 4-4" stroke="#3A9C80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 68h69M41 97h55M41 126h63" stroke="#DAD0EE" stroke-width="6" stroke-linecap="round"/></g>
      <circle cx="248" cy="58" r="31" fill="#D5C4F6"/><circle cx="248" cy="54" r="31" fill="white" stroke="#F0E9FA" stroke-width="1.5"/><path d="m234 48 28-9-8 29-7-12-13-8Zm13 8 15-17" stroke="#7954D9" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M45 79v16m-8-8h16M275 173v14m-7-7h14" stroke="#B8A3EC" stroke-width="2.5" stroke-linecap="round"/>
    </svg></div><div class="collection-empty__copy"><h2 id="leads-empty-title">Здесь будут ваши заявки</h2><p>Найдите площадку или услугу для вашего праздника и отправьте заявку партнёру. Здесь можно следить за ответами и статусами обращений.</p>${btn("Найти предложения", "go('catalog')", "collection-empty__cta", "arrow")}<div class="collection-empty__hint"><span class="collection-empty__hint-icon">${I("mail")}</span><span>Отправка заявки не обязывает вас бронировать или оплачивать услугу.</span></div></div></section>`;
}
function clientLeads() {
  return `<h1>Мои заявки</h1><p style="margin:8px 0 22px">История обращений к партнёрам</p>${S.leads.length ? `<div class="stack">${S.leads.map((l) => `<div class="panel row between"><div><strong>${V(l.listing).name}</strong><p>${esc(l.event)} · ${dateFmt(l.date)} · ${l.guests || "—"} гостей</p><small>${l.id}</small></div><div class="row">${tag(l.status)}${btn("Подробнее", `clientLead('${l.id}')`, "sec")}</div></div>`).join("")}</div>` : leadsEmpty()}`;
}
function clientLead(id) {
  let l = S.leads.find((x) => x.id === id),
    v = V(l.listing);
  openModal(
    "Заявка " + id,
    `<div class="stack"><h3>${v.name}</h3>${tag(l.status)}<p>${esc(l.event)} · ${dateFmt(l.date)} · ${l.guests || "—"} гостей</p><div class="notice">${I("phone")} +7 (700) 000-00-00 · демо-контакт</div><div class="timeline"><div><strong>Заявка отправлена</strong><p>Контакт открыт</p></div><div><strong>Статус партнёра</strong><p>${states[l.status]?.[0] || l.status}</p></div></div>${btn("Я забронировал(а)", `confirmClient('${id}')`, "soft")}${btn("Отозвать заявку", `withdraw('${id}')`, "danger")}</div>`,
  );
}
function confirmClient(id) {
  let l = S.leads.find((x) => x.id === id);
  l.clientConfirmed = true;
  save();
  closeModal();
  render();
  toast("Подтверждение клиента сохранено отдельно от статуса партнёра", "success");
}
function withdraw(id) {
  let l = S.leads.find((x) => x.id === id);
  if (["WON", "LOST", "REJECTED"].includes(l.status))
    return toast("Заявка уже завершена");
  l.status = "WITHDRAWN";
  save();
  closeModal();
  render();
  toast("Заявка отозвана", "success");
}
let sidebarPreviousFocus = null;
function openObjectSidebar(t, b) {
  closeControlPopup();
  closeNotifications();
  closeProfile();
  const overlay = document.getElementById("overlay");
  if (!overlay.querySelector(".object-sidebar")) sidebarPreviousFocus = document.activeElement;
  overlay.innerHTML = `<div class="object-sidebar-backdrop" onclick="if(event.target===this)closeModal()"><aside class="object-sidebar" role="dialog" aria-modal="true" aria-labelledby="object-sidebar-title" tabindex="-1"><header class="object-sidebar__header"><div><h2 id="object-sidebar-title">${t}</h2></div><button type="button" class="plain-icon object-sidebar__close" aria-label="Закрыть" onclick="closeModal()">${I("x")}</button></header><div class="object-sidebar__body">${b}</div><footer class="object-sidebar__footer"></footer></aside></div>`;
  document.getElementById("app").inert = true;
  document.body.classList.add("object-sidebar-open");
  const body = overlay.querySelector(".object-sidebar__body");
  const footer = overlay.querySelector(".object-sidebar__footer");
  const actions = [...body.querySelectorAll("button.btn[onclick]")];
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "btn sec";
  cancel.textContent = actions.length ? "Отмена" : "Закрыть";
  cancel.addEventListener("click", closeModal);
  footer.append(cancel, ...actions);
  body.querySelectorAll("br").forEach(el => { if (!el.nextElementSibling && !el.nextSibling?.textContent?.trim()) el.remove(); });
  enhanceControls(overlay);
  overlay.querySelector(".object-sidebar").focus({preventScroll:true});
}
function openModal(t, b, kind = "") {
  if (S.role === "partner" || S.role === "admin") return openObjectSidebar(t, b);
  document.getElementById("overlay").innerHTML =
    `<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal ${kind}" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="row between" style="margin-bottom:20px"><h2>${t}</h2>${kind === "auth-modal" ? `<button type="button" class="plain-icon auth-close" aria-label="Закрыть" onclick="closeModal()">${I("x")}</button>` : icon("x", "closeModal()", false, "Закрыть")}</div>${b}</div></div>`;
  enhanceControls(document.getElementById("overlay"));
  document
    .querySelector(
      ".modal input:not([type=hidden]),.modal .custom-control__trigger,.modal button",
    )
    ?.focus();
}
function closeModal() {
  closeControlPopup();
  const sidebar = document.querySelector(".object-sidebar");
  document.getElementById("overlay").innerHTML = "";
  if (sidebar) {
    document.getElementById("app").inert = false;
    document.body.classList.remove("object-sidebar-open");
    if (sidebarPreviousFocus?.isConnected) sidebarPreviousFocus.focus({preventScroll:true});
    sidebarPreviousFocus = null;
  }
  pendingAction = null;
}
document.addEventListener("keydown", (e) => {
  const sidebar = document.querySelector(".object-sidebar");
  if (sidebar && e.key === "Tab" && !controlPopup) {
    const items = [...sidebar.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')].filter(el => el.getClientRects().length && el.tabIndex >= 0);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0], last = items[items.length-1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sidebar)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (e.key === "Escape" && !e.defaultPrevented) {
    if (profileAnchor) { closeProfile(true); e.preventDefault(); }
    else if (notificationMode) { closeNotifications(true); e.preventDefault(); }
    else closeModal();
  }
});
function auth() {
  closeProfile();
  openModal(
    "Вход и регистрация",
    `<p class="auth-description">Отправим код на почту. При первом входе создадим аккаунт.</p><form onsubmit="event.preventDefault();authCode()">${field("Электронная почта", '<input type="email" id="customer-email" required maxlength="254" autocomplete="email" placeholder="name@example.com">')}<div class="check auth-consent"><input type="checkbox" id="consent" aria-labelledby="consent-text consent-terms"><span><label id="consent-text" for="consent">Принимаю</label> <a id="consent-terms" class="auth-legal-link" href="#legal" onclick="event.preventDefault();closeModal();go('legal');document.getElementById('legal-data').scrollIntoView({block:'start'})">условия обработки данных</a></span></div><div class="auth-actions"><button type="submit" class="btn" id="email-send">Получить код ${I("arrow")}</button></div></form>`,
    "auth-modal",
  );
  document.getElementById("customer-email").focus();
}
function formatPhone(value) {
  const d = String(value || "").replace(/[^0-9]/g, "").slice(0,10);
  return [d.slice(0,3),d.slice(3,6),d.slice(6,8),d.slice(8,10)].filter(Boolean).join(" ");
}
function maskPhone(el, event) {
  const pos = el.selectionStart ?? el.value.length;
  const count = el.value.slice(0,pos).replace(/[^0-9]/g, "").length;
  const atEnd = pos === el.value.length;
  const d = el.value.replace(/[^0-9]/g, "").slice(0,10);
  const adding = (event?.inputType || "").startsWith("insert");
  let value = formatPhone(d);
  if (adding && atEnd && [3,6,8].includes(d.length)) value += " ";
  el.value = value;
  let caret = 0, seen = 0;
  while (caret < value.length && seen < count) { if (/\d/.test(value[caret])) seen++; caret++; }
  if (atEnd) caret = value.length;
  el.setSelectionRange(caret,caret);
}
function pastePhone(event, el) {
  event.preventDefault();
  let d = (event.clipboardData?.getData("text") || "").replace(/[^0-9]/g, "");
  if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1);
  if (d.length >= 10) { el.value = formatPhone(d); el.setSelectionRange(el.value.length,el.value.length); return; }
  const start = el.selectionStart ?? el.value.length, end = el.selectionEnd ?? start;
  el.setRangeText(d,start,end,"end");
  maskPhone(el,{inputType:"insertFromPaste"});
}
function cleanDigits(el, max) {
  const value = el.value.replace(/[^0-9]/g, "").slice(0,max);
  if (el.value !== value) el.value = value;
  if (el.id === "otp") syncOtp();
}
function pasteDigits(event, el, max, phone = false) {
  event.preventDefault();
  let value = (event.clipboardData?.getData("text") || "").replace(/[^0-9]/g, "");
  if (phone && value.length === 11 && /^[78]/.test(value)) value = value.slice(1);
  const start = el.selectionStart ?? el.value.length, end = el.selectionEnd ?? start;
  if (phone && value.length === 10) { el.value = value; el.setSelectionRange(10,10); }
  else {
    const available = max - (el.value.length - (end-start));
    value = value.slice(0, Math.max(0,available));
    el.setRangeText(value,start,end,"end");
  }
  cleanDigits(el,max);
}
let customerClient, customerEmail = "", otpBusy = false, resendAfter = 0;
function customerAuth() {
  const cfg = window.TOYGO_REVIEW_CONFIG;
  if (!cfg?.url || !window.supabase?.createClient) throw Error("Auth unavailable");
  if (!customerClient) {
    customerClient = window.supabase.createClient(cfg.url, cfg.publishableKey, {
      auth:{storageKey:"toygo-customer-v1",detectSessionInUrl:false}
    });
    customerClient.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      const next = user?.email_confirmed_at && user.email ? {id:user.id,email:user.email,name:"Клиент TOYGO"} : null;
      if (next?.id === S.user?.id && next?.email === S.user?.email) return;
      S.user = next;
      if (!otpBusy) { closeProfile(); render(); }
    });
  }
  return customerClient.auth;
}
window.addEventListener("load",()=>{try { customerAuth(); } catch {}});
function authError(error, verification=false) {
  if (error?.status===429) return "Слишком много запросов. Повторите позже.";
  if (error?.code==="signup_disabled") return "Регистрация временно закрыта.";
  if (error?.code==="otp_expired" || (verification && error?.status===403)) return "Код неверный или истёк. Проверьте последнее письмо.";
  return verification ? "Не удалось проверить код. Повторите попытку." : "Письмо не отправлено. Проверьте адрес и попробуйте позже.";
}
async function authCode(repeat=false) {
  const el = document.getElementById(repeat ? "otp" : "customer-email");
  if (!el || otpBusy) return;
  if (!repeat && !document.getElementById("consent").checked) return toast("Подтвердите согласие","error");
  const email = repeat ? customerEmail : el.value.trim().toLowerCase();
  if (!email || (!repeat && !el.reportValidity())) return;
  if (email===customerEmail && Date.now()<resendAfter) {
    if (!repeat) showEmailCode();
    return toast("Код уже отправлен. Проверьте почту.","info");
  }
  otpBusy=true;
  const button=document.getElementById(repeat?"otp-repeat":"email-send");
  button.disabled=true;
  el.readOnly=true;
  try {
    const {error}=await customerAuth().signInWithOtp({email,options:{shouldCreateUser:true}});
    if (error) throw error;
    customerEmail=email;
    resendAfter=Date.now()+60000;
    if (el.isConnected) showEmailCode();
  } catch(error) {
    if(el.isConnected) toast(authError(error),"error");
  } finally {
    otpBusy=false;
    button.disabled=false;
    el.readOnly=false;
  }
}
function showEmailCode() {
  openModal("Проверьте почту",
    `<p class="auth-description">Введите 6 цифр из письма для <strong>${esc(customerEmail)}</strong>. Если письма нет, проверьте спам.</p><form onsubmit="event.preventDefault();authVerify()" novalidate><label class="field otp-label" for="otp">Код из письма</label><div class="otp-control"><div class="otp-cells" aria-hidden="true">${Array.from({length:6},()=>'<span class="otp-cell"></span>').join("")}</div><input id="otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Шестизначный код из письма" oninput="cleanDigits(this,6)" onpaste="pasteDigits(event,this,6)" onkeyup="syncOtp()" onselect="syncOtp()" onfocus="syncOtp()" onblur="syncOtp()" onclick="syncOtp()"></div><div class="auth-actions"><button id="otp-submit" type="submit" class="btn" disabled>Подтвердить ${I("check")}</button></div></form><div class="row between" style="margin-top:16px"><button class="linkbtn" onclick="auth()">Изменить почту</button><button class="linkbtn" id="otp-repeat" onclick="authCode(true)" disabled>Отправить ещё раз</button></div>`,
    "auth-modal",
  );
  document.getElementById("otp").focus();
  const button=document.getElementById("otp-repeat");
  function tick(){
    if(!button.isConnected) return;
    const left=Math.ceil((resendAfter-Date.now())/1000);
    button.disabled=left>0;
    button.textContent=left>0 ? "Повторить через "+left+" с" : "Отправить ещё раз";
    if(left>0) setTimeout(tick,1000);
  }
  tick();
}
function syncOtp() {
  const el = document.getElementById("otp");
  if (!el) return;
  document.getElementById("otp-submit").disabled = otpBusy || !/^\d{6}$/.test(el.value);
  const active = Math.min(el.selectionStart ?? el.value.length,5);
  document.querySelectorAll(".otp-cell").forEach((cell,i) => {
    cell.textContent = el.value[i] || "";
    cell.classList.toggle("filled", i < el.value.length);
    cell.classList.toggle("active", document.activeElement === el && i === active);
  });
}
async function authVerify() {
  const el=document.getElementById("otp");
  if (!el || otpBusy || !/^\d{6}$/.test(el.value)) return;
  otpBusy=true;
  el.readOnly=true;
  syncOtp();
  try {
    const {data,error}=await customerAuth().verifyOtp({email:customerEmail,token:el.value,type:"email"});
    if (error || !data?.session || !data?.user?.email_confirmed_at) throw error || Error("No session");
    S.user={id:data.user.id,email:data.user.email,name:"Клиент TOYGO"};
    customerEmail="";
    resendAfter=0;
    if (!el.isConnected) {render();return;}
    const action=pendingAction;
    closeModal();
    go("home");
    if (action) action();
    toast("Вы вошли в аккаунт","success");
  } catch(error) {
    if(el.isConnected) {toast(authError(error,true),"error");el.select();}
  } finally {
    otpBusy=false;
    el.readOnly=false;
    syncOtp();
  }
}
let leadDraft = {};
function startLead(ids) {
  leadTargets = ids;
  leadDraft = {
    event: S.event,
    date: S.date,
    guests: S.guests,
    budget: 0,
    note: "",
  };
  openModal(
    ids.length > 1 ? "Пакетная заявка" : "Оставить заявку",
    `<p>Получатели: <strong>${ids.map((id) => V(id).name).join(", ")}</strong></p><br>${field("Тип события", select("le", ["Свадьба", "Юбилей", "Корпоратив", "Другое"], S.event))}${field("Дата (можно не указывать)", input("ld", S.date, "date"))}${field("Гости", input("lg", S.guests, "number", 'min="0"'))}${field("Бюджет, ₸ (необязательно)", input("lb", "", "number", 'min="0"'))}${field("Комментарий", '<textarea id="ln" placeholder="Расскажите о мероприятии"></textarea>')}<label class="check"><input id="share" type="checkbox"> Согласен передать контакт указанным партнёрам</label><p style="margin:12px 0">${ids.some(id => V(id).real) ? "Демонстрационная заявка: реальные компании не получат уведомление." : "Заявка не является бронированием или оплатой."}</p>${btn("Отправить заявку", "submitLead()", "", "mail")}`,
  );
}
function submitLead() {
  if (!document.getElementById("share").checked)
    return toast("Подтвердите передачу контакта", "error");
  if (leadTargets.some((id) => V(id).cat === 0) && +get("lg") <= 0)
    return toast("Для зала укажите количество гостей", "error");
  leadDraft = {
    event: get("le"),
    date: get("ld"),
    guests: +get("lg") || 0,
    budget: +get("lb") || 0,
    note: get("ln"),
  };
  if (!S.user) {
    pendingAction = commitLead;
    auth();
  } else commitLead();
}
function commitLead() {
  let ids = [];
  for (let id of leadTargets) {
    let ex = S.leads.find(
      (l) =>
        l.listing === id &&
        l.date === leadDraft.date &&
        l.event === leadDraft.event &&
        l.guests === leadDraft.guests &&
        l.status !== "WITHDRAWN",
    );
    if (ex) {
      ids.push(ex.id);
      continue;
    }
    let l = {
      id: "TG-" + (2000 + S.leads.length + 1),
      listing: id,
      status: "NEW",
      ...leadDraft,
    };
    S.leads.unshift(l);
    if (id === 1) S.partnerLeads.unshift({ ...l, name: S.user.name });
    ids.push(l.id);
    audit("Создана заявка " + l.id);
  }
  save();
  openModal(
    "Заявка отправлена!",
    `<div class="empty" style="border:0;padding:12px"><div class="illustr" style="background:var(--mint);color:#167549">${I("check")}</div><h3>Контакты открыты</h3><p>${leadTargets.map((id) => V(id).name).join(", ")}</p><strong>+7 (700) 000-00-00</strong><small>Условный номер. Договор и оплату согласуйте с партнёром.</small>${btn("Мои заявки", "closeModal();go('leads')")}</div>`,
  );
  render();
}
function review(id) {
  if (!S.leads.some((l) => l.listing === id))
    return toast("Отзыв доступен после отправки заявки");
  openModal(
    "Отзыв",
    `${field("Тип", select("rt", ["Коммуникация", "Проведённое мероприятие"], "Коммуникация"))}${field("Оценка", select("rr", [5, 4, 3, 2, 1], 5))}${field("Комментарий", '<textarea id="reviewtext"></textarea>')}${btn("На модерацию", "closeModal();toast('Отзыв отправлен на проверку','success')")}`,
  );
}
let profileAnchor = null;
function profileTrigger() {
  return S.user ? `<button type="button" class="btn soft profile-trigger" aria-haspopup="true" aria-expanded="false" onclick="openProfile(this)">${I("user")}Профиль</button>` : btn("Войти", "auth()", "soft", "user");
}
function closeProfile(restoreFocus = false) {
  document.getElementById("profile-popup")?.remove();
  profileAnchor?.setAttribute("aria-expanded","false");
  if (restoreFocus && profileAnchor?.isConnected) profileAnchor.focus();
  profileAnchor = null;
}
function positionProfile() {
  const pop = document.getElementById("profile-popup");
  if (!pop || !profileAnchor?.isConnected) return;
  const r = profileAnchor.getBoundingClientRect();
  const above = profileAnchor.closest(".mobilebar");
  pop.style.left = Math.max(12,Math.min(r.right-pop.offsetWidth,innerWidth-pop.offsetWidth-12))+"px";
  pop.style.top = Math.max(12,Math.min(above ? r.top-pop.offsetHeight-12 : r.bottom+10,innerHeight-pop.offsetHeight-12))+"px";
}
function openProfile(anchor) {
  if (!S.user) return auth();
  if (profileAnchor === anchor) return closeProfile(true);
  closeProfile(); closeNotifications();
  profileAnchor = anchor;
  anchor.setAttribute("aria-expanded","true");
  const pop = document.createElement("section");
  pop.id = "profile-popup"; pop.className = "profile-popup"; pop.setAttribute("aria-label","Профиль");
  pop.innerHTML = `<div class="profile-popup__identity"><span class="profile-popup__avatar">${I("user")}</span><div><strong>${esc(S.user.name)}</strong><small>${esc(S.user.email)}</small></div></div><div class="profile-popup__actions"><button type="button" onclick="go('leads')">${I("mail")}<span>Мои заявки</span>${I("arrow")}</button><button type="button" class="profile-popup__logout" onclick="logoutProfile()"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m5-12 4 4-4 4m-8-4h12"/></svg><span>Выйти</span></button></div>`;
  document.body.append(pop); positionProfile();
}
async function logoutProfile() {
  try {
    const {error}=await customerAuth().signOut({scope:"local"});
    if(error) throw error;
    S.user=null; go("home"); toast("Вы вышли","success");
  } catch { toast("Не удалось выйти. Проверьте соединение.","error"); }
}
document.addEventListener("click", e => { if (profileAnchor && !profileAnchor.contains(e.target) && !e.target.closest("#profile-popup")) closeProfile(); });
window.addEventListener("resize",positionProfile);
window.addEventListener("scroll",positionProfile,true);
let notificationMode = "", notificationAnchor = null;
function notificationBell() {
  return `<button type="button" class="iconbtn notification-trigger" title="Уведомления" aria-label="Уведомления" aria-haspopup="dialog" aria-expanded="false" onclick="openNotifications(this)">${I("bell")}${!S.noticeRead && (S.role !== "partner" || org15().inapp) ? '<span class="notification-dot" aria-hidden="true"></span>' : ""}</button>`;
}
function notificationItems() {
  return [
    ["mail", S.role === "client" ? "История заявок" : "Новые заявки", S.role === "client" ? "Ваши заявки сохраняются в истории." : "Новые заявки требуют внимания."],
    ["help", "Актуальность данных", "Проверьте актуальность информации."],
  ].map(([ic,title,description]) => `<article class="notification-item ${S.noticeRead ? "" : "unread"}"><span class="notification-item__icon">${I(ic)}</span><div class="notification-item__copy"><strong>${title}</strong><p>${description}</p></div>${!S.noticeRead ? '<span class="notification-item__dot" title="Новое" aria-label="Новое"></span>' : ""}</article>`).join("");
}
function notificationContent(expanded) {
  return `<div class="notification-head"><div><h2>Уведомления</h2><small>${S.noticeRead ? "Все прочитаны" : "2 новых уведомления"}</small></div><div class="notification-head__actions">${expanded ? "" : `<button type="button" class="plain-icon" title="Расширить" aria-label="Расширить уведомления" onclick="expandNotifications()"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button>`}<button type="button" class="plain-icon" title="Закрыть" aria-label="Закрыть уведомления" onclick="closeNotifications(true)">${I("x")}</button></div></div><div class="notification-toolbar"><span>Все уведомления</span><button type="button" onclick="readNotifications()" ${S.noticeRead ? "disabled" : ""}>${I("check")} Прочитать все</button></div><div class="notification-list">${notificationItems()}</div>${expanded ? "" : '<button type="button" class="notification-footer" onclick="expandNotifications()">Открыть все уведомления '+I("arrow")+'</button>'}`;
}
function notificationRoot() {
  let root = document.getElementById("notification-overlay");
  if (!root) { root = document.createElement("div"); root.id = "notification-overlay"; document.body.append(root); }
  return root;
}
function openNotifications(anchor) {
  closeProfile();
  if (notificationMode && notificationAnchor === anchor) return closeNotifications(true);
  closeNotifications();
  notificationAnchor = anchor;
  notificationMode = "popup";
  anchor?.setAttribute("aria-expanded", "true");
  drawNotifications();
}
function drawNotifications() {
  const root = notificationRoot();
  const expanded = notificationMode === "sidebar";
  root.innerHTML = expanded ? `<div class="notification-backdrop" onclick="if(event.target===this)closeNotifications(true)"><aside class="notification-sidebar" role="dialog" aria-modal="true" aria-label="Уведомления">${notificationContent(true)}</aside></div>` : `<section class="notification-popup" role="dialog" aria-label="Уведомления">${notificationContent(false)}</section>`;
  if (!expanded) positionNotifications();
}
function positionNotifications() {
  const pop = document.querySelector(".notification-popup");
  if (!pop || !notificationAnchor?.isConnected) return;
  const rect = notificationAnchor.getBoundingClientRect();
  const top = Math.max(8, Math.min(rect.bottom + 10, window.innerHeight - pop.offsetHeight - 8));
  pop.style.top = top + "px";
  pop.style.left = Math.max(8, Math.min(rect.right - pop.offsetWidth, window.innerWidth - pop.offsetWidth - 8)) + "px";
}
function expandNotifications() {
  notificationMode = "sidebar";
  drawNotifications();
  document.querySelector(".notification-sidebar .plain-icon")?.focus();
}
function closeNotifications(restoreFocus = false) {
  const root = document.getElementById("notification-overlay");
  if (root) root.innerHTML = "";
  notificationAnchor?.setAttribute("aria-expanded", "false");
  if (restoreFocus && notificationAnchor?.isConnected) notificationAnchor.focus();
  notificationMode = ""; notificationAnchor = null;
}
function readNotifications() {
  S.noticeRead = true; save();
  document.querySelectorAll(".notification-dot").forEach(el=>el.remove());
  if (notificationMode) drawNotifications();
  else render();
  toast("Все уведомления прочитаны", "success");
}
document.addEventListener("click", event => {
  if (notificationMode === "popup" && !event.target.closest("#notification-overlay") && !notificationAnchor?.contains(event.target)) closeNotifications();
});
window.addEventListener("resize", positionNotifications);
window.addEventListener("scroll", positionNotifications, true);
function notifications() {
  return `<h1>Уведомления</h1><div class="section panel stack"><div class="row between"><h3>Центр уведомлений</h3>${btn("Прочитать все", "readNotifications()", "sec")}</div>${notificationItems()}</div>`;
}
function workspace() {
 const isP=S.role==='partner',nav=isP?pnav:anav;
 return `<div class="workspace partner-workspace ${isP?'':'admin-workspace'} ${partnerNavCollapsed16?'nav-collapsed':''} ${partnerNavMobile16?'nav-mobile-open':''}"><button class="p16-nav-scrim" onclick="togglePartnerNav16(false)" aria-label="Закрыть меню"></button><aside class="side" id="partner-side" aria-label="Навигация кабинета"><div class="a17-brand"><div class="logo" onclick="go('overview')"><img src="toygo-logo.svg" alt="TOYGO" class="logo__image"></div><button id="p16-nav-toggle" class="p16-nav-toggle" aria-controls="partner-side" aria-label="${partnerNavLabel16()}" title="${partnerNavLabel16()}" aria-expanded="${partnerNavExpanded16()}" onclick="togglePartnerNav16()">${partnerNavIcon16()}</button></div><div class="side-scroll">${nav.map(([p,i,t])=>`<button class="${S.page===p?'active':''}" title="${t}" aria-label="${t}" onclick="${isP&&p==='notifications'?"openNotifications(this);expandNotifications();closeMobilePartnerNav16()":`go('${p}')`}">${I(p==='settings'?'gear':i)} <span class="p16-nav-label">${t}</span>${p==='leads'&&isP?` <span class="count">${S.partnerLeads.filter(l=>l.status==='NEW').length}</span>`:''}</button>`).join('')}</div></aside><div class="workbody"><header class="workhead"><div class="row"><button class="p16-nav-toggle a17-mobile-open" aria-label="Открыть меню" onclick="togglePartnerNav16(true)">${I('list')}</button>${isP?`<strong>${esc(org15().name)}</strong>`:'<strong class="a18-portal">Админ-портал</strong>'}</div><div class="row">${notificationBell()}${icon('user',"go('settings')",false,'Настройки')}</div></header><main class="workmain">${isP?partner():admin17()}</main></div></div>`;
}
function kpi(t, n, i, c = "var(--lav)") {
  return `<div class="kpi"><div class="row between"><p>${t}</p><span class="tile" style="background:${c}">${I(i)}</span></div><div class="num">${n}</div></div>`;
}
function title(t, d, action = "") {
  return `<div class="row between" style="margin-bottom:22px"><div><h1>${t}</h1><p style="margin-top:6px">${d}</p></div>${action}</div>`;
}
function overviewArrow(direction = "right") {
  const d = direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6";
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
function openLeadFilter(status = "ALL") {
  window.lfilter = status;
  leadFilters = {event:"ALL",from:"",to:"",query:""};
  go("leads");
}
function needsCheckSlots() {
  return hallRows().flatMap((_, r) => Array.from({length: 7}, (_, d) => [r, d]).filter(([r, d]) => slot(r, d) === "NEEDS_CHECK"));
}
function openPendingSlots() {
  go("calendar");
  const first = document.querySelector(".calcell.NEEDS_CHECK");
  if (first) { first.scrollIntoView({block:"nearest", inline:"nearest"}); first.focus({preventScroll:true}); }
}
function overviewMetric(title, count, symbol, tone, action, hint) {
  return `<button type="button" class="kpi overview-kpi tone-${tone}" onclick="${action}"><span class="overview-kpi__top"><span class="tile">${I(symbol)}</span><span class="overview-arrow">${overviewArrow()}</span></span><span class="num">${count}</span><span class="overview-kpi__label">${title}</span><span class="overview-kpi__hint">${hint}</span></button>`;
}
function overviewTask(title, detail, count, symbol, tone, action) {
  return `<button type="button" class="overview-task tone-${tone}" onclick="${action}"><span class="overview-task__icon">${I(symbol)}</span><span class="overview-task__copy"><strong>${title}</strong><small>${detail}</small></span><span class="overview-task__count">${count}</span><span class="overview-arrow">${overviewArrow()}</span></button>`;
}
function partnerOverview() {
  const fresh = S.partnerLeads.filter(l => l.status === "NEW");
  const discussion = S.partnerLeads.filter(l => l.status === "DISCUSSION");
  const won = S.partnerLeads.filter(l => l.status === "WON");
  const slots = needsCheckSlots();
  const drafts = S.listings.filter(l => l.status === "DRAFT");
  const recent = fresh.slice(0,3).map(l => `<button type="button" class="overview-lead" onclick="partnerLead('${esc(l.id)}')"><span class="overview-lead__icon">${I("mail")}</span><span class="overview-lead__copy"><strong>${esc(l.event)}</strong><small>${esc(l.name || "Клиент")} · ${dateFmt(l.date)} · ${l.guests || "—"} гостей</small></span>${tag(l.status)}<span class="overview-arrow">${overviewArrow()}</span></button>`).join("");
  const tasks = [
    slots.length ? overviewTask("Подтвердить доступность", "Проверить слоты в календаре", slots.length, "calendar", "amber", "openPendingSlots()") : "",
    fresh.length ? overviewTask("Ответить на заявки", "Связаться с новыми клиентами", fresh.length, "mail", "blue", "openLeadFilter('NEW')") : "",
    drafts.length ? overviewTask("Завершить карточки", "Продолжить работу над черновиками", drafts.length, "edit", "violet", `editListing(${drafts[0].id})`) : ""
  ].join("");
  return `<div class="grid g4 overview-metrics">${overviewMetric("Новые лиды",fresh.length,"mail","blue","openLeadFilter('NEW')","Открыть заявки")}${overviewMetric("Требуют уточнения",slots.length,"calendar","amber","openPendingSlots()","Проверить календарь")}${overviewMetric("В обсуждении",discussion.length,"clock","violet","openLeadFilter('DISCUSSION')","Перейти к лидам")}${overviewMetric("Подтверждены",won.length,"check","green","openLeadFilter('WON')","Посмотреть брони")}</div><div class="section grid g2 overview-panels"><section class="panel overview-panel"><div class="row between overview-panel__head"><h2>Новые заявки <span class="overview-total">${fresh.length}</span></h2><button type="button" class="linkbtn" onclick="openLeadFilter('ALL')">Все заявки ${overviewArrow()}</button></div><div class="overview-leads">${recent || overviewEmpty('leads')}</div></section><section class="panel overview-panel"><div class="row between overview-panel__head"><h2>Задачи на сегодня</h2><span class="overview-total">${[slots.length,fresh.length,drafts.length].filter(Boolean).length} категории</span></div><div class="overview-tasks">${tasks || overviewEmpty('tasks')}</div></section></div><div class="section panel">${calendar(true)}</div>`;
}
function partner() {
  switch (S.page) {
    case "overview":
      return (
        title(
          "Добро пожаловать!",
          "Что требует внимания сегодня",
          btn("Календарь", "go('calendar')", "", "calendar"),
        ) +
        partnerOverview()
      );
    case "leads":
      return title("Лиды", "Адресные заявки вашей организации", leadViewSwitch()) + leadTable();
    case "calendar":
      return (
        title(
          "Календарь доступности",
          "Управляйте ресурсами, удержаниями и свежестью дат",
        ) + `<div class="panel">${calendar()}</div>`
      );
    case "listings":
      return (
        title(
          "Карточки",
          "Управление публикацией и черновиками",
          btn("Создать карточку", "editListing(0)", "", "plus"),
        ) +
        listingPage()
      );
    case "resources":
      return title("Ресурсы", "Добавляйте площадки, команды и исполнителей", btn("Добавить ресурс", "editHall(-1)", "", "plus")) + hallPage();
    case "packages":
      return packagePage14();
    case "analytics": return analytics15();
    case "notifications": return notifications();
    case "plan": return planPage15();
    case "team": return teamPage15();
    case "reviews": return reviewPage14();
    case "feedback": return feedbackPage15();
    default: return settings15();
  }
}
function table(h, rows) {
  return `<div class="tablewrap"><table><thead><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const leadStatusKeys = ["NEW", "CONTACT_ATTEMPTED", "CONTACTED", "DISCUSSION", "WON", "LOST", "REJECTED", "WITHDRAWN"];
const leadTransitions = {NEW:["CONTACT_ATTEMPTED","CONTACTED","REJECTED"],CONTACT_ATTEMPTED:["CONTACTED","LOST","REJECTED"],CONTACTED:["DISCUSSION","WON","LOST"],DISCUSSION:["WON","LOST"]};
let leadFilters = {event:"ALL",from:"",to:"",query:""};
function leadStatus(status) {
  const tone = {NEW:"blue",CONTACT_ATTEMPTED:"amber",CONTACTED:"green",DISCUSSION:"violet",WON:"green",LOST:"red",REJECTED:"red"}[status] || "gray";
  return `<span class="lead-status lead-status--${tone}">${esc(states[status]?.[0] || status)}</span>`;
}
function leadInitials(name) { return esc((name || "Клиент").trim().split(/\s+/).slice(0,2).map(v=>v[0] || "").join("").toUpperCase()); }
let leadView = "list";
try { leadView = localStorage.getItem("toygo-lead-view") === "kanban" ? "kanban" : "list"; } catch {}
let leadDateDraft = null;
function leadViewIcon(view) {
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${view==="list"?'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>':'<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="10" y="4" width="4" height="11" rx="1"/><rect x="17" y="4" width="4" height="14" rx="1"/>'}</svg>`;
}
function leadViewSwitch() {
  return `<div class="lead-view-switch" role="group" aria-label="Вид заявок">${[["list","Список"],["kanban","Канбан"]].map(([v,t])=>`<button type="button" data-lead-view="${v}" aria-pressed="${leadView===v}" onclick="setLeadView('${v}')">${leadViewIcon(v)}<span>${t}</span></button>`).join("")}</div>`;
}
function setLeadView(v) {
  leadView=v;
  try { localStorage.setItem("toygo-lead-view",v); } catch {}
  document.querySelectorAll('[data-lead-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.leadView===v)));
  refreshLeadResults();
}
function leadFiltersActive() { return (window.lfilter && window.lfilter !== "ALL") || leadFilters.event !== "ALL" || leadFilters.from || leadFilters.to || (leadFilters.query || "").trim(); }
function clearLeadFilters() { window.lfilter="ALL"; leadFilters={event:"ALL",from:"",to:"",query:""}; render(); }
function refreshLeadResults() {
  const results=document.getElementById("lead-results");
  if (!results) return;
  results.innerHTML=leadResults();
  document.getElementById("lead-reset").disabled=!leadFiltersActive();
  const clear=document.getElementById("lead-search-clear");
  if(clear) clear.hidden=!(leadFilters.query || "").length;
}
function applyLeadFilters() {
  window.lfilter=get("lfilter") || "ALL";
  leadFilters={...leadFilters,event:get("lead-event") || "ALL",query:get("lead-query") || ""};
  refreshLeadResults();
}
function clearLeadSearch() { const el=document.getElementById("lead-query"); el.value=""; applyLeadFilters(); el.focus(); }
function leadSearchNorm(v) { return String(v ?? "").toLocaleLowerCase("ru-RU").replace(/ё/g,"е").replace(/\s+/g," ").trim(); }
function leadDateShort(v) { return v ? v.split("-").reverse().join(".") : ""; }
function leadDateLabel() {
  const {from,to}=leadFilters;
  if(from && to) return from===to ? leadDateShort(from) : `${leadDateShort(from)} — ${leadDateShort(to)}`;
  return from ? `С ${leadDateShort(from)}` : to ? `По ${leadDateShort(to)}` : "Любая дата";
}
function leadDateTriggerContent() { return `<span>${esc(leadDateLabel())}</span>${I("calendar")}`; }
function leadIsoDate(year,month,day) { return `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`; }
function openLeadDatePicker(trigger) {
  if(controlPopup && controlTrigger===trigger) { closeControlPopup(true); return; }
  closeControlPopup();
  const {from,to}=leadFilters;
  const date=from || to || S.partnerLeads.map(l=>l.date).filter(Boolean).sort()[0] || leadIsoDate(new Date().getFullYear(),new Date().getMonth(),new Date().getDate());
  const base=new Date(date+"T12:00:00");
  leadDateDraft={from,to,mode:from&&to?"range":from?"from":to?"to":"range",year:base.getFullYear(),month:base.getMonth(),pending:false};
  controlTrigger=trigger; trigger.setAttribute("aria-expanded","true");
  controlPopup=document.createElement("div"); controlPopup.className="control-popup date-popup lead-date-popup";
  controlPopup.setAttribute("role","dialog"); controlPopup.setAttribute("aria-label","Дата события");
  document.body.append(controlPopup); drawLeadDatePicker();
  controlPopup.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function setLeadDateMode(mode) {
  const d=leadDateDraft;
  if(mode===d.mode) return;
  const base=d.from || d.to;
  if(mode==="from") { d.from=base; d.to=""; }
  else if(mode==="to") { d.to=d.to || base; d.from=""; }
  else { d.from=base; d.to=""; }
  d.mode=mode; d.pending=mode==="range" && !!d.from;
  drawLeadDatePicker(); controlPopup.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function leadDateMove(delta) {
  const d=leadDateDraft, next=new Date(d.year,d.month+delta,1);
  d.year=next.getFullYear(); d.month=next.getMonth(); drawLeadDatePicker();
  controlPopup.querySelector(delta<0?'[data-month-prev]':'[data-month-next]')?.focus({preventScroll:true});
}
function pickLeadDate(value) {
  const d=leadDateDraft;
  if(d.mode==="from") { d.from=value; d.to=""; }
  else if(d.mode==="to") { d.to=value; d.from=""; }
  else if(d.pending && d.from) { const a=d.from; d.from=a<value?a:value; d.to=a<value?value:a; d.pending=false; }
  else { d.from=value; d.to=""; d.pending=true; }
  drawLeadDatePicker(); controlPopup.querySelector(`[data-lead-date="${value}"]`)?.focus({preventScroll:true});
}
function applyLeadDate(clear=false) {
  const d=leadDateDraft;
  if(!clear && d.mode==="range" && (!d.from || !d.to)) return;
  if(d.reviewApply){d.reviewApply(clear,d);return;}
  if(d.adminKey){const k=d.adminKey,f=a17Filter(k);if(!clear&&k==='audit'&&d.from===d.to&&d.startTime&&d.endTime&&d.startTime>d.endTime){return toast('Время начала должно быть раньше времени окончания','error');}f.from=clear?'':d.from;f.to=clear?'':d.to;f.startTime=clear||!d.from?'':d.startTime||'';f.endTime=clear||!d.to?'':d.endTime||'';const trigger=controlTrigger;closeControlPopup(true);if(trigger?.isConnected)trigger.innerHTML=`<span>${esc(a18DateLabel(k))}</span>${I('calendar')}`;const el=document.getElementById('a17-results');if(el)el.innerHTML=a17Results(k);return;}
  leadFilters.from=clear?"":d.from; leadFilters.to=clear?"":d.to;
  const trigger=controlTrigger; closeControlPopup(true);
  if(trigger?.isConnected) trigger.innerHTML=leadDateTriggerContent();
  refreshLeadResults();
}
function drawLeadDatePicker() {
  const d=leadDateDraft;
  if(!controlPopup || !d) return;
  const monthTitle=new Date(d.year,d.month,1).toLocaleDateString("ru-RU",{month:"long",year:"numeric"});
  const start=(new Date(d.year,d.month,1).getDay()+6)%7, count=new Date(d.year,d.month+1,0).getDate();
  const today=new Date(), todayKey=leadIsoDate(today.getFullYear(),today.getMonth(),today.getDate());
  let grid=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(v=>`<span class="date-popup__weekday">${v}</span>`).join("");
  grid+='<span aria-hidden="true"></span>'.repeat(start);
  for(let day=1;day<=count;day++) {
    const key=leadIsoDate(d.year,d.month,day), selected=key===d.from||key===d.to, inside=d.mode==="range"&&d.from&&d.to&&key>d.from&&key<d.to;
    grid+=`<button type="button" class="date-popup__day ${selected?'date-popup__selected':''} ${inside?'lead-date-in-range':''} ${key===todayKey?'date-popup__today':''}" data-lead-date="${key}" aria-label="${dateFmt(key)}" aria-pressed="${selected}" onclick="pickLeadDate('${key}')">${day}</button>`;
  }
  const ready=d.mode==="range"?d.from&&d.to:d.from||d.to;
  controlPopup.innerHTML=`<div class="lead-date-modes" role="group" aria-label="Тип периода">${[["from","С даты"],["to","По дату"],["range","Период"]].map(([v,t])=>`<button type="button" aria-pressed="${d.mode===v}" onclick="setLeadDateMode('${v}')">${t}</button>`).join("")}</div><div class="lead-date-summary"><span><small>Начало</small><strong>${leadDateShort(d.from)||"—"}</strong></span><span><small>Окончание</small><strong>${leadDateShort(d.to)||"—"}</strong></span></div><div class="date-popup__header"><button type="button" class="date-popup__nav lead-date-nav" data-month-prev aria-label="Предыдущий месяц" onclick="leadDateMove(-1)">${overviewArrow('left')}</button><strong>${monthTitle}</strong><button type="button" class="date-popup__nav lead-date-nav" data-month-next aria-label="Следующий месяц" onclick="leadDateMove(1)">${overviewArrow()}</button></div><div class="date-popup__grid">${grid}</div><div class="lead-date-hint">${d.mode==="range"?(d.pending?"Выберите дату окончания":"Выберите начало и окончание"):d.mode==="from"?"Включая выбранную дату и все последующие":"Включая выбранную дату и все предыдущие"}</div><div class="date-popup__actions"><button type="button" class="date-popup__action" onclick="applyLeadDate(true)">Очистить</button><button type="button" class="btn lead-date-apply" ${ready?"":"disabled"} onclick="applyLeadDate()">Применить</button></div>`;
  if(d.adminKey==='audit'){const times=document.createElement('div');times.className='a18-time-fields';times.innerHTML=`<label>Время начала<input type="time" aria-label="Время начала" value="${esc(d.startTime||'')}" ${d.from?'':'disabled'} oninput="leadDateDraft.startTime=this.value"></label><label>Время окончания<input type="time" aria-label="Время окончания" value="${esc(d.endTime||'')}" ${d.to?'':'disabled'} oninput="leadDateDraft.endTime=this.value"></label>`;controlPopup.querySelector('.date-popup__actions').before(times);}
  positionControlPopup();
}
function leadKanban(rows) {
  const statuses=window.lfilter && window.lfilter!=="ALL"?[window.lfilter]:leadStatusKeys;
  const tones={NEW:"blue",CONTACT_ATTEMPTED:"amber",CONTACTED:"green",DISCUSSION:"violet",WON:"green",LOST:"red",REJECTED:"red",WITHDRAWN:"gray"};
  return `<div class="lead-board-note">${I("help")} Перетаскивайте карточки между допустимыми статусами или нажмите, чтобы открыть заявку.</div><div class="lead-board" tabindex="0" aria-label="Канбан заявок">${statuses.map(status=>{const items=rows.filter(l=>l.status===status);return `<section class="lead-column lead-column--${tones[status]||'gray'}" data-lead-column="${status}" ondragover="leadDragOver(event,this)" ondragleave="leadDragLeave(event,this)" ondrop="leadDrop(event,this)"><header><span class="lead-column-dot"></span><strong>${esc(states[status][0])}</strong><span class="lead-column-count">${items.length}</span></header><div class="lead-column-body">${items.length?items.map(l=>`<button type="button" draggable="true" class="lead-kanban-card" data-lead-id="${esc(l.id)}" ondragstart="leadDragStart(event,this)" ondragend="leadDragEnd()" onclick="partnerLead(this.dataset.leadId)"><span class="lead-kanban-top"><small>${esc(l.id)}</small>${overviewArrow()}</span><strong class="lead-kanban-event">${esc(l.event || 'Событие')}</strong><span class="lead-person"><span class="lead-avatar">${leadInitials(l.name)}</span><span>${esc(l.name || 'Клиент')}</span></span><span class="lead-kanban-meta"><span>${I('calendar')}${dateFmt(l.date)}</span><span>${I('users')}${l.guests || '—'} гостей</span></span><span class="lead-kanban-budget">${l.budget?fmt(l.budget):'Бюджет не указан'}</span></button>`).join(''):'<div class="lead-column-empty">Нет заявок</div>'}</div></section>`}).join('')}</div>`;
}
let leadDragId="";
function leadDragStart(e,el) { leadDragId=el.dataset.leadId; e.dataTransfer.setData('text/plain',leadDragId); e.dataTransfer.effectAllowed='move'; el.classList.add('dragging'); }
function leadDragEnd() { leadDragId=""; document.querySelectorAll('.lead-column.drop-ready,.lead-kanban-card.dragging').forEach(el=>el.classList.remove('drop-ready','dragging')); }
function leadDragOver(e,col) { const l=S.partnerLeads.find(x=>x.id===leadDragId); if(l && (leadTransitions[l.status]||[]).includes(col.dataset.leadColumn)) {e.preventDefault(); e.dataTransfer.dropEffect='move'; col.classList.add('drop-ready');} }
function leadDragLeave(e,col) { if(!col.contains(e.relatedTarget)) col.classList.remove('drop-ready'); }
function leadDrop(e,col) { e.preventDefault(); const id=leadDragId; const l=S.partnerLeads.find(x=>x.id===id), next=col.dataset.leadColumn; leadDragEnd(); if(l && (leadTransitions[l.status]||[]).includes(next)) partnerLead(id,next); }
function leadResults() {
  const {event,from,to,query}=leadFilters;
  const terms=leadSearchNorm(query).split(' ').filter(Boolean);
  const rows=S.partnerLeads.filter(l=>{
    const text=leadSearchNorm([l.id,l.name,l.event,l.note,S.listings.find(x=>x.id===l.listing)?.name].join(' '));
    return (!window.lfilter || window.lfilter==='ALL' || l.status===window.lfilter) && (event==='ALL' || l.event===event) && (!from || (l.date && l.date>=from)) && (!to || (l.date && l.date<=to)) && terms.every(t=>text.includes(t));
  });
  const heading=`<div class="lead-results-head"><h2>Заявки <span class="overview-total">${rows.length}</span></h2><small>Показано ${rows.length} из ${S.partnerLeads.length}</small></div>`;
  if (!rows.length) return heading+`<div class="lead-empty"><span class="lead-empty__icon">${I("search")}</span><h3>${S.partnerLeads.length ? "Ничего не найдено" : "Пока нет заявок"}</h3><p>${S.partnerLeads.length ? "Измените параметры фильтра или поисковый запрос." : "Новые обращения клиентов появятся здесь."}</p>${leadFiltersActive() ? btn("Сбросить фильтры","clearLeadFilters()","sec","reset") : ""}</div>`;
  if(leadView==='kanban') return heading+leadKanban(rows);
  return heading+`<div class="lead-list"><div class="lead-list__head" aria-hidden="true"><span>Клиент / ID</span><span>Событие</span><span>Дата события</span><span>Гости</span><span>Бюджет</span><span>Статус</span><span></span></div>${rows.map(l=>`<button type="button" class="lead-row" data-lead-id="${esc(l.id)}" onclick="partnerLead(this.dataset.leadId)"><span class="lead-person"><span class="lead-avatar">${leadInitials(l.name)}</span><span class="lead-person__text"><strong>${esc(l.name || "Клиент")}</strong><small>${esc(l.id)}</small></span></span><span class="lead-row__event">${esc(l.event || "Не указано")}</span><span class="lead-row__date">${dateFmt(l.date)}</span><span class="lead-row__guests">${l.guests || "—"}</span><span class="lead-row__budget">${l.budget ? fmt(l.budget) : "—"}</span><span class="lead-row__status">${leadStatus(l.status)}</span><span class="lead-row__arrow">${overviewArrow()}</span></button>`).join("")}</div>`;
}
function leadTable() {
  const events=[...new Set(["Свадьба","Юбилей","Корпоратив","Другое",...S.partnerLeads.map(l=>l.event).filter(Boolean)])];
  const change='onchange="applyLeadFilters()"';
  return `<section class="lead-toolbar" aria-label="Фильтры заявок"><div class="lead-toolbar__head"><span class="lead-toolbar__title">${I("filter")} Фильтры</span><button type="button" id="lead-reset" class="lead-reset" onclick="clearLeadFilters()" ${leadFiltersActive()?"":"disabled"}>${I("reset")} Сбросить</button></div><div class="lead-filter-grid"><div class="lead-search-field"><label for="lead-query">Поиск</label><div class="lead-search-input">${I('search')}<input type="search" id="lead-query" value="${esc(leadFilters.query || '')}" placeholder="Имя, ID или событие" oninput="applyLeadFilters()" autocomplete="off"><button type="button" id="lead-search-clear" aria-label="Очистить поиск" onclick="clearLeadSearch()" ${leadFilters.query?'':'hidden'}>${I('x')}</button></div></div>${field("Статус",select("lfilter",[["ALL","Все статусы"],...leadStatusKeys.map(k=>[k,states[k][0]])],window.lfilter || "ALL",change))}${field("Тип события",select("lead-event",[["ALL","Все события"],...events],leadFilters.event,change))}<div class="lead-date-field"><label for="lead-date-trigger">Дата события</label><button type="button" id="lead-date-trigger" class="custom-control__trigger lead-date-trigger" aria-haspopup="dialog" aria-expanded="false" onclick="openLeadDatePicker(this)">${leadDateTriggerContent()}</button></div></div></section><section id="lead-results" aria-live="polite">${leadResults()}</section>`;
}
function leadFact(icon,label,value) { return `<div class="lead-detail__fact">${I(icon)}<span><small>${label}</small><strong>${esc(value)}</strong></span></div>`; }
function leadReasonVisibility() {
  const required=["LOST","REJECTED"].includes(get("nextstatus"));
  const reason=document.getElementById("lead-reason-field");
  if (reason) reason.hidden=!required;
}
function partnerLead(id, preferredStatus) {
  const l=S.partnerLeads.find(x=>x.id===id);
  if (!l) return toast("Заявка не найдена","error");
  const options=leadTransitions[l.status] || [];
  const listing=S.listings.find(x=>x.id===l.listing);
  const history=(l.history || []).map((status,i)=>`<li><span class="lead-history-dot"></span><span class="lead-history-copy">${leadStatus(status)}${i===(l.history || []).length-1 && l.reason ? `<small>Причина: ${esc(l.reason)}</small>` : ""}</span></li>`).join("");
  openModal("Заявка "+esc(id),`<div class="lead-detail"><header class="lead-detail__hero">${leadStatus(l.status)}<h3>${esc(l.event || "Событие")}</h3><p>${esc(listing?.name || V(l.listing).name)}</p></header><section class="lead-detail__section"><h3>Параметры мероприятия</h3><div class="lead-detail__facts">${leadFact("calendar","Дата события",dateFmt(l.date))}${leadFact("users","Количество гостей",l.guests ? l.guests+" гостей" : "Не указано")}${leadFact("wallet","Бюджет",l.budget ? fmt(l.budget) : "Не указан")}${leadFact("hall","Предложение",listing?.name || V(l.listing).name)}</div></section><section class="lead-detail__section"><h3>Клиент</h3><div class="lead-detail__contact"><span class="lead-avatar">${leadInitials(l.name)}</span><div><strong>${esc(l.name || "Клиент")}</strong><span>+7 (700) 000-00-00</span><small>Демонстрационный контакт</small></div></div></section><section class="lead-detail__section"><h3>Комментарий клиента</h3><div class="lead-detail__note">${esc(l.note?.trim() || "Комментарий не оставлен.")}</div></section><section class="lead-detail__section"><h3>История заявки</h3><ol class="lead-detail__history"><li><span class="lead-history-dot"></span><span class="lead-history-copy"><strong>Заявка поступила</strong></span></li>${history}</ol></section><section class="lead-detail__section lead-detail__action"><h3>Управление статусом</h3>${options.length ? `${field("Следующий статус",select("nextstatus",options.map(k=>[k,states[k][0]]),options.includes(preferredStatus)?preferredStatus:options[0],'onchange="leadReasonVisibility()"'))}<div id="lead-reason-field" hidden>${field("Причина отказа / потери",select("reason",[["","Выберите причину"],"Дата занята","Бюджет","Нет ответа клиента","Выбран другой партнёр","Другое"],""))}</div><p class="lead-detail__hint">${I("help")} Подтверждение брони в заявке не изменяет календарь автоматически.</p>${btn("Сохранить статус",`updateLead('${esc(id)}')`,"","check")}` : `<p class="lead-detail__hint">${I("checkCircle")} Заявка завершена. Изменение итогового статуса — через администратора.</p>`}</section></div>`);
  leadReasonVisibility();
}
function updateLead(id) {
  const l=S.partnerLeads.find(x=>x.id===id), n=get("nextstatus");
  if (!l || !(leadTransitions[l.status] || []).includes(n)) return toast("Недоступный переход статуса","error");
  const needsReason=["LOST","REJECTED"].includes(n);
  if (needsReason && !get("reason")) return toast("Укажите причину","error");
  l.status=n;
  l.history=[...(l.history || []),n];
  l.reason=needsReason ? get("reason") : "";
  const cl=S.leads.find(x=>x.id===id);
  if (cl) cl.status=n;
  audit(id+" → "+n);
  closeModal(); render(); toast("Статус сохранён","success");
}
function slotKey(r, d) {
  return `${r}:${S.week}:${d}`;
}
function slot(r, d) {
  return (
    S.slots[slotKey(r, d)] ||
    (r >= defaultHalls.length ? "NEEDS_CHECK" : calStates[
      (r * 3 + d) % 5 === 0
        ? 1
        : (r + d) % 6 === 0
          ? 4
          : (r + d) % 5 === 0
            ? 2
            : (r + d) % 7 === 0
              ? 3
              : 0
    ])
  );
}
function calDate(d) {
  let dt = new Date("2027-06-14T12:00:00");
  dt.setDate(dt.getDate() + S.week * 7 + d);
  return dt.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
  });
}
function calendar(compact = false) {
  return `<div class="row between" style="margin-bottom:14px"><h2>Календарь доступности</h2>${btn("Подтвердить период", "bulkConfirm()", "soft", "check")}</div><div class="row between" style="margin-bottom:14px"><div class="row calendar-week-nav"><button type="button" class="calendar-week-arrow" onclick="set('week',S.week-1)" aria-label="Предыдущая неделя" title="Предыдущая неделя">${overviewArrow("left")}</button><strong>${calDate(0)} — ${calDate(6)}</strong><button type="button" class="calendar-week-arrow" onclick="set('week',S.week+1)" aria-label="Следующая неделя" title="Следующая неделя">${overviewArrow()}</button></div></div><div class="row" style="margin-bottom:12px">${calStates.map(tag).join("")}</div><div style="overflow:auto"><div class="calendar"><div class="calcell head">Ресурс / дата</div>${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((t, d) => `<div class="calcell head">${t}<br>${calDate(d)}</div>`).join("")}${hallRows().map((r, i) => `<div class="calcell res" data-hall-index="${i}" tabindex="-1">${esc(r.name)}</div>${Array.from({ length: 7 }, (_, d) => `<button class="calcell ${slot(i, d)}" title="${states[slot(i, d)][0]}" onclick="editSlot(${i},${d})">${I(states[slot(i, d)][2])}</button>`).join("")}`).join("")}</div></div><p style="margin-top:12px">Нажмите на слот для изменения статуса. Подтверждение периода не снимает удержания и брони.</p>`;
}
function editSlot(r, d) {
  selectedSlot = [r, d];
  openModal(
    esc(hallRows()[r].name) + " · " + calDate(d),
    `${field(
      "Статус",
      select(
        "slotstatus",
        calStates.map((s) => [s, states[s][0]]),
        slot(r, d),
      ),
    )}${field("Время начала", input("start", "15:00", "time"))}${field("Время окончания", input("end", "21:00", "time"))}${field("Срок HOLD (при удержании)", input("expiry", "", "datetime-local"))}${field("Причина / внешняя запись", input("slotnote", "", "text"))}<div class="notice">Удержание создаётся оператором, не автоматически из заявки. Демо не проверяет реальные пересечения интервалов.</div><br>${btn("Сохранить", "saveSlot()", "", "check")}`,
  );
}
function saveSlot() {
  let [r, d] = selectedSlot,
    n = get("slotstatus");
  if (get("start") >= get("end"))
    return toast("Конец должен быть позже начала", "error");
  if (n === "HOLD" && !get("expiry")) return toast("Укажите срок удержания", "error");
  S.slots[slotKey(r, d)] = n;
  audit(hallRows()[r].name + " " + calDate(d) + " → " + n);
  closeModal();
  render();
  toast("Слот обновлён", "success");
}
function bulkConfirm() {
  openModal(
    "Подтвердить период",
    `<p>Обновить свежесть слотов выбранной недели. Состояния HOLD, CONFIRMED и CLOSED не изменяются. Неизвестный слот не становится свободным.</p><br>${btn("Подтвердить", "audit('Подтверждён период '+calDate(0)+' — '+calDate(6));closeModal();toast('Свежесть периода обновлена (демо)','success')", "", "check")}`,
  );
}
function overviewEmpty(kind) {
  const tasks = kind === 'tasks';
  return `<div class="overview-empty"><svg viewBox="0 0 180 112" fill="none" aria-hidden="true"><ellipse cx="90" cy="102" rx="54" ry="5" fill="#EDE8F7"/><circle cx="88" cy="54" r="47" fill="${tasks?'#E3F4ED':'#F0E9FF'}"/><path d="M25 35v12m-6-6h12M145 75v10m-5-5h10" stroke="${tasks?'#9BCDB8':'#C5B4F1'}" stroke-width="2" stroke-linecap="round"/>${tasks?`<g transform="rotate(-8 87 53)"><rect x="54" y="14" width="66" height="81" rx="10" fill="white" stroke="#B8DCCD" stroke-width="1.5"/><rect x="70" y="9" width="34" height="12" rx="5" fill="#B7DFC9"/><path d="m65 35 4 4 7-8m-11 23 4 4 7-8m-11 23 4 4 7-8" stroke="#3C9871" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 36h23M84 55h23M84 74h17" stroke="#C9E5D9" stroke-width="4" stroke-linecap="round"/></g><circle cx="124" cy="78" r="21" fill="#D5F0E2" stroke="white" stroke-width="3"/><path d="m115 78 6 6 11-12" stroke="#26845C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`:`<g transform="rotate(-9 87 57)"><rect x="58" y="18" width="60" height="58" rx="9" fill="#FBF9FF" stroke="#D4C5F5" stroke-width="1.5"/><path d="M69 32h37M69 41h29" stroke="#D6C8F2" stroke-width="4" stroke-linecap="round"/></g><rect x="43" y="42" width="90" height="52" rx="10" fill="white" stroke="#CDBDF0" stroke-width="1.5"/><path d="m46 49 35 25a11 11 0 0 0 14 0l35-25" stroke="#A994E2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="m46 87 26-20m58 20-26-20" stroke="#E2D7F6" stroke-width="2"/><circle cx="132" cy="37" r="17" fill="#E5DAFF" stroke="white" stroke-width="3"/><path d="M132 29v16m-8-8h16" stroke="#8158D9" stroke-width="2.5" stroke-linecap="round"/>`}</svg><strong>${tasks?'Все задачи выполнены':'Новых заявок пока нет'}</strong><p>${tasks?'На сегодня всё готово. Новые задачи появятся здесь.':'Когда клиент отправит заявку, она появится здесь.'}</p></div>`;
}
const listingSocials = [['instagram','Instagram'],['whatsapp','WhatsApp'],['telegram','Telegram'],['tiktok','TikTok'],['website','Сайт']];
let listingEditor = null, listingUploadBusy = false;
function listingData(l) {
  const base = l?.id === 1 ? venues[0] : null;
  return {name:l?.name||'',category:l?.category||cats[base?.cat||0][0],description:l?.description??base?.about??'',city:l?.city??(base?'Алматы':''),district:l?.district??base?.district??'',address:l?.address||'',map:l?.map||'',terms:l?.terms||'',socials:{...(l?.socials||{})},photos:Array.isArray(l?.photos)?[...l.photos]:(base?[base.img]:[]),status:l?.status||'DRAFT'};
}
function listingPhotoSrc(p) { return ASSETS[p] || (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p||'')?p:''); }
function listingPhoto(p,alt='Фото предложения') { const src=listingPhotoSrc(p); return src?`<img src="${esc(src)}" alt="${esc(alt)}">`:`<div class="listing-photo-placeholder">${I('camera')}</div>`; }
function listingLocation(l) {return [l.city,l.district,l.address].filter(Boolean).join(' · ');}
let listingFilter = 'ALL';
function setListingFilter(status) {
  listingFilter = status; render();
  document.querySelector('.listing-filter[aria-pressed="true"]')?.focus({preventScroll:true});
}
function listingPage() {
  const all = S.listings, visible=all.filter(l=>listingFilter==='ALL'||l.status===listingFilter);
  const filters=[['ALL','Все карточки','violet'],['PUBLISHED','Опубликовано','green'],['SUBMITTED','На проверке','amber'],['DRAFT','Черновики','gray']];
  return `<div class="listing-overview" role="group" aria-label="Фильтр карточек">${filters.map(([key,label,tone])=>`<button type="button" class="listing-filter filter-${tone}" aria-pressed="${listingFilter===key}" onclick="setListingFilter('${key}')"><span>${key==='ALL'?I('hall'):`<i class="listing-dot ${tone}"></i>`} ${label}</span><strong>${all.filter(l=>key==='ALL'||l.status===key).length}</strong><span class="listing-filter__check">${I('check')}</span></button>`).join('')}</div><div class="listing-results-label"><strong>${filters.find(f=>f[0]===listingFilter)[1]}</strong><small>${visible.length} из ${all.length}</small></div>${!visible.length?`<div class="listing-filter-empty"><div class="resource-empty-icon">${I('hall')}</div><strong>Нет карточек с этим статусом</strong><p>Выберите другой фильтр или создайте новое предложение.</p><button class="linkbtn" onclick="setListingFilter('ALL')">Показать все карточки ${overviewArrow()}</button></div>`:''}<div class="listing-grid">${visible.map(l=>{const d=listingData(l);return `<article class="listing-tile"><button type="button" class="listing-tile__cover" onclick="previewSavedListing(${l.id})" aria-label="Предпросмотр ${esc(l.name)}">${listingPhoto(d.photos[0],l.name)}<span class="listing-tile__status">${tag(l.status)}</span><span class="listing-tile__photos">${I('camera')} ${d.photos.length}</span></button><div class="listing-tile__body"><div class="listing-tile__category">${esc(d.category)}</div><button class="listing-tile__name" onclick="editListing(${l.id})">${esc(d.name)} ${overviewArrow()}</button><p class="listing-tile__location">${I('pin')} ${esc(listingLocation(d)||'Адрес не указан')}</p><p class="listing-tile__desc">${esc(d.description||'Добавьте описание предложения')}</p><div class="listing-tile__actions">${btn('Редактировать',`editListing(${l.id})`,'sec','edit')}${btn('Предпросмотр',`previewSavedListing(${l.id})`,'soft') }</div><div class="listing-tile__links"><button class="linkbtn" onclick="go('resources')">Ресурсы ${overviewArrow()}</button><button class="linkbtn" onclick="go('packages')">Пакеты ${overviewArrow()}</button></div></div></article>`}).join('')}${['ALL','DRAFT'].includes(listingFilter)?`<button class="listing-create" onclick="editListing(0)"><span>${I('plus')}</span><strong>Создать карточку</strong><small>Добавьте новое предложение в каталог</small></button>`:''}</div>`;
}

let hallType='ALL';
const hallTypes={hall:['Зал','hall'],area:['Площадка','pin'],team:['Команда','users'],other:['Другой ресурс','list']};
function hallRows(){return Array.isArray(S.halls)?S.halls:defaultHalls;}
function hallTypeInfo(h){return hallTypes[h.type]||hallTypes.hall;}
function hallPage(){
 return `<div id="hall-results" aria-live="polite">${hallResults()}</div>`;
}
function hallResults(){
 const all=hallRows(),visible=all.map((h,i)=>({h,i}));
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
 return `${!visible.length?`<div class="listing-filter-empty"><div class="resource-empty-icon">${I('hall')}</div><strong>Нет ресурсов</strong><p>Добавьте первый ресурс для управления доступностью.</p><button class="linkbtn" onclick="editHall(-1)">Добавить ресурс ${overviewArrow()}</button></div>`:`<div class="resource-table-wrap" role="region" aria-label="Таблица ресурсов" tabindex="0"><table class="resource-table"><thead><tr><th scope="col">Название</th><th scope="col">Тип</th><th scope="col">Вместимость</th><th scope="col">Буфер</th><th scope="col"><div class="resource-week-heading">Доступность на неделю</div><div class="resource-week resource-week-labels">${days.map(d=>`<span>${d}</span>`).join('')}</div></th><th scope="col" class="resource-actions-heading" aria-label="Открыть ресурс"></th></tr></thead><tbody>${visible.map(({h,i})=>{const info=hallTypeInfo(h),values=days.map((_,d)=>slot(i,d)),free=values.filter(v=>v==='AVAILABLE').length;return `<tr onclick="editHall(${i})" class="resource-row"><td><button class="resource-name" type="button" onclick="event.stopPropagation();editHall(${i})"><span class="resource-symbol">${I(info[1])}</span><span><strong>${esc(h.name)}</strong>${h.description?`<small title="${esc(h.description)}">${esc(h.description)}</small>`:''}</span></button></td><td>${esc(info[0])}</td><td>${h.capacity?esc(h.capacity)+' гостей':'—'}</td><td>${esc(h.buffer)} мин</td><td><div class="resource-week">${values.map((v,d)=>`<span class="resource-day resource-day--${v}" title="${days[d]}, ${calDate(d)}: ${esc(states[v][0])}" aria-label="${days[d]}, ${calDate(d)}: ${esc(states[v][0])}">${I(states[v][2])}</span>`).join('')}</div><small class="resource-free-count">Свободно ${free} из 7</small></td><td><div class="resource-row-actions"><button type="button" class="resource-icon-action" title="Редактировать" aria-label="Редактировать: ${esc(h.name)}" onclick="event.stopPropagation();editHall(${i})">${overviewArrow()}</button></div></td></tr>`}).join('')}</tbody></table></div><div class="resource-legend" aria-label="Обозначения доступности">${calStates.map(v=>`<span><i class="resource-day resource-day--${v}">${I(states[v][2])}</i>${esc(states[v][0])}</span>`).join('')}</div>`}`;
}
function editHall(i){
 const h=hallRows()[i]||{name:'',type:'hall',capacity:'',buffer:60,description:''};
 openObjectSidebar(i<0?'Новый ресурс':'Редактирование ресурса',`<div class="hall-editor"><div class="hall-editor__intro"><span class="hall-summary__icon violet">${I(hallTypeInfo(h)[1])}</span><div><strong>${esc(h.name||'Новый ресурс')}</strong><p>Настройте ресурс для календаря доступности.</p></div></div><section><h3>Основная информация</h3>${field('Название *',input('hall-name',h.name,'text','maxlength="100" placeholder="Например, Команда 1"'))}${field('Тип ресурса',select('hall-type',Object.entries(hallTypes).map(([k,v])=>[k,v[0]]),h.type))}${field('Описание',listingArea('hall-description',h.description||'','Особенности ресурса, оборудование и другие детали'))}</section><section><h3>Параметры бронирования</h3><div class="listing-fields-two">${field('Вместимость, гостей',input('hall-capacity',h.capacity,'number','min="0" max="100000" step="1" placeholder="150"'))}${field('Буфер, мин *',input('hall-buffer',h.buffer,'number','min="0" max="1440" step="1"'))}</div><p class="hall-editor__hint">${I('help')} Буфер — время на подготовку и уборку между мероприятиями. В демо он сохраняется как параметр, но автоматически не блокирует слоты.</p></section></div>${btn(i<0?'Добавить ресурс':'Сохранить изменения',`saveHall(${i})`,'','check')}`);
 const typeField = document.getElementById('hall-type');
 const toggleCapacity = () => {
   document.getElementById('hall-capacity').closest('label').style.display = ['hall','area'].includes(typeField.value) ? '' : 'none';
 };
 typeField.addEventListener('change',toggleCapacity);
 toggleCapacity();
}
function saveHall(i){
 const name=get('hall-name').trim(),type=get('hall-type'),rawCap=['hall','area'].includes(type)?get('hall-capacity'):'',rawBuffer=get('hall-buffer'),capacity=rawCap===''?0:Number(rawCap),buffer=Number(rawBuffer);
 if(!name)return toast('Введите название ресурса','error');
 if(!hallTypes[type]||!Number.isInteger(capacity)||capacity<0||capacity>100000||rawBuffer===''||!Number.isInteger(buffer)||buffer<0||buffer>1440)return toast('Проверьте вместимость и буфер','error');
 const rows=structuredClone(hallRows());if(rows.some((h,j)=>j!==i&&h.name.toLocaleLowerCase('ru-RU')===name.toLocaleLowerCase('ru-RU')))return toast('Ресурс с таким названием уже существует','error');
 const data={name,type,capacity,buffer,description:get('hall-description').trim()};if(i<0)rows.push(data);else rows[i]=data;
 const prev=S.halls,prevAudit=S.audit;S.halls=rows;S.audit=[{time:new Date().toLocaleString('ru-RU'),text:(i<0?'Создан ресурс: ':'Изменён ресурс: ')+name},...S.audit];
 try{localStorage.setItem('toygo-demo-v2',JSON.stringify({...S,user:null}));}catch{if(prev===undefined)delete S.halls;else S.halls=prev;S.audit=prevAudit;return toast('Не удалось сохранить ресурс в браузере','error');}
 closeModal();hallType='ALL';render();toast(i<0?'Ресурс добавлен':'Ресурс обновлён','success');
}

function listingText(id,value,placeholder='',type='text') {return input(id,value,type,`placeholder="${esc(placeholder)}"`);}
function listingArea(id,value,placeholder='') {return `<textarea id="${id}" rows="4" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`;}
function editListing(id) {
  const l=S.listings.find(x=>x.id===id);
  listingEditor={id,draft:listingData(l),previewIndex:0,savedPreview:false};
  renderListingEditor();
}
function renderListingEditor() {
  const e=listingEditor,d=e.draft;
  openObjectSidebar(e.id?'Редактирование карточки':'Новая карточка',`<div class="listing-editor"><div class="listing-editor__intro">${tag(d.status)}<p>Заполните информацию, которую увидят клиенты. Изменения можно сохранить как черновик.</p></div><section><h3>Фотографии</h3><p class="listing-help">До 6 фотографий. Первая — обложка карточки. JPG, PNG или WebP, до 10 МБ за файл.</p><div id="listing-photo-grid" class="listing-photo-grid"></div><input id="listing-photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onchange="uploadListingPhotos(this)"><p id="listing-photo-progress" class="listing-help" aria-live="polite"></p></section><section><h3>Основная информация</h3>${field('Название *',listingText('lname',d.name,'Название предложения'))}${field('Категория',select('lc',cats.map(x=>x[0]),d.category))}${field('Описание',listingArea('ldesc',d.description,'Расскажите об особенностях вашего предложения'))}</section><section><h3>Местоположение</h3><div class="listing-fields-two">${field('Город',listingText('lcity',d.city,'Например, Алматы'))}${field('Район',listingText('ldistrict',d.district,'Название района'))}</div>${field('Адрес',listingText('la',d.address,'Улица, номер дома'))}<div id="listing-map-field" ${d.category===cats[0][0]?"":"hidden"}>${field('Ссылка на 2GIS',listingText('lmap',d.map,'https://2gis.kz/...','url'))}</div></section><section><h3>Условия</h3>${field('Условия бронирования и обслуживания',listingArea('lterms',d.terms,'Предоплата, отмена, ограничения, дополнительные услуги'))}</section><section><h3>Социальные сети и контакты</h3><p class="listing-help">Добавьте ссылки на страницы или мессенджеры.</p>${listingSocials.map(([k,t])=>field(t,listingText('lsocial-'+k,d.socials[k]||'','https://...','url'))).join('')}</section><div class="listing-editor__note">${I('shield')} Публикация выполняется после проверки модератором. Перед отправкой можно посмотреть, как будет выглядеть карточка.</div></div>${btn('Сохранить черновик','saveListing(0,\'DRAFT\')','sec')}${btn('Предпросмотр','previewListingEditor()','','arrow')}`);
  document.querySelector('.object-sidebar').classList.add('listing-sidebar');
  renderListingPhotos();
  document.getElementById("lc").addEventListener("change", e => {
    document.getElementById("listing-map-field").hidden = e.target.value !== cats[0][0];
  });
}
function readListingEditor() {
  const d=listingEditor.draft;
  if (!document.getElementById('lname')) return d;
  Object.assign(d,{name:get('lname').trim(),category:get('lc'),description:get('ldesc').trim(),city:get('lcity').trim(),district:get('ldistrict').trim(),address:get('la').trim(),map:get('lc')===cats[0][0]?get('lmap').trim():'',terms:get('lterms').trim(),socials:Object.fromEntries(listingSocials.map(([k])=>[k,get('lsocial-'+k).trim()]))});
  return d;
}
function renderListingPhotos() {
  const target=document.getElementById('listing-photo-grid'); if(!target||!listingEditor)return;
  const photos=listingEditor.draft.photos;
  target.innerHTML=photos.map((p,i)=>`<div class="listing-photo-edit">${listingPhoto(p)}${i===0?'<span class="listing-cover-label">Обложка</span>':`<button class="listing-cover-action" type="button" onclick="listingSetCover(${i})" title="Сделать обложкой">На обложку</button>`}<button type="button" class="listing-photo-remove" onclick="listingRemovePhoto(${i})" aria-label="Удалить фото ${i+1}">${I('x')}</button></div>`).join('')+(photos.length<6?`<button class="listing-add-photo" type="button" onclick="document.getElementById('listing-photo-input').click()" ${listingUploadBusy?'disabled':''}>${I('plus')}<span>Добавить фото</span></button>`:'');
}
function listingSetCover(i) { const p=listingEditor.draft.photos; p.unshift(p.splice(i,1)[0]);renderListingPhotos(); }
function listingRemovePhoto(i) { listingEditor.draft.photos.splice(i,1);renderListingPhotos(); }
async function compressListingPhoto(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024) throw Error('Выберите JPG, PNG или WebP до 10 МБ');
  const img=new Image(), url=URL.createObjectURL(file);
  try { await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;}); const scale=Math.min(1,1000/Math.max(img.naturalWidth,img.naturalHeight)); const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);let data=c.toDataURL('image/jpeg',.78);for(let q=.65;data.length>220000&&q>=.3;q-=.1)data=c.toDataURL('image/jpeg',q);if(data.length>320000)throw Error('Фото слишком большое после обработки');return data; } finally {URL.revokeObjectURL(url);}
}
async function uploadListingPhotos(el) {
  if(listingUploadBusy)return;const e=listingEditor,files=[...el.files],room=6-e.draft.photos.length;el.value='';if(!files.length)return;listingUploadBusy=true;renderListingPhotos();const progress=document.getElementById('listing-photo-progress');if(progress)progress.textContent='Обработка фотографий…';let errors=0;
  try {for(const f of files.slice(0,room)){try{const data=await compressListingPhoto(f);if(listingEditor!==e||!document.getElementById('listing-photo-grid'))break;e.draft.photos.push(data);}catch{errors++;}}}finally{listingUploadBusy=false;if(listingEditor===e){renderListingPhotos();if(progress?.isConnected)progress.textContent='';}if(errors)toast('Не удалось добавить некоторые фотографии. Проверьте формат и размер.','error');else if(files.length>room)toast('Можно добавить не более 6 фотографий','info');}
}
function listingSafeUrl(url) {try{const u=new URL(url);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function listingValid(d,submit=false) {
  if(!d.name){toast('Введите название карточки','error');return false;}
  if([d.map,...Object.values(d.socials)].some(v=>v&&!listingSafeUrl(v))){toast('Укажите корректные ссылки, начинающиеся с https:// или http://','error');return false;}
  if(submit&&(!d.description||!d.city||!d.photos.length)){toast('Для отправки добавьте фото, описание и город','error');return false;}
  return true;
}
function previewListingEditor() {if(listingUploadBusy)return toast('Дождитесь обработки фотографий','info');readListingEditor();listingEditor.savedPreview=false;listingEditor.previewIndex=0;renderListingPreview();}
function previewSavedListing(id) {const l=S.listings.find(x=>x.id===id);if(!l)return;listingEditor={id,draft:listingData(l),savedPreview:true,previewIndex:0};renderListingPreview();}
function listingPreviewMedia() {const e=listingEditor,d=e.draft,i=e.previewIndex;return `<div class="listing-preview__hero">${listingPhoto(d.photos[i],d.name||'Фото предложения')}${d.photos.length>1?`<button class="listing-preview__prev" aria-label="Предыдущее фото" onclick="listingPreviewStep(-1)">${overviewArrow('left')}</button><button class="listing-preview__next" aria-label="Следующее фото" onclick="listingPreviewStep(1)">${overviewArrow()}</button><span class="listing-preview__counter">${i+1} / ${d.photos.length}</span>`:''}</div>${d.photos.length>1?`<div class="listing-preview__thumbs">${d.photos.map((p,j)=>`<button type="button" class="${i===j?'active':''}" onclick="listingPreviewPick(${j})" aria-label="Фото ${j+1}">${listingPhoto(p)}</button>`).join('')}</div>`:''}`;}
function listingPreviewPick(i){listingEditor.previewIndex=i;document.getElementById('listing-preview-media').innerHTML=listingPreviewMedia();}
function listingPreviewStep(step){const e=listingEditor;listingPreviewPick((e.previewIndex+step+e.draft.photos.length)%e.draft.photos.length);}
function renderListingPreview() {
  const e=listingEditor,d=e.draft,links=listingSocials.filter(([k])=>listingSafeUrl(d.socials[k]));
  openObjectSidebar('Предпросмотр карточки',`<div class="listing-preview"><div class="listing-preview__note">${I('help')} Так предложение будет выглядеть для клиента. Это предварительный просмотр.</div><div id="listing-preview-media">${listingPreviewMedia()}</div><div class="listing-preview__category">${esc(d.category)}</div><h2>${esc(d.name||'Название предложения')}</h2><p class="listing-preview__location">${I('pin')} ${esc(listingLocation(d)||'Местоположение не указано')}</p><section><h3>О предложении</h3><p>${esc(d.description||'Описание пока не добавлено')}</p></section><section><h3>Местоположение</h3><p>${esc(listingLocation(d)||'Адрес пока не указан')}</p>${d.category===cats[0][0]&&listingSafeUrl(d.map)?`<a class="listing-external" href="${esc(listingSafeUrl(d.map))}" target="_blank" rel="noopener noreferrer">${I('map')} Открыть в 2GIS ${overviewArrow()}</a>`:''}</section><section><h3>Условия</h3><p>${esc(d.terms||'Условия уточняются у партнёра.')}</p></section>${links.length?`<section><h3>Социальные сети</h3><div class="listing-social-links">${links.map(([k,t])=>`<a class="listing-external" href="${esc(listingSafeUrl(d.socials[k]))}" target="_blank" rel="noopener noreferrer">${esc(t)} ${overviewArrow()}</a>`).join('')}</div></section>`:''}</div>${e.savedPreview?btn('Редактировать',`editListing(${e.id})`,'','edit'):btn('К редактированию','renderListingEditor()','sec','edit')+btn('На модерацию','saveListing(0,\'SUBMITTED\')','','check')}`);
  document.querySelector('.object-sidebar').classList.add('listing-sidebar');
}
function saveListing(id,status) {
  if(listingUploadBusy)return toast('Дождитесь обработки фотографий','info');
  const e=listingEditor;if(!e)return;const d=readListingEditor();if(!listingValid(d,status==='SUBMITTED'))return;
  const old=JSON.stringify(S), listingId=e.id||Date.now(), previous=S.listings.find(x=>x.id===listingId);
  const data={...structuredClone(d),id:listingId,status};
  if(previous)Object.assign(previous,data);else S.listings.push(data);
  if(status==='SUBMITTED') {const pending=S.moderation.find(x=>x.listingId===listingId&&x.status==='SUBMITTED');if(pending)pending.name=d.name;else S.moderation.push({id:'M-'+Date.now(),listingId,name:d.name,org:'Grand Hall',status});}
  S.audit.unshift({time:new Date().toLocaleString('ru-RU'),text:'Карточка '+d.name+' → '+status});
  try{localStorage.setItem('toygo-demo-v2',JSON.stringify({...S,user:null}));}catch{S=JSON.parse(old);return toast('Не хватает места в браузере. Удалите часть фотографий и попробуйте снова.','error');}
  closeModal();listingEditor=null;render();toast(status==='SUBMITTED'?'Карточка отправлена на модерацию':'Черновик сохранён','success');
}

const defaultPackages14 = [
  {id:1,name:'Стандарт',resource:0,price:25000,unit:'guest',min:'',includes:'',extras:'',status:'ACTIVE'},
  {id:2,name:'Премиум',resource:0,price:35000,unit:'guest',min:'',includes:'',extras:'',status:'ACTIVE'}
];
const defaultReviews14 = [{id:1,author:'Алия',type:'Коммуникация',rating:5,comment:'',reply:''}];
const packageUnits14={guest:'за гостя',event:'за мероприятие',hour:'за час'};
let packageFilter14='ALL',reviewFilter14='ALL',reviewRating14='ALL',reviewType14='ALL';
function packages14(){return Array.isArray(S.packages)?S.packages:defaultPackages14;}
function reviews14(){return Array.isArray(S.partnerReviews)?S.partnerReviews:defaultReviews14;}
function packageResource14(p){return hallRows()[p.resource]?.name || 'Без привязки к ресурсу';}
function savePartnerData14(key,rows,message){
  const next={...S,[key]:rows,audit:[{time:new Date().toLocaleString('ru-RU'),text:message},...S.audit]};
  try{localStorage.setItem('toygo-demo-v2',JSON.stringify(next));}catch{return toast('Не удалось сохранить данные в браузере','error');}
  S=next;closeModal();render();toast(message,'success');
}
function emptyPartner14(symbol,title,description){return `<div class="p14-empty"><span class="p14-empty-art">${I(symbol)}</span><h3>${title}</h3><p>${description}</p></div>`;}
function tabs14(items,active,fn){return `<div class="p14-tabs" role="group">${items.map(([value,label,count])=>`<button type="button" class="${active===value?'active':''}" aria-pressed="${active===value}" onclick="${fn}('${value}')">${label}<span>${count}</span></button>`).join('')}</div>`;}
function setPackageFilter14(v){packageFilter14=v;render();}
function packagePage14(){
  const all=packages14(),visible=all.filter(p=>packageFilter14==='ALL'||p.status===packageFilter14);
  return title('Пакеты и цены','Управляйте стоимостью услуг и условиями для клиентов',btn('Создать пакет','editPackage14(0)','','plus'))+`<div class="p14-toolbar">${tabs14([['ALL','Все пакеты',all.length],['ACTIVE','Активные',all.filter(p=>p.status==='ACTIVE').length],['ARCHIVED','В архиве',all.filter(p=>p.status==='ARCHIVED').length]],packageFilter14,'setPackageFilter14')}</div>${visible.length?`<div class="p14-packages">${visible.map(p=>`<button type="button" class="p14-package ${p.status==='ARCHIVED'?'archived':''}" onclick="editPackage14(${Number(p.id)})"><div class="p14-package-top"><span class="p14-package-icon">${I('wallet')}</span><span class="p14-state ${p.status==='ACTIVE'?'green':'neutral'}">${p.status==='ACTIVE'?'Активен':'В архиве'}</span></div><h2>${esc(p.name)}</h2><div class="p14-resource">${I('hall')}${esc(packageResource14(p))}</div><div class="p14-price"><strong>${fmt(p.price)}</strong><span>${packageUnits14[p.unit]||''}</span></div><div class="p14-package-details"><div><small>Минимум гостей</small><strong>${p.min?esc(p.min)+' гостей':'Не указан'}</strong></div><div><small>Доплаты</small><strong>${p.extras?'Указаны':'Не указаны'}</strong></div></div><div class="p14-includes"><strong>Что входит</strong>${p.includes?`<ul>${p.includes.split(/\n+/).filter(Boolean).slice(0,3).map(v=>`<li>${I('check')}<span>${esc(v)}</span></li>`).join('')}</ul>${p.includes.split(/\n+/).filter(Boolean).length>3?'<small>И другие услуги</small>':''}`:'<p>Состав услуг пока не заполнен.</p>'}</div><div class="p14-package-bottom"><span>Редактировать пакет</span>${overviewArrow()}</div></button>`).join('')}</div>`:emptyPartner14('wallet','Пакетов пока нет','Создайте пакет или выберите другой статус.')}`;
}
function editPackage14(id){
  const p=packages14().find(x=>x.id===id)||{name:'',resource:'',price:'',unit:'guest',min:'',includes:'',extras:'',status:'ACTIVE'};
  openObjectSidebar(id?'Редактирование пакета':'Новый пакет',`<div class="p14-editor"><section><h3>Основная информация</h3>${field('Название *',input('p14-name',p.name,'text','maxlength="100" placeholder="Например, Стандарт"'))}${field('Ресурс',select('p14-resource',[['','Без привязки'],...hallRows().map((h,i)=>[i,h.name])],p.resource))}${field('Статус',select('p14-status',[['ACTIVE','Активен'],['ARCHIVED','В архиве']],p.status))}</section><section><h3>Стоимость</h3><div class="listing-fields-two">${field('Цена, ₸ *',input('p14-price',p.price,'number','min="0" max="1000000000" step="1"'))}${field('Единица расчёта',select('p14-unit',Object.entries(packageUnits14),p.unit))}</div>${field('Минимум гостей',input('p14-min',p.min,'number','min="1" max="100000" step="1" placeholder="Не указан"'))}<p class="p14-help">Цена — коммерческий ориентир. Итоговая сумма согласуется с клиентом.</p></section><section><h3>Состав и условия</h3>${field('Что входит в пакет',listingArea('p14-includes',p.includes,'Каждую услугу укажите с новой строки'))}${field('Доплаты и ограничения',listingArea('p14-extras',p.extras,'Дополнительные услуги, условия и стоимость'))}</section></div>${btn(id?'Сохранить изменения':'Создать пакет',`savePackage14(${id})`,'','check')}`);
}
function savePackage14(id){
 const name=get('p14-name').trim(),raw=get('p14-price'),price=Number(raw),rawMin=get('p14-min'),min=rawMin===''?'':Number(rawMin),resource=get('p14-resource'),unit=get('p14-unit'),status=get('p14-status');
 if(!name)return toast('Введите название пакета','error');
 if(raw===''||!Number.isInteger(price)||price<0||price>1e9)return toast('Укажите корректную цену','error');
 if(min!==''&&(!Number.isInteger(min)||min<1||min>100000))return toast('Укажите корректное количество гостей','error');
 if(!Object.hasOwn(packageUnits14,unit)||!['ACTIVE','ARCHIVED'].includes(status)||(resource!==''&&!hallRows()[Number(resource)]))return toast('Проверьте параметры пакета','error');
 const rows=structuredClone(packages14());if(rows.some(p=>p.id!==id&&p.name.toLocaleLowerCase('ru-RU')===name.toLocaleLowerCase('ru-RU')&&String(p.resource)===resource))return toast('Пакет с таким названием уже существует для ресурса','error');
 const data={id:id||Date.now(),name,price,min,resource:resource===''?'':Number(resource),unit,status,includes:get('p14-includes').trim(),extras:get('p14-extras').trim()};
 const index=rows.findIndex(p=>p.id===id);if(index<0)rows.push(data);else rows[index]=data;
 packageFilter14='ALL';savePartnerData14('packages',rows,id?'Пакет обновлён':'Пакет создан');
}
function stars14(n){return `<span class="p14-stars" aria-label="${n} из 5">${Array.from({length:5},(_,i)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${i<n?'currentColor':'none'}" stroke="currentColor" stroke-width="1.5"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7 6.6-.9z"/></svg>`).join('')}</span>`;}
function setReviewFilter14(v){reviewFilter14=v;render();}
function setReviewRating14(v){reviewRating14=v;render();}
function setReviewType14(v){reviewType14=v;render();}
function resetReviewFilters14(){reviewFilter14=reviewRating14=reviewType14='ALL';render();}
function reviewPage14(){
 const all=reviews14(),answered=all.filter(r=>r.reply.trim()).length,waiting=all.length-answered,avg=all.length?all.reduce((a,r)=>a+r.rating,0)/all.length:0,visible=all.filter(r=>(reviewFilter14==='ALL'||(reviewFilter14==='ANSWERED'?!!r.reply.trim():!r.reply.trim()))&&(reviewRating14==='ALL'||r.rating===Number(reviewRating14))&&(reviewType14==='ALL'||r.type===reviewType14));
 return title('Отзывы','Следите за оценками и отвечайте клиентам')+`<section class="p14-review-summary"><div class="p14-rating-main"><div class="p14-rating-label">Средняя оценка</div><div class="p14-rating-number">${all.length?avg.toFixed(1).replace('.',','):'—'}<small> / 5</small></div>${stars14(Math.round(avg))}<p>Всего отзывов: ${all.length}</p></div><div class="p14-rating-bars">${[5,4,3,2,1].map(n=>{const count=all.filter(r=>r.rating===n).length;return `<button type="button" class="p14-rating-bar ${reviewRating14===String(n)?'selected':''}" onclick="setReviewRating14(reviewRating14==='${n}'?'ALL':'${n}')" aria-label="Фильтр: ${n} из 5, отзывов ${count}" aria-pressed="${reviewRating14===String(n)}"><span>${n} <span class="p14-star-small">★</span></span><span class="p14-bar-track"><span style="width:${all.length?count/all.length*100:0}%"></span></span><span>${count}</span></button>`}).join('')}</div><div class="p14-response-summary"><span class="p14-rating-label">Ответы на отзывы</span><strong>${answered}<small> из ${all.length}</small></strong><div class="p14-response-track"><span style="width:${all.length?answered/all.length*100:0}%"></span></div><button type="button" class="p14-response-link" onclick="setReviewFilter14('WAITING')">${waiting?`Без ответа: ${waiting}`:'Все отзывы обработаны'} ${overviewArrow()}</button></div></section><div class="p14-review-toolbar">${tabs14([['ALL','Все отзывы',all.length],['WAITING','Без ответа',waiting],['ANSWERED','С ответом',answered]],reviewFilter14,'setReviewFilter14')}<div class="p14-review-filters">${select('p14-rating-filter',[['ALL','Все оценки'],...[5,4,3,2,1].map(n=>[n,n+' из 5'])],reviewRating14,'aria-label="Оценка" onchange="setReviewRating14(this.value)"')}${select('p14-type-filter',[['ALL','Все типы'],...[...new Set(all.map(r=>r.type))]],reviewType14,'aria-label="Тип отзыва" onchange="setReviewType14(this.value)"')}<button type="button" class="p16-reset-icon ${reviewFilter14!=='ALL'||reviewRating14!=='ALL'||reviewType14!=='ALL'?'has-filter':''}" onclick="resetReviewFilters14()" aria-label="Сбросить фильтры" title="Сбросить фильтры">${I('reset')}</button></div></div><div class="p14-review-list">${visible.length?visible.map(r=>`<button type="button" class="p14-review" onclick="editReview14(${Number(r.id)})"><div class="p14-review-head"><span class="p14-avatar">${leadInitials(r.author)}</span><span class="p14-review-author"><strong>${esc(r.author)}</strong><small>${esc(r.type)}</small></span><span class="p14-review-score">${stars14(r.rating)}<strong>${r.rating} / 5</strong></span>${overviewArrow()}</div><div class="p14-review-text">${r.comment?esc(r.comment):'<span class="p14-muted">Оценка без комментария</span>'}</div>${r.reply?`<div class="p14-reply"><strong>${I('mail')} Ответ организации</strong><p>${esc(r.reply)}</p></div>`:''}<div class="p14-review-bottom"><span class="p14-state ${r.reply?'green':'amber'}">${r.reply?'Ответ опубликован в демо':'Без ответа'}</span><span class="p14-review-action">${r.reply?'Изменить ответ':'Ответить'} ${overviewArrow()}</span></div></button>`).join(''):emptyReviews(all.length > 0)}</div>`;
}
function editReview14(id){const r=reviews14().find(x=>x.id===id);if(!r)return;openObjectSidebar('Отзыв клиента',`<div class="p14-editor"><div class="p14-review-detail"><div class="p14-review-head"><span class="p14-avatar">${leadInitials(r.author)}</span><span class="p14-review-author"><strong>${esc(r.author)}</strong><small>${esc(r.type)}</small></span></div><div class="p14-review-score">${stars14(r.rating)} <strong>${r.rating} / 5</strong></div><p>${r.comment?esc(r.comment):'Оценка без комментария'}</p></div><section><h3>Ответ организации</h3>${field('Ваш ответ *',`<textarea id="p14-reply" rows="6" maxlength="2000" placeholder="Поблагодарите клиента за обратную связь" oninput="document.getElementById('p14-reply-count').textContent=this.value.length+' / 2000'">${esc(r.reply)}</textarea>`)}<div id="p14-reply-count" class="p14-counter">${r.reply.length} / 2000</div><p class="p14-help">В демо ответ сохраняется локально. Реальная отправка клиенту не выполняется.</p></section></div>${btn(r.reply?'Сохранить ответ':'Ответить',`saveReview14(${id})`,'','check')}`);}
function saveReview14(id){const reply=get('p14-reply').trim();if(!reply||reply.length>2000)return toast('Введите ответ до 2000 символов','error');const rows=structuredClone(reviews14()),r=rows.find(x=>x.id===id);if(!r)return; r.reply=reply;reviewFilter14='ALL';savePartnerData14('partnerReviews',rows,'Ответ на отзыв сохранён');}

function simpleEdit(t, fields) {
  openModal(
    t,
    fields.map((f, i) => field(f, input("sf" + i, ""))).join("") +
      btn(
        "Сохранить",
        "closeModal();audit('Демо-настройка обновлена');toast('Демонстрационное действие сохранено','success')",
        "",
        "check",
      ),
  );
}
function analytics() {
  return (
    title("Аналитика", "Демонстрационные показатели · не реальные результаты") +
    `<div class="grid g4">${kpi("Валидные лиды", 42, "mail")}${kpi("Свежесть календаря", "84%", "calendar", "var(--mint)")}${kpi("Ответ в 24 ч", "82%", "clock", "var(--amber)")}${kpi("Известный исход", "78%", "chart", "var(--pink)")}</div><div class="section grid g2"><div class="panel stack"><h2>Воронка заявок</h2>${[
      ["Просмотры", 100, 1240],
      ["Заявки", 64, 42],
      ["Контакт", 47, 31],
      ["Обсуждение", 32, 21],
      ["WON", 18, 12],
    ]
      .map(
        ([t, w, n]) =>
          `<div><div class="row between"><strong>${t}</strong><span>${n}</span></div><div class="bar"><span style="width:${w}%"></span></div></div>`,
      )
      .join(
        "",
      )}</div><div class="panel stack"><h2>Качество данных</h2><p>Свежие данные: 84 из 100 запрошенных слотов</p><div class="bar"><span style="width:84%;background:#37a477"></span></div><p>Проверено свободных: 48 из 50 (96%)</p><div class="bar"><span style="width:96%;background:#37a477"></span></div><p>Незрелые и неизвестные исходы не считаются потерянными.</p></div></div>`
  );
}
function admin() {
  switch (S.page) {
    case "overview":
      return (
        title(
          "Обзор платформы",
          "Очереди, качество каталога и операционные показатели",
        ) +
        `<div class="grid g4">${kpi("На модерации", S.moderation.filter((x) => x.status === "SUBMITTED").length, "shield")}${kpi("Партнёры", 8, "users", "var(--mint)")}${kpi("Лиды", 42 + S.leads.length, "mail", "var(--amber)")}${kpi("Ошибки доставки", 1, "bell", "var(--pink)")}</div><div class="section grid g2"><div class="panel stack"><h2>Очередь модерации</h2>${S.moderation.map((x) => `<div class="row between"><strong>${esc(x.name)}</strong>${tag(x.status)}${btn("Проверить", `moderate('${x.id}')`, "sec")}</div>`).join("")}</div><div class="panel stack"><h2>Контроль качества</h2><div class="notice warn">Неактуальные слоты: 16%</div><div class="notice">Один сбой доставки SMS</div>${btn("Открыть аналитику", "go('analytics')", "soft")}</div></div>`
      );
    case "moderation":
      return (
        title(
          "Модерация карточек",
          "Проверка полномочий, содержания и изменений",
        ) +
        table(
          ["ID", "Карточка", "Организация", "Статус", "Действие"],
          S.moderation.map((x) => [
            x.id,
            esc(x.name),
            esc(x.org),
            tag(x.status),
            btn("Проверить", `moderate('${x.id}')`, "sec"),
          ]),
        )
      );
    case "partners":
      return (
        title("Партнёры", "Проверка организаций и полномочий") +
        table(
          ["Организация", "Город", "Верификация", "Действие"],
          [
            [
              "Grand Hall",
              "Алматы",
              tag("ACTIVE"),
              btn(
                "Профиль",
                "simpleEdit('Grand Hall — проверка',['Полномочия','Комментарий','Статус'])",
                "sec",
              ),
            ],
            [
              "Terrace Group",
              "Алматы",
              tag("SUBMITTED"),
              btn(
                "Проверить",
                "simpleEdit('Terrace Group — проверка',['Подтверждение','Решение'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "leads":
      return (
        title("Лиды и споры", "История, качество и контроль исходов") +
        table(
          ["ID", "Предложение", "Статус", "Подтверждение клиента", "Действие"],
          S.leads.length
            ? S.leads.map((l) => [
                l.id,
                V(l.listing).name,
                tag(l.status),
                l.clientConfirmed ? "Подтверждено" : "Нет данных",
                btn("История", `clientLead('${l.id}')`, "sec"),
              ])
            : [
                [
                  "TG-1042",
                  "Grand Hall",
                  tag("NEW"),
                  "Нет данных",
                  btn(
                    "История",
                    "openModal('TG-1042','<p>Демо-заявка. Контакт маскирован.</p>')",
                    "sec",
                  ),
                ],
              ],
        )
      );
    case "categories":
      return (
        title(
          "Категории",
          "Динамические атрибуты и переводы",
          btn(
            "Добавить",
            "simpleEdit('Новая категория',['Название RU','Название KZ','Код'])",
            "",
            "plus",
          ),
        ) +
        table(
          ["Категория", "Атрибуты", "Действие"],
          cats.map((c, i) => [
            `${I(c[1])} ${c[0]}`,
            i === 0 ? "Вместимость, зал, цена" : "Тип услуги, пакет, дата",
            btn(
              "Настроить",
              `simpleEdit('${c[0]}',['Название RU','Название KZ','Атрибут','Обязательность'])`,
              "sec",
            ),
          ]),
        )
      );
    case "audit":
      return (
        title("Журнал аудита", "Действия, выполненные в прототипе") +
        table(
          ["Время", "Действие"],
          S.audit.length
            ? S.audit.map((x) => [esc(x.time), esc(x.text)])
            : [["—", "Пока нет изменений"]],
        )
      );
    case "analytics":
      return analytics();
    case "notifications":
      return (
        title("Доставка уведомлений", "Демонстрационный журнал outbox") +
        table(
          ["Событие", "Канал", "Статус", "Действие"],
          [
            ["Новая заявка", "SMS", tag("ACTIVE"), "—"],
            [
              "Напоминание",
              "SMS",
              "Ошибка провайдера",
              btn(
                "Повторить",
                "audit('Повтор доставки');toast('Повтор запланирован в демо')",
                "sec",
              ),
            ],
          ],
        )
      );
    case "reviews":
      return (
        title("Модерация отзывов", "Проверка содержания и жалоб") +
        table(
          ["Автор", "Тип", "Статус", "Действие"],
          [
            [
              "Алия",
              "Коммуникация",
              tag("SUBMITTED"),
              btn(
                "Решение",
                "simpleEdit('Модерация отзыва',['Решение','Причина'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "plan":
      return (
        title("Тарифы и права", "Настройка entitlement и квот") +
        table(
          ["План", "Лимит", "Действие"],
          ["Start", "Basic", "PRO"].map((p, i) => [
            p,
            i === 0 ? "Настраивается" : "Все адресные лиды",
            btn(
              "Настроить",
              `simpleEdit('${p}',['Цена','Квота','Права'])`,
              "sec",
            ),
          ]),
        )
      );
    case "users":
      return (
        title("Пользователи", "Управление доступом") +
        table(
          ["Пользователь", "Роль", "Статус", "Действие"],
          [
            [
              "Демо-пользователь",
              "Client",
              tag("ACTIVE"),
              btn(
                "Настроить",
                "simpleEdit('Пользователь',['Роль','Причина ограничения'])",
                "sec",
              ),
            ],
            ["Владелец Grand Hall", "Owner", tag("ACTIVE"), "—"],
          ],
        )
      );
    case "dictionaries":
      return (
        title("Справочники", "Города, типы событий и причины") +
        table(
          ["Справочник", "Значения", "Действие"],
          [
            [
              "Города",
              "Алматы",
              btn(
                "Изменить",
                "simpleEdit('Города',['Название RU','Название KZ'])",
                "sec",
              ),
            ],
            [
              "Типы событий",
              "Свадьба, той, юбилей",
              btn("Изменить", "simpleEdit('Типы событий',['Название'])", "sec"),
            ],
            [
              "Причины отказа",
              "Дата, бюджет, вместимость",
              btn(
                "Изменить",
                "simpleEdit('Причины',['Название','Код'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "requests":
      return (
        title(
          "Запросы персональных данных",
          "Удаление, экспорт и отзыв согласия",
        ) +
        empty(
          "Нет активных запросов",
          "Обработка реальных персональных данных отключена.",
          "Журнал аудита",
          "go('audit')",
        )
      );
    default:
      return (
        title("Системные настройки", "Проектные параметры и feature flags") +
        `<div class="panel">${field("Горизонт календаря, мес.", input("hor", 18, "number"))}${field("Лимит пакетной отправки", input("batch", 5, "number"))}${field("Лимит сравнения", input("comp", 4, "number"))}<label class="check"><input type="checkbox" checked> Public MVP</label><label class="check"><input type="checkbox"> Коммерческий биллинг</label>${btn("Сохранить", "audit('Настройки платформы изменены');toast('Демо-настройки сохранены','success')")}</div>`
      );
  }
}
function moderationListingSummary(id) { const l=S.listings.find(x=>x.id===id);if(!l)return '';const d=listingData(l);return `<div class="stack"><div class="listing-preview__hero">${listingPhoto(d.photos[0],d.name)}</div><p>${esc(listingLocation(d))}</p><p>${esc(d.description)}</p><p>${esc(d.terms)}</p>${d.category===cats[0][0]&&listingSafeUrl(d.map)?`<a class="listing-external" href="${esc(listingSafeUrl(d.map))}" target="_blank" rel="noopener noreferrer">2GIS</a>`:''}${listingSocials.filter(([k])=>listingSafeUrl(d.socials[k])).map(([k,t])=>`<a class="listing-external" href="${esc(listingSafeUrl(d.socials[k]))}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}</div>`; }
function moderate(id) {
  let x = S.moderation.find((x) => x.id === id);
  openModal(
    "Проверка " + esc(x.name),
    `<div class="stack"><h3>${esc(x.org)}</h3>${tag(x.status)}<div class="notice">Проверка медиа, контактов и подтверждения полномочий.</div>${x.listingId ? moderationListingSummary(x.listingId) : ""}${field(
      "Решение",
      select(
        "modres",
        [
          ["PUBLISHED", "Одобрить"],
          ["CHANGES_REQUESTED", "На доработку"],
          ["REJECT", "Отклонить"],
        ],
        ["PUBLISHED","CHANGES_REQUESTED","REJECT"].includes(x.status)?x.status:"PUBLISHED",
      ),
    )}${field("Комментарий", `<textarea id="modnote">${esc(x.note||'')}</textarea>`)}${btn("Применить", `modSave('${id}')`, "", "check")}</div>`,
  );
}
function modSave(id) {
  let x = S.moderation.find((x) => x.id === id),
    n = get("modres");
  if (n !== "PUBLISHED" && !get("modnote").trim())
    return toast("Укажите причину", "error");
  x.status = n;
  x.note = get('modnote').trim();
  let l = S.listings.find((l) => x.listingId ? l.id === x.listingId : l.name === x.name);
  if (l) l.status = n;
  audit(id + " → " + n);
  closeModal();
  render();
  toast("Решение модератора сохранено", "success");
}
function legalPage() {
  const sections = [
    ["rules","Правила использования","shield",`<p>TOYGO помогает найти площадки и услуги для мероприятий, сравнить предложения и связаться с партнёрами. В интерактивной версии представлены условные предложения, цены, контакты и сведения о доступности.</p><p>Проверяйте стоимость, свободные даты и условия непосредственно у партнёра. Отправка заявки не является бронированием, договором или оплатой. В демо-версии TOYGO не принимает платежи.</p>`],
    ["data","Какие данные используются","file",`<p>При использовании прототипа могут сохраняться:</p><ul><li>адрес электронной почты в Supabase Auth и данные сессии в браузере;</li><li>избранные предложения, сравнения и параметры поиска;</li><li>параметры мероприятий, бюджет, заметки и история заявок;</li><li>статусы заявок и настройки демонстрационного интерфейса;</li><li>карточки партнёра, включая загруженные фотографии и ссылки.</li></ul><p>Кроме адреса для входа не вводите реальные персональные, платёжные или конфиденциальные данные.</p>`],
    ["use","Как используются данные","users",`<p>Данные нужны для демонстрации входа, персональных списков, планирования мероприятий и обработки заявок. Они сохраняются в локальном хранилище браузера (localStorage), чтобы состояние прототипа восстанавливалось при следующем открытии.</p><p>Supabase Auth проверяет код и хранит аккаунт. Адрес передаётся почтовому сервису для доставки письма. Заявки и передача контактов партнёру имитируются внутри прототипа; фактической отправки данных внешним партнёрам нет.</p>`],
    ["manage","Управление и очистка данных","reset",`<p>Выход из профиля завершает сеанс на этом устройстве, но не удаляет сохранённые списки и заявки. Чтобы удалить локальные изменения и восстановить исходное состояние, воспользуйтесь кнопкой ниже. Будут сброшены избранное, сравнения, заявки, настройки в этом браузере. Аккаунт и сеанс входа сохранятся.</p><div class="legal-reset">${btn("Очистить демо-данные", "resetDemo()", "danger", "reset")}</div>`],
    ["help","Вопросы и поддержка","help",`<p>Ознакомьтесь с разделом помощи, чтобы узнать, как искать предложения, отправлять заявки и планировать мероприятие. У прототипа нет действующей службы поддержки или оператора персональных данных, указанного в исходных материалах.</p>${btn("Перейти в раздел помощи", "go('help')", "sec", "arrow")}`],
  ];
  return `<div class="legal-page"><div class="legal-breadcrumb"><button onclick="go('home')">Главная</button><span>/</span><span>Правила и данные</span></div><header class="legal-hero"><div><span class="eyebrow">TOYGO · Доверие и прозрачность</span><h1>Правила и данные</h1><p>Как работает сервис, какие данные сохраняются и как вы можете ими управлять.</p></div><span class="legal-hero__icon">${I("shield")}</span></header><div class="legal-demo-note">${I("help")}<div><strong>Демонстрационная версия</strong><p>Этот раздел описывает работу текущего прототипа. Для запуска реального сервиса потребуются утверждённые условия и политика обработки персональных данных.</p></div></div><div class="legal-layout"><nav class="legal-nav" aria-label="Содержание"><strong>Содержание</strong>${sections.map(([id,title,ic])=>`<button onclick="document.getElementById('legal-${id}').scrollIntoView({behavior:'smooth',block:'start'})">${I(ic)}<span>${title}</span></button>`).join("")}</nav><div class="legal-content">${sections.map(([id,title,ic,body],i)=>`<section id="legal-${id}" class="legal-section"><div class="legal-section__heading"><span>${String(i+1).padStart(2,"0")}</span><h2>${title}</h2></div>${body}</section>`).join("")}</div></div></div>`;
}
function misc() {
  if (S.page === "join")
    return `<section class="hero"><div class="herotxt"><div class="eyebrow">TOYGO для бизнеса</div><h1>Ваши услуги — нужным клиентам</h1><p>Получайте адресные заявки, управляйте доступностью и отслеживайте исходы.</p>${btn("Демо кабинета партнёра", "switchRole('partner')")}</div><img class="heroart" src="${ASSETS.hero}" alt="Праздник"></section><div class="section grid g3">${[
      ["mail", "Подготовленные заявки"],
      ["calendar", "Удобный календарь"],
      ["chart", "Понятная аналитика"],
    ]
      .map(
        ([i, t]) =>
          `<div class="panel"><span class="tag">${I(i)}</span><h3 style="margin-top:12px">${t}</h3></div>`,
      )
      .join("")}</div>`;
  return `<h1>Как это работает</h1><div class="section grid g3">${[
    ["search", "Поиск", "Найдите подходящий зал или команду."],
    ["mail", "Заявка", "Отправьте параметры события и получите контакт."],
    ["check", "Согласование", "Партнёр подтверждает дату и условия напрямую."],
  ]
    .map(
      ([i, t, d]) =>
        `<div class="panel stack"><span class="tag">${I(i)}</span><h3>${t}</h3><p>${d}</p></div>`,
    )
    .join(
      "",
    )}</div><div class="section">${btn("Начать поиск", "go('catalog')")}</div>`;
}
function render() {
  if (catalogMap) { catalogMap.remove(); catalogMap = null; }
  closeProfile();
  closeNotifications();
  if (S.role === "client" && S.page === "account") { S.page = "home"; save(); }
  closeControlPopup();
  let p = S.page,
    body =
      S.role === "client"
        ? (
            {
              home,
              catalog,
              detail,
              favorites: favorite,
              compare,
              mytoy,
              leads: clientLeads,
              legal: legalPage,
              notifications,
              help: helpPage,
              join: partnerPage,
            }[p] || misc
          )()
        : "";
  document.getElementById("app").innerHTML =
    (S.role === "client"
      ? header() + `<main class="wrap">${body}</main>` + footer()
      : workspace()) + demo();
  enhanceControls(document.getElementById("app"));
  initCatalogMap();
  const calendar = document.getElementById("availability-calendar");
  if (calendar)
    showDatePicker(document.getElementById("availability-date"), calendar);
}
function resetDemo() {
  if (!confirm("Сбросить все демонстрационные изменения?")) return;
  S = {...structuredClone(initial),user:S.user};
  listingFilter="ALL"; hallType="ALL";
  packageFilter14=reviewFilter14=reviewRating14=reviewType14="ALL";
  analyticsMonth15=teamFilter15="ALL"; feedbackScore15=null; Object.keys(a17Filters).forEach(k=>delete a17Filters[k]); analyticsPeriod16={from:"",to:"",mode:"month"}; partnerNavCollapsed16=false; partnerNavMobile16=false; try{localStorage.removeItem("toygo-partner-nav16")}catch(e){};
  window.lfilter = "ALL";
  leadFilters = {event:"ALL",from:"",to:"",query:""};
  save();
  render();
  toast("Демо сброшено", "success");
}
// Partner workspace redesign: analytics, team, plan, settings, feedback.
let analyticsMonth15='ALL', teamFilter15='ALL', feedbackScore15=null;
const teamRoles15={Owner:'Владелец',Operator:'Оператор',Manager:'Менеджер'};
const teamStatus15={ACTIVE:'Активен',INVITED:'Приглашён',DISABLED:'Отключён'};
const teamDefaults15=[{id:1,name:'Демо-владелец',role:'Owner',status:'ACTIVE',phone:'',resource:'ALL'},{id:2,name:'Оператор',role:'Operator',status:'ACTIVE',phone:'',resource:'ALL'}];
const orgDefaults15={name:'Grand Hall Алматы',phone:'+7 700 000 00 00',email:'',city:'Алматы',sms:true,inapp:true,calendar:true,review:true};
const plans15=[{id:'Start',price:0,desc:'Базовый профиль',features:['Профиль организации','Базовый доступ к платформе']},{id:'Basic',price:25000,desc:'Работа с адресными лидами',features:['Базовый профиль','Все адресные лиды']},{id:'PRO',price:50000,desc:'Расширенная аналитика',features:['Все адресные лиды','Расширенная аналитика']}];
function team15(){return Array.isArray(S.partnerTeam)?S.partnerTeam:teamDefaults15;}
function org15(){return {...orgDefaults15,...S.partnerOrg};}
function currentPlan15(){return plans15.find(p=>p.id===S.partnerPlan)||plans15[0];}
function feedback15(){return Array.isArray(S.partnerFeedback)?S.partnerFeedback:[];}
function metric15(label,value,iconName,tone,act,detail){return overviewMetric(label,value,iconName,tone,act,detail);}
let partnerNavCollapsed16=false,partnerNavMobile16=false;
try{partnerNavCollapsed16=localStorage.getItem('toygo-partner-nav16')==='1'}catch(e){}
const partnerNavMedia16=matchMedia('(max-width:720px)');
function partnerNavExpanded16(){return partnerNavMedia16.matches?partnerNavMobile16:!partnerNavCollapsed16;}
function partnerNavLabel16(){return partnerNavExpanded16()?'Свернуть меню':'Открыть меню';}
function partnerNavIcon16(){return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M${partnerNavExpanded16()?'16 9l-3 3 3 3':'13 9l3 3-3 3'}"/></svg>`;}
function syncPartnerNav16(){const w=document.querySelector('.partner-workspace'),b=document.getElementById('p16-nav-toggle');if(!w||!b)return;w.classList.toggle('nav-collapsed',partnerNavCollapsed16);w.classList.toggle('nav-mobile-open',partnerNavMobile16);b.setAttribute('aria-expanded',String(partnerNavExpanded16()));b.setAttribute('aria-label',partnerNavLabel16());b.title=partnerNavLabel16();b.innerHTML=partnerNavIcon16();}
function togglePartnerNav16(force){if(partnerNavMedia16.matches){partnerNavMobile16=typeof force==='boolean'?force:!partnerNavMobile16;}else{partnerNavCollapsed16=typeof force==='boolean'?!force:!partnerNavCollapsed16;try{localStorage.setItem('toygo-partner-nav16',partnerNavCollapsed16?'1':'0')}catch(e){}}syncPartnerNav16();}
function closeMobilePartnerNav16(){if(partnerNavMobile16){partnerNavMobile16=false;syncPartnerNav16();}}
partnerNavMedia16.addEventListener('change',()=>{partnerNavMobile16=false;syncPartnerNav16()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&partnerNavMobile16){closeMobilePartnerNav16();document.getElementById('p16-nav-toggle')?.focus();}});
let analyticsPeriod16={from:'',to:'',mode:'month'}, analyticsDraft16=null;
function analyticsPeriodLabel16(){const p=analyticsPeriod16;return !p.from?'Все даты событий':p.mode==='month'?monthLabel15(p.from.slice(0,7)):p.from===p.to?dateFmt(p.from):leadDateShort(p.from)+' — '+leadDateShort(p.to);}
function analyticsPeriodButton16(){return `<button type="button" class="p16-period-trigger" aria-haspopup="dialog" aria-expanded="false" onclick="openAnalyticsCalendar16(this)">${I('calendar')}<span>${esc(analyticsPeriodLabel16())}</span>${overviewArrow('right')}</button>`;}
function openAnalyticsCalendar16(trigger){if(controlTrigger===trigger&&controlPopup){closeControlPopup(true);return;}closeControlPopup();const dates=(S.role==='admin'?a17Rows('leads'):S.partnerLeads).map(l=>l.date).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort();const p=analyticsPeriod16,base=new Date((p.from||dates[0]||new Date().toISOString().slice(0,10))+'T12:00:00');analyticsDraft16={...p,year:base.getFullYear(),month:base.getMonth(),pending:false};controlTrigger=trigger;trigger.setAttribute('aria-expanded','true');controlPopup=document.createElement('div');controlPopup.className='control-popup date-popup lead-date-popup p16-calendar';controlPopup.setAttribute('role','dialog');controlPopup.setAttribute('aria-label','Период аналитики');document.body.append(controlPopup);drawAnalyticsCalendar16();}
function analyticsMode16(mode){const d=analyticsDraft16;if(d.mode===mode)return;d.mode=mode;d.from=d.to='';d.pending=false;drawAnalyticsCalendar16();}
function analyticsMove16(step){const d=analyticsDraft16;if(d.mode==='month')d.year+=step;else{const next=new Date(d.year,d.month+step,1);d.year=next.getFullYear();d.month=next.getMonth();}drawAnalyticsCalendar16();}
function analyticsMonthPick16(m){const d=analyticsDraft16;d.month=m;d.from=leadIsoDate(d.year,m,1);d.to=leadIsoDate(d.year,m,new Date(d.year,m+1,0).getDate());drawAnalyticsCalendar16();}
function analyticsDayPick16(key){const d=analyticsDraft16;if(d.pending&&d.from){const first=d.from;d.from=first<key?first:key;d.to=first<key?key:first;d.pending=false;}else{d.from=key;d.to='';d.pending=true;}drawAnalyticsCalendar16();}
function analyticsApply16(clear=false){const d=analyticsDraft16;if(!clear&&(!d.from||!d.to))return;analyticsPeriod16={from:clear?'':d.from,to:clear?'':d.to,mode:d.mode};closeControlPopup(true);render();document.querySelector('.p16-period-trigger')?.focus({preventScroll:true});}
function drawAnalyticsCalendar16(){const d=analyticsDraft16;if(!controlPopup||!d)return;let grid='';const isMonth=d.mode==='month';if(isMonth){grid=Array.from({length:12},(_,m)=>{const key=leadIsoDate(d.year,m,1),sel=d.from===key;return `<button type="button" class="p16-month ${sel?'selected':''}" aria-pressed="${sel}" onclick="analyticsMonthPick16(${m})">${new Date(d.year,m,1).toLocaleDateString('ru-RU',{month:'short'}).replace('.','')}</button>`}).join('');}else{const offset=(new Date(d.year,d.month,1).getDay()+6)%7;grid=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>`<span class="date-popup__weekday">${x}</span>`).join('')+'<span></span>'.repeat(offset);for(let i=1;i<=new Date(d.year,d.month+1,0).getDate();i++){const key=leadIsoDate(d.year,d.month,i),sel=key===d.from||key===d.to,inside=d.from&&d.to&&key>d.from&&key<d.to;grid+=`<button type="button" class="date-popup__day ${sel?'date-popup__selected':''} ${inside?'lead-date-in-range':''}" aria-label="${dateFmt(key)}" aria-pressed="${sel}" onclick="analyticsDayPick16('${key}')">${i}</button>`;}}
controlPopup.innerHTML=`<div class="lead-date-modes" role="group" aria-label="Тип периода">${[['month','Месяц'],['range','Период']].map(([m,t])=>`<button type="button" aria-pressed="${d.mode===m}" onclick="analyticsMode16('${m}')">${t}</button>`).join('')}</div><div class="date-popup__header"><button type="button" class="date-popup__nav lead-date-nav" aria-label="Назад" onclick="analyticsMove16(-1)">${overviewArrow('left')}</button><strong>${isMonth?d.year:new Date(d.year,d.month,1).toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</strong><button type="button" class="date-popup__nav lead-date-nav" aria-label="Вперёд" onclick="analyticsMove16(1)">${overviewArrow()}</button></div><div class="${isMonth?'p16-month-grid':'date-popup__grid'}">${grid}</div><div class="lead-date-summary"><span><small>Начало</small><strong>${leadDateShort(d.from)||'—'}</strong></span><span><small>Окончание</small><strong>${leadDateShort(d.to)||'—'}</strong></span></div><div class="lead-date-hint">${isMonth?'Выберите месяц целиком':d.pending?'Выберите дату окончания':'Выберите начало и окончание периода'}</div><div class="date-popup__actions"><button type="button" class="date-popup__action" onclick="analyticsApply16(true)">Все даты</button><button type="button" class="btn lead-date-apply" ${d.from&&d.to?'':'disabled'} onclick="analyticsApply16()">Применить</button></div>`;positionControlPopup();}
function analyticsCharts16(rows){const dated=rows.filter(l=>/^\d{4}-\d{2}-\d{2}$/.test(l.date)).sort((a,b)=>a.date.localeCompare(b.date));if(!dated.length)return `<section class="p15-panel p16-charts-empty"><h2>Динамика по датам событий</h2>${emptyPartner14('chart','Нет данных','Выберите другой период для построения графиков.')}</section>`;const from=analyticsPeriod16.from||dated[0].date,to=analyticsPeriod16.to||dated.at(-1).date, start=Date.parse(from+'T00:00:00Z'),end=Date.parse(to+'T00:00:00Z'),day=86400000,total=Math.round((end-start)/day)+1,step=Math.max(1,Math.ceil(total/10)),bins=[];let count=0,won=0,budget=0;for(let i=0;i<total;i+=step){const a=new Date(start+i*day).toISOString().slice(0,10),b=new Date(start+Math.min(total-1,i+step-1)*day).toISOString().slice(0,10),items=dated.filter(l=>l.date>=a&&l.date<=b);count+=items.length;won+=items.filter(l=>l.status==='WON').length;budget+=items.reduce((sum,l)=>sum+Math.max(0,Number(l.budget)||0),0);bins.push({a,b,count,won,budget});}const money=n=>new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1}).format(n)+' ₸';const xlab=b=>b.a.slice(5).split('-').reverse().join('.')+(b.a===b.b?'':'–'+b.b.slice(5).split('-').reverse().join('.'));function chart(kind){const isCount=kind==='count',rawMax=Math.max(1,...bins.map(b=>b[kind])),max=isCount&&rawMax>4?Math.ceil(rawMax/4)*4:rawMax,ticks=isCount?Math.min(max,4):4,fractions=Array.from({length:ticks+1},(_,i)=>1-i/ticks);return `<section class="p15-panel p16-chart"><div class="p15-section-head"><div><h2>${isCount?'Заявки накопительным итогом':'Бюджет накопительным итогом'}</h2><p>${isCount?'Подтверждённые и остальные заявки':'Заявленный бюджет, не выручка'}</p></div><strong class="p16-chart-total">${isCount?count:fmt(budget)}</strong></div><div class="p16-chart-scroll"><div class="p16-chart-inner"><div class="p16-chart-axis">${fractions.map(f=>`<span>${isCount?Number((max*f).toFixed(1)):money(max*f)}</span>`).join('')}</div><div class="p16-chart-main"><div class="p16-chart-lines">${'<i></i>'.repeat(ticks+1)}</div><div class="p16-chart-bars">${bins.map(b=>`<div class="p16-bar-col" title="${dateFmt(b.a)} – ${dateFmt(b.b)}: ${isCount?b.count+' заявок, '+b.won+' подтверждено':fmt(b.budget)}"><div class="p16-bar-area"><div class="p16-bar ${isCount?'count':'budget'}" style="height:${b[kind]/max*100}%"><span class="p16-bar-value">${isCount?b.count:money(b.budget)}</span>${isCount&&b.count?`<div class="p16-bar-won" style="height:${b.won/b.count*100}%"></div>`:''}</div></div><span class="p16-bar-date">${xlab(b)}</span></div>`).join('')}</div></div></div></div><div class="p16-chart-legend">${isCount?'<span><i class="blue"></i>Остальные</span><span><i class="green"></i>Подтверждённые</span>':'<span><i class="violet"></i>Общий бюджет</span>'}</div><p class="p15-help">По датам мероприятий; накопление внутри выбранного периода. Статусы текущие, не исторические.</p></section>`}return `<div class="p16-charts">${chart('count')}${chart('budget')}</div>`;}

function analyticsRows15(){const {from,to}=analyticsPeriod16;return S.partnerLeads.filter(l=>(!from||String(l.date||'')>=from)&&(!to||String(l.date||'')<=to));}
function monthLabel15(m){return new Date(m+'-01T12:00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'});}
function analyticGo15(status='ALL'){window.lfilter=status;leadFilters={event:'ALL',from:analyticsPeriod16.from,to:analyticsPeriod16.to,query:''};go('leads');}
function analytics15(){
 const all=S.partnerLeads,months=[...new Set(all.map(l=>String(l.date||'').slice(0,7)).filter(x=>/^\d{4}-\d{2}$/.test(x)))].sort();
 const rows=analyticsRows15(),n=rows.length,won=rows.filter(l=>l.status==='WON').length, fresh=rows.filter(l=>l.status==='NEW').length,discuss=rows.filter(l=>l.status==='DISCUSSION').length,budget=rows.reduce((a,l)=>a+(Number(l.budget)||0),0),known=rows.filter(l=>['WON','LOST','REJECTED','WITHDRAWN'].includes(l.status)).length;
 const tones={NEW:'blue',CONTACT_ATTEMPTED:'amber',CONTACTED:'green',DISCUSSION:'violet',WON:'green',LOST:'red',REJECTED:'red',WITHDRAWN:'neutral'};
 const slots=hallRows().flatMap((_,r)=>Array.from({length:7},(_,d)=>slot(r,d))),needs=slots.filter(s=>s==='NEEDS_CHECK').length,confirmed=slots.length-needs;
 const grouped=Object.entries(rows.reduce((a,l)=>(a[l.event||'Другое']=(a[l.event||'Другое']||0)+1,a),{})).sort((a,b)=>b[1]-a[1]);
 return title('Аналитика','Показатели заявок и доступности ресурсов',analyticsPeriodButton16())+`<div class="grid g4 overview-metrics">${metric15('Всего заявок',n,'mail','blue',"analyticGo15()",'Открыть заявки')}${metric15('Новые заявки',fresh,'mail','amber',"analyticGo15('NEW')",'Требуют внимания')}${metric15('В обсуждении',discuss,'clock','violet',"analyticGo15('DISCUSSION')",'Активные переговоры')}${metric15('Подтверждённые',won,'check','green',"analyticGo15('WON')",'Открыть брони')}</div>${analyticsCharts16(rows)}<div class="p15-analytics-grid"><section class="p15-panel"><div class="p15-section-head"><div><h2>Статусы заявок</h2><p>Распределение по текущему статусу</p></div><span class="p15-count">${n}</span></div>${leadStatusKeys.map(s=>{const count=rows.filter(l=>l.status===s).length;return `<button class="p15-chart-row" onclick="analyticGo15('${s}')"><span>${leadStatus(s)}</span><span class="p15-track"><span class="p15-fill ${tones[s]}" style="width:${n?count/n*100:0}%"></span></span><strong>${count}</strong>${overviewArrow()}</button>`;}).join('')}</section><section class="p15-panel"><div class="p15-section-head"><div><h2>Типы мероприятий</h2><p>По выбранному периоду</p></div></div>${grouped.length?grouped.map(([e,c])=>`<div class="p15-event-row"><div class="row between"><strong>${esc(e)}</strong><span>${c} · ${Math.round(c/n*100)}%</span></div><div class="p15-track"><span class="p15-fill violet" style="width:${c/n*100}%"></span></div></div>`).join(''):emptyPartner14('chart','Нет данных','Выберите другой период.')}<div class="p15-budget"><span>${I('wallet')} Общий бюджет заявок</span><strong>${fmt(budget)}</strong><small>Заявленный бюджет, не выручка</small></div></section><section class="p15-panel"><div class="p15-section-head"><div><h2>Исходы заявок</h2><p>Завершённые статусы и подтверждения</p></div></div><div class="p15-outcome"><div><strong>${n?Math.round(known/n*100):0}%</strong><small>Известный исход</small></div><div><strong>${n?Math.round(won/n*100):0}%</strong><small>Подтверждено от всех</small></div></div><div class="p15-track"><span class="p15-fill green" style="width:${n?known/n*100:0}%"></span></div><p class="p15-help">Незавершённые заявки не считаются отказами. Данные о просмотрах и скорости ответа в прототипе не собираются.</p></section><section class="p15-panel"><div class="p15-section-head"><div><h2>Доступность ресурсов</h2><p>Неделя ${calDate(0)} — ${calDate(6)} · независимо от фильтра заявок</p></div><button class="linkbtn" onclick="go('calendar')">Календарь ${overviewArrow()}</button></div><div class="p15-outcome"><div><strong>${slots.length?Math.round(confirmed/slots.length*100):0}%</strong><small>С определённым статусом</small></div><div><strong>${needs}</strong><small>Требуют уточнения</small></div></div><div class="p15-track"><span class="p15-fill green" style="width:${slots.length?confirmed/slots.length*100:0}%"></span></div><p class="p15-help">${confirmed} из ${slots.length} слотов имеют статус, отличный от «Требует подтверждения». Это не показатель свежести по времени.</p></section></div>`;
}
function teamPage15(){const all=team15(),rows=all.filter(m=>teamFilter15==='ALL'||m.status===teamFilter15);return title('Команда','Сотрудники, приглашения и распределение прав',btn('Пригласить','editTeam15(0)','','plus'))+`<div class="p15-toolbar">${tabs14([['ALL','Все сотрудники',all.length],['ACTIVE','Активные',all.filter(m=>m.status==='ACTIVE').length],['INVITED','Приглашения',all.filter(m=>m.status==='INVITED').length],['DISABLED','Отключённые',all.filter(m=>m.status==='DISABLED').length]],teamFilter15,'setTeamFilter15')}</div>${rows.length?`<div class="tablewrap p15-team-table"><table><thead><tr><th>Сотрудник</th><th>Роль</th><th>Ресурс</th><th>Статус</th><th></th></tr></thead><tbody>${rows.map(m=>`<tr tabindex="0" role="button" aria-label="${esc(m.name)}" onclick="editTeam15(${Number(m.id)})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}"><td><div class="p15-person"><span class="p15-avatar ${m.role==='Owner'?'owner':''}">${leadInitials(m.name)}</span><span><strong>${esc(m.name)}</strong><small>${esc(m.phone||'Демо-профиль')}</small></span></div></td><td>${m.role==='Owner'?I('shield'):''} ${teamRoles15[m.role]||esc(m.role)}</td><td>${esc(teamResource15(m.resource))}</td><td><span class="p14-state ${m.status==='ACTIVE'?'green':m.status==='INVITED'?'amber':'neutral'}">${teamStatus15[m.status]||esc(m.status)}</span></td><td>${overviewArrow()}</td></tr>`).join('')}</tbody></table></div>`:emptyPartner14('users','Сотрудники не найдены','Выберите другой статус или пригласите сотрудника.')}<section class="p15-panel p15-roles"><div class="p15-section-head"><div><h2>Роли и доступ</h2><p>Демонстрационная модель распределения обязанностей</p></div>${I('shield')}</div>${[['Owner','Управление организацией, командой и тарифом'],['Manager','Работа с карточками, ресурсами и заявками'],['Operator','Обработка заявок и управление календарём']].map(([r,d])=>`<div class="p15-role-row"><strong>${teamRoles15[r]}</strong><span>${d}</span></div>`).join('')}<p class="p15-help">Роли сохраняются локально; реальная проверка прав доступа не подключена.</p></section>`;}
function setTeamFilter15(v){teamFilter15=v;render();}
function teamResource15(v){return v==='ALL'||v==null?'Все ресурсы':hallRows()[Number(v)]?.name||'Ресурс не найден';}
function editTeam15(id){const m=team15().find(x=>x.id===id),owner=m?.role==='Owner';if(owner)return openObjectSidebar('Владелец организации',`<div class="p15-editor"><div class="p15-person"><span class="p15-avatar owner">${leadInitials(m.name)}</span><div><h3>${esc(m.name)}</h3><p>Владелец · Все ресурсы</p></div></div><div class="p15-info">${I('shield')} Владелец защищён от изменения роли и отключения в этом прототипе.</div></div>`);openObjectSidebar(m?'Сотрудник':'Пригласить сотрудника',`<div class="p15-editor">${field('Имя сотрудника *',input('p15-team-name',m?.name||'','text','maxlength="100"'))}${field('Рабочий телефон *',input('p15-team-phone',m?.phone||'','tel','placeholder="+7 700 000 00 00" maxlength="20"'))}${field('Роль',select('p15-team-role',[['Manager','Менеджер'],['Operator','Оператор']],m?.role||'Operator'))}${field('Доступ к ресурсу',select('p15-team-resource',[['ALL','Все ресурсы'],...hallRows().map((r,i)=>[String(i),r.name])],m?.resource||'ALL'))}${m?field('Статус',select('p15-team-status',Object.entries(teamStatus15),m.status)):''}<div class="p15-info">${I('help')} ${m?'Изменения прав действуют только в демонстрационных данных.':'Приглашение будет сохранено в демо. SMS не отправляется.'}</div></div>${btn(m?'Сохранить':'Создать приглашение',`saveTeam15(${id})`,'','check')}`);}
function validPhone15(s){return /^(?:7|8)?\d{10}$/.test(s.replace(/\D/g,''));}
function normalizedPhone15(s){return '+7 '+formatPhone(s.replace(/\D/g,'').slice(-10));}
function saveTeam15(id){const name=get('p15-team-name').trim(),phone=get('p15-team-phone').trim(),role=get('p15-team-role'),resource=get('p15-team-resource'),rows=structuredClone(team15()),old=rows.find(x=>x.id===id);if(old?.role==='Owner')return;if(!name||(!phone&&!old)||phone&&!validPhone15(phone))return toast('Укажите имя и корректный телефон','error');const normalized=phone?normalizedPhone15(phone):'';if(normalized&&rows.some(m=>m.id!==id&&m.phone===normalized))return toast('Сотрудник с этим номером уже существует','error');const data={id:id||Date.now(),name,phone:normalized,role,resource,status:id?get('p15-team-status'):'INVITED'};if(old)Object.assign(old,data);else rows.push(data);teamFilter15='ALL';savePartnerData14('partnerTeam',rows,id?'Данные сотрудника обновлены':'Приглашение сохранено в демо');}
function planPage15(){const active=currentPlan15();return title('Тариф','Текущий доступ и возможности платформы')+`<section class="p15-plan-current"><div><span class="p15-plan-kicker">${I('wallet')} Текущий тариф</span><h2>${active.id}</h2><p>${active.desc}</p></div><div><strong>${fmt(active.price)}<small>${active.price?' / мес.':''}</small></strong><span class="p14-state green">Активен в демо</span></div></section><div class="p15-section-head p15-plan-head"><div><h2>Доступные тарифы</h2><p>Сравните условия и выберите вариант для демонстрации.</p></div></div><div class="p15-plans">${plans15.map(p=>`<article class="p15-panel p15-plan ${p.id===active.id?'selected':''}"><div class="row between"><h2>${p.id}</h2>${p.id===active.id?'<span class="p14-state green">Текущий</span>':''}</div><p>${p.desc}</p><div class="p15-plan-price">${fmt(p.price)}<small>${p.price?' / мес.':''}</small></div><div class="p15-plan-features">${p.features.map(f=>`<div>${I('check')}<span>${f}</span></div>`).join('')}</div>${btn(p.id===active.id?'Подробнее':'Выбрать тариф',`editPlan15('${p.id}')`,p.id===active.id?'sec':'','arrow')}</article>`).join('')}</div><section class="p15-panel p15-plan-limits"><div class="p15-section-head"><div><h2>Использование платформы</h2><p>Текущие объекты вашей организации</p></div></div>${[['Карточки',S.listings.length,'listings'],['Ресурсы',hallRows().length,'resources'],['Сотрудники',team15().filter(m=>m.status==='ACTIVE').length,'team']].map(([t,n,p])=>`<button class="p15-setting-row" onclick="go('${p}')"><span>${t}</span><strong>${n}</strong>${overviewArrow()}</button>`).join('')}<p class="p15-help">Квоты и коммерческие условия ещё не утверждены. Реальный биллинг и списания отключены.</p></section>`;}
function editPlan15(id){const p=plans15.find(x=>x.id===id);if(!p)return;const active=currentPlan15(),same=p.id===active.id;const details={Start:[['hall','Профиль организации','Основная информация о компании и её представление на платформе.'],['user','Базовый доступ','Базовый уровень работы с кабинетом. Точный перечень доступных операций и лимиты ещё не утверждены.']],Basic:[['hall','Базовый профиль','Представление организации на платформе.'],['mail','Все адресные лиды','Просмотр адресных обращений клиентов к вашей организации и работа с их статусами, контактами и параметрами мероприятия.']],PRO:[['mail','Все адресные лиды','Работа с адресными обращениями, контактами и статусами заявок.'],['chart','Расширенная аналитика','Распределение заявок по статусам и событиям, накопительные графики количества и бюджета, показатели доступности ресурсов.']]}[p.id];const features=[['Профиль / базовый доступ',p.id==='Start'||p.id==='Basic'],['Все адресные лиды',p.id!=='Start'],['Расширенная аналитика',p.id==='PRO']];openObjectSidebar('Тариф '+p.id,`<div class="p15-editor p16-plan-detail"><div class="p16-plan-hero"><span class="p16-plan-badge">${same?'Текущий тариф':'Выбранный тариф'}</span><h3>${p.id}</h3><div class="p15-plan-price">${fmt(p.price)}<small>${p.price?' / мес.':' · бесплатно'}</small></div><p>${p.desc}</p></div><h3>Что входит в тариф</h3>${details.map(([i,t,d])=>`<div class="p16-plan-feature"><span>${I(i)}</span><div><strong>${t}</strong><p>${d}</p></div></div>`).join('')}<h3>Сравнение с текущим тарифом</h3><div class="p16-plan-compare"><div><span>Текущий · ${active.id}</span><strong>${fmt(active.price)}</strong></div><div><span>Выбранный · ${p.id}</span><strong>${fmt(p.price)}</strong></div></div><div class="p15-setting-row"><span>Разница в месяц</span><strong>${p.price-active.price>0?'+':''}${fmt(p.price-active.price)}</strong></div><h3>Условия подключения</h3><div class="p15-setting-row"><span>Период оплаты</span><strong>${p.price?'Ежемесячно':'Без оплаты'}</strong></div><div class="p15-setting-row"><span>Лимиты и квоты</span><strong>Не утверждены</strong></div><div class="p15-info">${I('help')} Описание отражает демо-возможности. Смена тарифа не запускает оплату и не ограничивает доступ. Коммерческие условия подлежат уточнению.</div></div>${same?'':btn('Подтвердить выбор',`savePartnerData14('partnerPlan','${p.id}','Демо-тариф изменён')`,'','check')}`);}

function settings15(){const o=org15();return title('Настройки','Профиль организации и параметры работы')+`<div class="p15-settings"><section class="p15-panel"><div class="p15-section-head"><div><h2>Организация</h2><p>Основные сведения и рабочие контакты</p></div><button class="linkbtn" onclick="editOrg15()">${I('edit')} Изменить</button></div><div class="p15-org-head"><span class="p15-org-icon">${I('hall')}</span><div><h3>${esc(o.name)}</h3><p>${esc(o.city)}</p></div></div>${[['Название',o.name],['Рабочий телефон',o.phone],['Электронная почта',o.email||'Не указана'],['Город',o.city]].map(([k,v])=>`<div class="p15-setting-row"><span>${k}</span><strong>${esc(v)}</strong></div>`).join('')}</section><section class="p15-panel"><div class="p15-section-head"><div><h2>Уведомления</h2><p>Предпочтения доставки</p></div>${I('bell')}</div>${[['sms','SMS о новых лидах','Настройка для будущей SMS-интеграции'],['inapp','Уведомления в кабинете','Показывать индикатор новых уведомлений'],['calendar','Напоминания календаря','Уведомления о доступности'],['review','Новые отзывы','Предпочтение для уведомлений об оценках']].map(([k,t,d])=>`<label class="p15-switch-row"><span><strong>${t}</strong><small>${d}</small></span><input type="checkbox" class="p15-switch" ${o[k]?'checked':''} onchange="savePreference15('${k}',this.checked)"></label>`).join('')}<p class="p15-help">Предпочтения сохраняются в браузере. Реальная доставка SMS и push не подключена.</p></section><section class="p15-panel"><div class="p15-section-head"><div><h2>Доступ и данные</h2><p>Управление рабочим пространством</p></div>${I('shield')}</div>${[['users','Команда и права','team'],['wallet','Текущий тариф · '+currentPlan15().id,'plan'],['help','Обратная связь','feedback']].map(([i,t,p])=>`<button class="p15-setting-row" onclick="go('${p}')"><span>${I(i)} ${t}</span>${overviewArrow()}</button>`).join('')}<p class="p15-help">Все изменения относятся к локальной демонстрационной версии TOYGO.</p></section></div>`;}
function editOrg15(){const o=org15();openObjectSidebar('Профиль организации',`<div class="p15-editor">${field('Название организации *',input('p15-org-name',o.name,'text','maxlength="150"'))}${field('Город *',input('p15-org-city',o.city,'text','maxlength="100"'))}${field('Рабочий телефон *',input('p15-org-phone',o.phone,'tel','maxlength="20"'))}${field('Электронная почта',input('p15-org-email',o.email,'email','maxlength="150"'))}<p class="p15-help">Название организации отобразится в шапке кабинета партнёра. Карточки предложений редактируются отдельно.</p></div>${btn('Сохранить','saveOrg15()','','check')}`);}
function saveOrg15(){const name=get('p15-org-name').trim(),city=get('p15-org-city').trim(),phone=get('p15-org-phone'),email=get('p15-org-email').trim();if(!name||!city||!validPhone15(phone)||email&&!document.getElementById('p15-org-email').validity.valid)return toast('Проверьте название, город, телефон и почту','error');savePartnerData14('partnerOrg',{...org15(),name,city,phone:normalizedPhone15(phone),email},'Профиль организации сохранён');}
function savePreference15(k,v){if(!['sms','inapp','calendar','review'].includes(k))return;savePartnerData14('partnerOrg',{...org15(),[k]:v},'Настройка уведомлений сохранена');}
function feedbackPage15(){const history=feedback15();return title('Обратная связь','Помогите нам сделать TOYGO удобнее')+`<div class="p15-feedback-layout"><section class="p15-panel p15-feedback-form"><div class="p15-section-head"><div><h2>Поделитесь впечатлением</h2><p>Насколько вероятно, что вы порекомендуете TOYGO коллегам?</p></div>${I('star')}</div><div class="p15-nps" role="group" aria-label="Оценка от 0 до 10">${Array.from({length:11},(_,n)=>`<button type="button" class="${n<=6?'low':n<=8?'mid':'high'} ${feedbackScore15===n?'selected':''}" aria-pressed="${feedbackScore15===n}" onclick="pickFeedback15(${n},this)">${n}</button>`).join('')}</div><div class="p15-nps-labels"><span>Не порекомендую</span><span>Обязательно порекомендую</span></div><div class="p15-feedback-fields">${field('Тема обращения',select('p15-feedback-topic',['Общее впечатление','Предложение по улучшению','Проблема в работе','Вопрос по функционалу'],'Общее впечатление'))}${field('Комментарий',`<textarea id="p15-feedback-note" rows="5" maxlength="2000" placeholder="Расскажите, что можно улучшить" oninput="document.getElementById('p15-feedback-count').textContent=this.value.length+' / 2000'"></textarea>`)}<div id="p15-feedback-count" class="p14-counter">0 / 2000</div></div><div class="p15-feedback-actions"><p>Отзыв о платформе не публикуется в каталоге. В демо он сохраняется только на этом устройстве.</p><button class="btn" id="p15-feedback-send" ${feedbackScore15===null?'disabled':''} onclick="sendFeedback15()">${I('mail')} Отправить</button></div></section><aside class="p15-panel p15-feedback-history"><div class="p15-section-head"><div><h2>Мои обращения</h2><p>Локальная история</p></div><span class="p15-count">${history.length}</span></div>${history.length?history.map(f=>`<button class="p15-history-row" onclick="showFeedback15(${Number(f.id)})"><span class="p15-avatar">${f.score}</span><span><strong>${esc(f.topic)}</strong><small>${esc(f.time)}</small><small>Сохранено в демо</small></span>${overviewArrow()}</button>`).join(''):emptyPartner14('mail','Пока нет обращений','После отправки они появятся здесь.')}</aside></div>`;}
function pickFeedback15(n,el){feedbackScore15=n;document.querySelectorAll('.p15-nps button').forEach(b=>{b.classList.toggle('selected',b===el);b.setAttribute('aria-pressed',String(b===el));});document.getElementById('p15-feedback-send').disabled=false;}
function sendFeedback15(){if(feedbackScore15===null)return toast('Выберите оценку','error');const topic=get('p15-feedback-topic'),note=get('p15-feedback-note').trim();if(note.length>2000)return toast('Комментарий слишком длинный','error');const row={id:Date.now(),score:feedbackScore15,topic,note,time:new Date().toLocaleString('ru-RU')};feedbackScore15=null;savePartnerData14('partnerFeedback',[row,...feedback15()],'Обратная связь сохранена в демо');}
function showFeedback15(id){const f=feedback15().find(x=>x.id===id);if(!f)return;openObjectSidebar('Обращение',`<div class="p15-editor"><span class="p14-state neutral">Сохранено в демо</span><h3>${esc(f.topic)}</h3><p>${esc(f.time)}</p><div class="p15-plan-price">${f.score}<small> / 10</small></div><h3>Комментарий</h3><p class="p15-pre">${esc(f.note||'Без комментария')}</p><div class="p15-info">${I('help')} Обращение не отправлено во внешнюю службу поддержки.</div></div>`);}

// Unified administrator workspace. All edits are local prototype data.
const a17Filters={};
const a17Status={...Object.fromEntries(Object.entries(states).map(([k,v])=>[k,v[0]])),DISABLED:'Отключён',SENT:'Доставлено',FAILED:'Ошибка',QUEUED:'В очереди',HIDDEN:'Скрыт',PROCESSED:'Обработан',PENDING:'Ожидает',INVITED:'Приглашён'};
const a17Tone={ACTIVE:'green',PUBLISHED:'green',SENT:'green',WON:'green',CONTACTED:'green',SUBMITTED:'amber',CHANGES_REQUESTED:'amber',PENDING:'amber',CONTACT_ATTEMPTED:'amber',QUEUED:'blue',NEW:'blue',DISCUSSION:'violet',FAILED:'red',REJECT:'red',REJECTED:'red',LOST:'red',DISABLED:'neutral',HIDDEN:'neutral',DRAFT:'neutral',WITHDRAWN:'neutral',PROCESSED:'green'};
function a17Badge(s){return `<span class="p14-state ${a17Tone[s]||'neutral'}">${esc(a17Status[s]||s||'—')}</span>`;}
function a17Person(name,sub='',symbol=''){return `<div class="p15-person"><span class="p15-avatar">${symbol?I(symbol):esc(leadInitials(name))}</span><span><strong>${esc(name)}</strong>${sub?`<small>${esc(sub)}</small>`:''}</span></div>`;}
function a17Rows(key){switch(key){
case 'partners':return S.adminPartners||[{id:'org1',name:org15().name,city:org15().city,status:'ACTIVE',note:''},{id:'org2',name:'Terrace Group',city:'Алматы',status:'SUBMITTED',note:''}];
case 'moderation':return S.moderation;
case 'reviews':return reviews14().map(r=>({...r,status:r.moderationStatus||'SUBMITTED',name:r.author}));
case 'leads':return [...S.partnerLeads,...S.leads.filter(l=>!S.partnerLeads.some(p=>p.id===l.id))].map(l=>({...l,name:l.name||'Клиент',offer:S.listings.find(x=>x.id===l.listing)?.name||V(l.listing).name}));
case 'history':return a17Rows('leads').flatMap(l=>(l.history?.length?l.history:[l.status]).map((s,i)=>({id:l.id+'-'+i,lead:l.id,name:l.event||'Заявка',status:s,step:i+1,date:l.date||''}))).concat(S.audit.map((a,i)=>({id:'audit-'+i,name:a.text,time:a.time,step:'—',status:'',audit:true})));
case 'categories':return S.adminCategories||cats.map((c,i)=>({id:i+1,name:c[0],icon:c[1],code:['halls','agencies','hosts','photo','decor','video'][i],kz:'',attrs:i===0?'Вместимость, зал, цена':'Тип услуги, пакет, дата'}));
case 'dictionaries':return S.adminDictionaries||[{id:1,name:'Города',values:'Алматы'},{id:2,name:'Типы событий',values:'Свадьба, той, юбилей'},{id:3,name:'Причины отказа',values:'Дата, бюджет, вместимость'}];
case 'plan':return S.adminPlans||plans15.map(p=>({...p,name:p.id,features:p.features.join('\n'),quota:'',status:'ACTIVE'}));
case 'users':return S.adminUsers||[{id:1,name:S.user?.name||'Демо-пользователь',role:'Client',status:'ACTIVE',note:''},{id:2,name:'Владелец Grand Hall',role:'Owner',status:'ACTIVE',note:''}];
case 'notifications':return S.adminDelivery||[{id:1,name:'Новая заявка',channel:'SMS',status:'SENT',note:''},{id:2,name:'Напоминание',channel:'SMS',status:'FAILED',note:'Ошибка провайдера'}];
case 'audit':return S.audit.map((r,i)=>({...r,id:i,name:r.text}));
case 'requests':return S.adminRequests||[];
 default:return [];
}}
const a17Titles={partners:['Партнёры','Организации и проверка полномочий'],moderation:['Модерация карточек','Проверка предложений перед публикацией'],reviews:['Модерация отзывов','Проверка оценок и комментариев'],leads:['Лиды','Заявки, статусы и подтверждения клиентов'],history:['История','Изменения заявок и действия в кабинете'],categories:['Категории','Структура каталога и атрибуты'],dictionaries:['Справочники','Общие значения и классификаторы'],plan:['Тарифы','Стоимость, возможности и квоты'],users:['Пользователи','Учётные записи и доступ'],notifications:['Доставка','Журнал уведомлений и повторные попытки'],audit:['Аудит','Журнал действий в прототипе'],requests:['Запросы персональных данных','Экспорт, удаление и отзыв согласия']};
const a17Headers={partners:['Организация','Город','Верификация'],moderation:['Карточка / ID','Организация','Статус'],reviews:['Автор / тип','Оценка','Комментарий','Статус'],leads:['Клиент / ID','Предложение','Дата события','Статус','Подтверждение'],history:['Событие','Заявка / действие','Время действия','Статус'],categories:['Категория','Код','Атрибуты'],dictionaries:['Справочник','Значения','Количество'],plan:['Тариф','Стоимость','Возможности'],users:['Пользователь','Роль','Статус'],notifications:['Событие','Канал','Статус','Детали'],audit:['Действие','Время'],requests:['Запрос','Тип','Статус']};
function a17Cells(k,r){switch(k){case 'partners':return [a17Person(r.name,'','hall'),esc(r.city),a17Badge(r.status)];case 'moderation':return [a17Person(r.name,r.id,'hall'),esc(r.org),a17Badge(r.status)];case 'reviews':return [a17Person(r.author,r.type),stars14(r.rating)+` <strong>${r.rating}/5</strong>`,esc(r.comment||'Без комментария'),a17Badge(r.status)];case 'leads':return [a17Person(r.name,r.id),`<strong>${esc(r.event||'Событие')}</strong><br><small>${esc(r.offer)}</small>`,dateFmt(r.date),leadStatus(r.status),r.clientConfirmed?'Подтверждено':'Нет данных'];case 'history':return [esc(r.name),esc(r.lead||'Аудит'),esc(r.time||'Не зафиксировано'),r.status?a17Badge(r.status):'—'];case 'categories':return [a17Person(r.name,'',r.icon||'list'),esc(r.code),esc(r.attrs||'—')];case 'dictionaries':return [a17Person(r.name,'','file'),esc(r.values),String(r.values.split(/[,\n]+/).filter(x=>x.trim()).length)];case 'plan':return [a17Person(r.name,r.desc,'wallet'),`<strong>${fmt(r.price)}</strong><small> / мес.</small>`,esc(r.features.split('\n').join(' · '))];case 'users':return [a17Person(r.name),esc(({Client:'Клиент',Owner:'Владелец',Admin:'Администратор',Operator:'Оператор'})[r.role]||r.role),a17Badge(r.status)];case 'notifications':return [a17Person(r.name,'','bell'),esc(r.channel),a17Badge(r.status),esc(r.note||'—')];case 'audit':return [esc(r.text),esc(r.time)];case 'requests':return [esc(r.name),esc(r.type),a17Badge(r.status)];}}
function a17Filter(k){return a17Filters[k]||(a17Filters[k]={q:'',status:'ALL'});}
function a17SetFilter(k,field,value){a17Filter(k)[field]=value;const el=document.getElementById('a17-results');if(el)el.innerHTML=a17Results(k);}
function a17Reset(k){a17Filters[k]={q:'',status:'ALL'};render();}
function a17RowsTable(k,rows){if(k==="reviews"&&!rows.length)return emptyReviews(a17Rows(k).length>0);if(!rows.length)return emptyPartner14(k==='requests'?'shield':k==='audit'||k==='history'?'file':'search',k==='requests'&&!a17Rows(k).length?'Нет активных запросов':'Нет записей',k==='requests'&&!a17Rows(k).length?'В демо реальные запросы персональных данных не поступают.':'Измените фильтры или дождитесь появления данных.');return `<div class="tablewrap a17-table"><table><thead><tr>${a17Headers[k].map(h=>`<th>${h}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r=>`<tr tabindex="0" role="button" aria-label="${esc(r.name||r.id)}" onclick="a17Open('${k}',${a17Rows(k).findIndex(x=>x.id===r.id)})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}">${a17Cells(k,r).map(v=>`<td>${v}</td>`).join('')}<td class="a17-chevron">${overviewArrow()}</td></tr>`).join('')}</tbody></table></div>`;}
const a18Roles={Client:'Клиент',Owner:'Владелец',Admin:'Администратор',Operator:'Оператор'};
const a18Statuses={partners:['ACTIVE','SUBMITTED','CHANGES_REQUESTED','REJECT'],moderation:['SUBMITTED','PUBLISHED','CHANGES_REQUESTED','REJECT','DRAFT'],reviews:['SUBMITTED','PUBLISHED','HIDDEN','REJECT'],leads:leadStatusKeys,history:leadStatusKeys,plan:['ACTIVE','DISABLED'],users:['ACTIVE','DISABLED'],notifications:['SENT','FAILED','QUEUED']};
function a18DateTime(r,k){
  if(k==='leads')return /^\d{4}-\d{2}-\d{2}$/.test(r.date||'')?r.date:'';
  if(!r.time)return '';
  const m=String(r.time).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}${m[4]?'T'+m[4].padStart(2,'0')+':'+m[5]+':'+(m[6]||'00'):''}`;
  return /^\d{4}-\d{2}-\d{2}/.test(r.time)?String(r.time).replace(' ','T'):'';
}
function a18DateMatch(r,k,f){if(!f.from&&!f.to)return true;const v=a18DateTime(r,k);if(!v)return false;const d=v.slice(0,10);if(f.from&&d<f.from||f.to&&d>f.to)return false;if(k==='audit'){if(f.from&&f.startTime&&d===f.from&&(!v.includes('T')||v.slice(11,16)<f.startTime))return false;if(f.to&&f.endTime&&d===f.to&&(!v.includes('T')||v.slice(11,16)>f.endTime))return false;}return true;}
function a18Event(r,k){return k==='history'?(r.audit?'__audit__':r.name):r.event||'';}
function a17Results(k){const all=a17Rows(k),f=a17Filter(k),q=f.q.toLocaleLowerCase('ru-RU').trim(),rows=all.filter(r=>(f.status==='ALL'||r.status===f.status)&&(!f.city||f.city==='ALL'||r.city===f.city)&&(!f.rating||f.rating==='ALL'||String(r.rating)===f.rating)&&(!f.role||f.role==='ALL'||r.role===f.role)&&(!f.event||f.event==='ALL'||a18Event(r,k)===f.event)&&a18DateMatch(r,k,f)&&(!q||[...Object.values(r),a17Status[r.status],a18Roles[r.role]].join(' ').toLocaleLowerCase('ru-RU').includes(q)));return `<div class="a17-result-head"><strong>${k==='leads'?'Заявки':'Записи'} <small>${rows.length}</small></strong><small>Показано ${rows.length} из ${all.length}</small></div>${k==='history'&&(f.from||f.to)?'<p class="a18-date-note">Записи без зафиксированного времени действия не входят в выбранный период.</p>':''}${k==='plan'?a17PlanCards(rows):a17RowsTable(k,rows)}`;}
function a18Select(k,key,opts,label){const f=a17Filter(k);return `<div class="a18-filter a18-${key}">${select('a18-'+key,opts,f[key]||'ALL',`aria-label="${label}" onchange="a17SetFilter('${k}','${key}',this.value)"`)}</div>`;}
function a18DateLabel(k){const f=a17Filter(k),a=f.from?leadDateShort(f.from)+(k==='audit'&&f.startTime?' '+f.startTime:''):'',b=f.to?leadDateShort(f.to)+(k==='audit'&&f.endTime?' '+f.endTime:''):'';return a&&b?(a===b?a:a+' — '+b):a?'С '+a:b?'По '+b:k==='leads'?'Дата события':'Дата и время'.replace(' и время',k==='audit'?' и время':' действия');}
function a18DateButton(k){return `<button class="custom-control__trigger a18-date" type="button" aria-label="${k==='leads'?'Дата события':k==='audit'?'Дата и время действия':'Дата действия'}" aria-haspopup="dialog" aria-expanded="false" onclick="a18OpenDate(this,'${k}')"><span>${esc(a18DateLabel(k))}</span>${I('calendar')}</button>`;}
function a18OpenDate(trigger,k){if(controlPopup&&controlTrigger===trigger){closeControlPopup(true);return;}closeControlPopup();const f=a17Filter(k),dates=a17Rows(k).map(r=>a18DateTime(r,k).slice(0,10)).filter(Boolean).sort(),from=f.from||'',to=f.to||'',base=new Date((from||to||dates[0]||leadIsoDate(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))+'T12:00:00');leadDateDraft={from,to,mode:from&&to?'range':from?'from':to?'to':'range',year:base.getFullYear(),month:base.getMonth(),pending:false,adminKey:k,startTime:f.startTime||'',endTime:f.endTime||''};controlTrigger=trigger;trigger.setAttribute('aria-expanded','true');controlPopup=document.createElement('div');controlPopup.className='control-popup date-popup lead-date-popup';controlPopup.setAttribute('role','dialog');controlPopup.setAttribute('aria-label',trigger.getAttribute('aria-label'));document.body.append(controlPopup);drawLeadDatePicker();}
function a17List(k){const all=a17Rows(k),f=a17Filter(k);if(k==='requests'&&!all.length)return title(...a17Titles[k])+emptyPartner14('shield','Нет активных запросов','В демо реальные запросы персональных данных не поступают.')+`<div class="a17-empty-action">${btn('Журнал аудита',"go('audit')",'sec','arrow')}</div>`;
const status=[...new Set([...(a18Statuses[k]||[]),...all.map(r=>r.status).filter(Boolean),...(f.status!=='ALL'?[f.status]:[])])];let filters='';
if(status.length)filters+=a18Select(k,'status',[['ALL','Все статусы'],...status.map(x=>[x,a17Status[x]||x])],'Статус');
if(k==='partners')filters+=a18Select(k,'city',[['ALL','Все города'],...[...new Set(all.map(r=>r.city).filter(Boolean))].sort().map(x=>[x,x])],'Город');
if(k==='reviews')filters+=a18Select(k,'rating',[['ALL','Все оценки'],...[5,4,3,2,1].map(x=>[String(x),x+' из 5'])],'Оценка');
if(k==='users')filters+=a18Select(k,'role',[['ALL','Все роли'],...Object.entries(a18Roles)],'Роль');
if(k==='leads'||k==='history'){const events=[...new Set(all.map(r=>a18Event(r,k)).filter(Boolean))].sort();filters+=a18Select(k,'event',[['ALL','Все события'],...events.map(x=>[x,x==='__audit__'?'Действия аудита':x])],'Тип события');}
if(['leads','history','audit'].includes(k))filters+=a18DateButton(k);
return title(...a17Titles[k],k==='categories'?btn('Добавить категорию',"a17Open('categories',-1)",'','plus'):'')+`<div class="a17-toolbar a18-toolbar"><label class="a17-search">${I('search')}<input type="search" aria-label="Поиск" placeholder="Поиск" value="${esc(f.q)}" oninput="a17SetFilter('${k}','q',this.value)"></label><div class="a18-filter-group">${filters}<button class="p16-reset-icon" aria-label="Сбросить фильтры" title="Сбросить фильтры" onclick="a17Reset('${k}')">${I('reset')}</button></div></div><div id="a17-results">${a17Results(k)}</div>`;}
function a17PlanCards(rows){if(!rows.length)return emptyPartner14('wallet','Нет тарифов','Измените условия поиска.');return `<div class="p15-plans a17-plan-cards">${rows.map(r=>`<article class="p15-panel p15-plan"><div class="row between"><span class="p14-package-icon">${I('wallet')}</span>${a17Badge(r.status)}</div><h2>${esc(r.name)}</h2><p>${esc(r.desc||'')}</p><div class="p15-plan-price">${fmt(r.price)}<small> / мес.</small></div><div class="p15-plan-features">${r.features.split('\n').filter(Boolean).map(f=>`<div>${I('check')}<span>${esc(f)}</span></div>`).join('')}</div><div class="p15-help">Квота: ${esc(r.quota||'Не утверждена')}</div>${btn('Настроить',`a17Open('plan',${a17Rows('plan').findIndex(x=>x.id===r.id)})`,'sec','edit')}</article>`).join('')}</div>`;}
function a17Facts(pairs){return `<div class="a17-facts">${pairs.map(([k,v])=>`<div><small>${k}</small><strong>${esc(v||'—')}</strong></div>`).join('')}</div>`;}
function a17EditField(label,k,value,type='text'){return field(label,input('a17-'+k,value,type,type==='number'?'min="0" step="1"':'maxlength="200"'));}
function a17Area(label,k,value){return field(label,`<textarea id="a17-${k}" rows="4" maxlength="3000">${esc(value||'')}</textarea>`);}
function a17Select(label,k,values,v){return field(label,select('a17-'+k,values,v));}
function a17Open(k,i){const r=a17Rows(k)[i];if(!r&&!(k==='categories'&&i===-1))return;let body='',action='',heading=r?.name||'Новая категория';const saveBtn=btn('Сохранить',`a17Save('${k}',${i})`,'','check');switch(k){
case 'moderation':return moderate(r.id);
case 'partners':body=a17Badge(r.status)+a17Facts([['Организация',r.name],['Город',r.city]])+a17Select('Решение','status',[['ACTIVE','Подтвердить'],['SUBMITTED','На проверке'],['CHANGES_REQUESTED','На доработку'],['REJECT','Отклонить']],r.status)+a17Area('Комментарий','note',r.note);action=saveBtn;break;
case 'reviews':heading='Модерация отзыва';body=`<div class="p14-review-detail">${a17Person(r.author,r.type)}<div class="p14-review-score">${stars14(r.rating)} <strong>${r.rating}/5</strong></div><p>${esc(r.comment||'Оценка без комментария')}</p>${r.reply?`<p><strong>Ответ организации</strong><br>${esc(r.reply)}</p>`:''}</div>`+a17Badge(r.status)+a17Select('Решение','status',[['SUBMITTED','На проверке'],['PUBLISHED','Одобрить'],['HIDDEN','Скрыть'],['REJECT','Отклонить']],r.status)+a17Area('Причина / комментарий','note',r.moderationNote);action=saveBtn;break;
case 'leads':heading='Заявка '+r.id;body=`<header class="lead-detail__hero">${leadStatus(r.status)}<h3>${esc(r.event||'Событие')}</h3><p>${esc(r.offer)}</p></header>`+a17Facts([['Дата мероприятия',dateFmt(r.date)],['Гости',String(r.guests||'—')],['Бюджет',r.budget?fmt(r.budget):'—'],['Клиент',r.name],['Подтверждение',r.clientConfirmed?'Да':'Нет данных']])+`<h3>Комментарий</h3><p>${esc(r.comment||'Не указан')}</p><h3>История статусов</h3><ul class="lead-detail__history">${(r.history?.length?r.history:[r.status]).map(s=>`<li><span class="lead-history-dot"></span>${leadStatus(s)}</li>`).join('')}</ul><div class="p15-info">${I('shield')} Контактные данные скрыты. Статус изменяется партнёром.</div>`;break;
case 'history':case 'audit':heading=k==='audit'?'Запись аудита':'История изменений';body=a17Facts([['Событие',r.name],['Время действия',r.time||'Не зафиксировано'],['Дата мероприятия',r.date?dateFmt(r.date):'—'],['Заявка',r.lead||'—'],['Статус',a17Status[r.status]||'—']]);break;
case 'categories':body=a17EditField('Название RU *','name',r?.name||'')+a17EditField('Название KZ','kz',r?.kz||'')+a17EditField('Код *','code',r?.code||'')+a17Area('Атрибуты','attrs',r?.attrs);action=saveBtn;break;
case 'dictionaries':body=a17EditField('Название','name',r.name)+a17Area('Значения (через запятую или с новой строки)','values',r.values);action=saveBtn;break;
case 'plan':heading='Тариф '+r.id;body=`<div class="p15-plan-current"><div><h2>${esc(r.name)}</h2><p>${esc(r.desc||'')}</p></div><strong>${fmt(r.price)}</strong></div>`+a17EditField('Цена в месяц, ₸','price',r.price,'number')+a17EditField('Квота (не указана, если не утверждена)','quota',r.quota)+a17Area('Возможности, по одной на строку','features',r.features)+`<p class="p15-help">Изменения сохраняются как настройки демо-тарифа; оплаты нет.</p>`;action=saveBtn;break;
case 'users':body=a17Badge(r.status)+a17Facts([['Пользователь',r.name],['Роль',r.role]])+a17Select('Роль','role',[['Client','Клиент'],['Owner','Владелец'],['Admin','Администратор'],['Operator','Оператор']],r.role)+a17Select('Статус','status',[['ACTIVE','Активен'],['DISABLED','Отключён']],r.status)+a17Area('Причина ограничения','note',r.note)+`<p class="p15-help">Демонстрационная настройка, не реальная авторизация.</p>`;action=saveBtn;break;
case 'notifications':heading='Доставка уведомления';body=a17Badge(r.status)+a17Facts([['Событие',r.name],['Канал',r.channel],['Детали',r.note],['Попытки',String(r.attempts||1)]])+`<div class="p15-info">${I('help')} Повтор ставится в локальную очередь, внешняя отправка не производится.</div>`;action=r.status==='FAILED'?btn('Повторить',`a17Retry(${i})`,'','reset'):'';break;
case 'requests':body=a17Facts([['Запрос',r.name],['Тип',r.type],['Статус',a17Status[r.status]||r.status]]);break;
}openObjectSidebar(esc(heading),`<div class="p15-editor a17-editor">${body}</div>${action}`);}
function a17Save(k,i){let rows=structuredClone(a17Rows(k)),r=rows[i]||{id:Date.now(),icon:'list'},v=f=>String(get('a17-'+f)||'').trim();switch(k){case 'partners':r.status=v('status');r.note=v('note');if(['REJECT','CHANGES_REQUESTED'].includes(r.status)&&!r.note)return toast('Укажите причину','error');break;case 'reviews':{const data=structuredClone(reviews14()),review=data.find(x=>x.id===r.id);review.moderationStatus=v('status');review.moderationNote=v('note');if(['HIDDEN','REJECT'].includes(review.moderationStatus)&&!review.moderationNote)return toast('Укажите причину','error');return savePartnerData14('partnerReviews',data,'Решение по отзыву сохранено');}case 'categories':Object.assign(r,{name:v('name'),kz:v('kz'),code:v('code'),attrs:v('attrs')});if(!r.name||!r.code||rows.some((x,j)=>j!==i&&x.code===r.code))return toast('Укажите название и уникальный код','error');break;case 'dictionaries':Object.assign(r,{name:v('name'),values:v('values')});if(!r.name||!r.values)return toast('Заполните название и значения','error');break;case 'plan':if(!v('price')||!Number.isInteger(Number(v('price')))||Number(v('price'))<0||!v('features'))return toast('Укажите корректную цену и возможности','error');Object.assign(r,{price:Number(v('price')),quota:v('quota'),features:v('features')});break;case 'users':Object.assign(r,{role:v('role'),status:v('status'),note:v('note')});if(r.status==='DISABLED'&&!r.note)return toast('Укажите причину ограничения','error');break;default:return;}if(i<0)rows.push(r);else rows[i]=r;const keys={partners:'adminPartners',categories:'adminCategories',dictionaries:'adminDictionaries',plan:'adminPlans',users:'adminUsers'};savePartnerData14(keys[k],rows,'Изменения сохранены: '+r.name);}
function a17Retry(i){const rows=structuredClone(a17Rows('notifications'));rows[i].status='QUEUED';rows[i].attempts=(rows[i].attempts||1)+1;rows[i].note='Повтор запланирован';savePartnerData14('adminDelivery',rows,'Повтор доставки запланирован в демо');}
function a17Go(k,status='ALL'){a17Filters[k]={q:'',status,...(S.page==='analytics'&&k==='leads'?{from:analyticsPeriod16.from,to:analyticsPeriod16.to}:{})};go(k);}
function a17ClearPeriod(k){delete a17Filter(k).from;delete a17Filter(k).to;render();}
function a17Overview(){const mods=a17Rows('moderation').filter(x=>x.status==='SUBMITTED'),reviews=a17Rows('reviews').filter(x=>x.status==='SUBMITTED'),partners=a17Rows('partners'),leads=a17Rows('leads'),failed=a17Rows('notifications').filter(x=>x.status==='FAILED');return title('Обзор','Очереди и операционные показатели')+`<div class="grid g4 overview-metrics">${overviewMetric('Карточки на проверке',mods.length,'shield','amber',"a17Go('moderation','SUBMITTED')",'Очередь модерации')}${overviewMetric('Партнёры',partners.length,'users','violet',"a17Go('partners')",'Организации')}${overviewMetric('Лиды',leads.length,'mail','blue',"a17Go('leads')",'Все заявки')}${overviewMetric('Ошибки доставки',failed.length,'bell','red',"a17Go('notifications','FAILED')",'Проверить доставку')}</div><div class="a17-grid"><section class="p15-panel"><div class="p15-section-head"><h2>Очередь модерации <small>${mods.length}</small></h2><button class="linkbtn" onclick="a17Go('moderation')">Все карточки ${overviewArrow()}</button></div>${mods.length?mods.map(x=>`<button class="overview-task tone-amber" onclick="a17Open('moderation',${S.moderation.indexOf(x)})"><span class="overview-task__icon">${I('hall')}</span><span class="overview-task__copy"><strong>${esc(x.name)}</strong><small>${esc(x.org)}</small></span>${overviewArrow()}</button>`).join(''):emptyPartner14('check','Всё проверено','Новых карточек нет.')}</section><section class="p15-panel"><div class="p15-section-head"><h2>Требуют внимания</h2></div>${reviews.length?overviewTask('Отзывы на проверке','Проверка оценок',reviews.length,'star','amber',"a17Go('reviews','SUBMITTED')"):''}${partners.some(p=>p.status==='SUBMITTED')?overviewTask('Верификация партнёров','Проверка полномочий',partners.filter(p=>p.status==='SUBMITTED').length,'users','blue',"a17Go('partners','SUBMITTED')"):''}${failed.length?overviewTask('Ошибки доставки','Повтор уведомлений',failed.length,'bell','red',"a17Go('notifications','FAILED')"):''}${!reviews.length&&!failed.length&&!partners.some(p=>p.status==='SUBMITTED')?emptyPartner14('check','Нет задач','Все очереди обработаны.'):''}</section></div><section class="p15-panel a17-recent"><div class="p15-section-head"><h2>Последние действия</h2><button class="linkbtn" onclick="go('audit')">Весь аудит ${overviewArrow()}</button></div>${S.audit.length?a17RowsTable('audit',a17Rows('audit').slice(0,5)):emptyPartner14('file','Пока нет действий','Изменения появятся здесь после сохранения.')}</section>`;}
function a17Analytics(){const {from,to}=analyticsPeriod16,all=a17Rows('leads'),rows=all.filter(l=>(!from||l.date>=from)&&(!to||l.date<=to)),n=rows.length,won=rows.filter(l=>l.status==='WON').length,mods=S.moderation.filter(x=>x.status==='SUBMITTED').length;const events=Object.entries(rows.reduce((a,l)=>(a[l.event||'Другое']=(a[l.event||'Другое']||0)+1,a),{}));return title('Аналитика','Показатели заявок по датам мероприятий',analyticsPeriodButton16())+`<div class="grid g4 overview-metrics">${overviewMetric('Заявки за период',n,'mail','blue',"a17Go('leads')",'Все заявки')}${overviewMetric('Подтверждены',won,'check','green',"a17Go('leads','WON')",'Подтверждённые заявки')}${overviewMetric('На модерации',mods,'shield','amber',"a17Go('moderation','SUBMITTED')",'Текущая очередь')}${overviewMetric('Партнёры',a17Rows('partners').length,'users','violet',"a17Go('partners')",'Все организации')}</div>${analyticsCharts16(rows)}<div class="a17-grid"><section class="p15-panel"><div class="p15-section-head"><h2>Статусы заявок</h2></div>${leadStatusKeys.map(s=>{const c=rows.filter(x=>x.status===s).length;return `<button class="p15-chart-row" onclick="a17Go('leads','${s}')">${leadStatus(s)}<span class="p15-track"><span class="p15-fill ${a17Tone[s]||'violet'}" style="width:${n?100*c/n:0}%"></span></span><strong>${c}</strong>${overviewArrow()}</button>`}).join('')}</section><section class="p15-panel"><div class="p15-section-head"><h2>Типы мероприятий</h2></div>${events.length?events.map(([e,c])=>`<div class="p15-event-row"><div class="row between"><strong>${esc(e)}</strong><span>${c}</span></div><div class="p15-track"><span class="p15-fill violet" style="width:${c/n*100}%"></span></div></div>`).join(''):emptyPartner14('chart','Нет данных','Выберите другой период.')}</section></div>`;}
function a17Settings(){const o=S.adminSettings||{hor:18,batch:5,comp:4,public:true,billing:false};return title('Настройки','Параметры работы и доступность функций')+`<div class="p15-settings"><section class="p15-panel"><div class="p15-section-head"><h2>Ограничения</h2><button class="linkbtn" onclick="a17EditSettings()">${I('edit')} Изменить</button></div>${[['Горизонт календаря',o.hor+' мес.'],['Лимит пакетной отправки',o.batch],['Лимит сравнения',o.comp]].map(([k,v])=>`<div class="p15-setting-row"><span>${k}</span><strong>${v}</strong></div>`).join('')}</section><section class="p15-panel"><div class="p15-section-head"><h2>Функции</h2></div>${[['public','Публичный MVP'],['billing','Коммерческий биллинг']].map(([k,v])=>`<div class="p15-setting-row"><span>${v}</span><button class="a17-switch ${o[k]?'on':''}" role="switch" aria-checked="${!!o[k]}" aria-label="${v}" onclick="a17Toggle('${k}')"><i></i></button></div>`).join('')}<p class="p15-help">Параметры сохраняются локально; биллинг и серверные ограничения не активируются.</p></section></div>`;}
function a17EditSettings(){const o=S.adminSettings||{hor:18,batch:5,comp:4,public:true,billing:false};openObjectSidebar('Ограничения',`<div class="p15-editor">${a17EditField('Горизонт календаря, мес.','hor',o.hor,'number')}${a17EditField('Лимит пакетной отправки','batch',o.batch,'number')}${a17EditField('Лимит сравнения','comp',o.comp,'number')}</div>${btn('Сохранить','a17SaveSettings()','','check')}`);}
function a17SaveSettings(){const n=Object.fromEntries(['hor','batch','comp'].map(k=>[k,Number(get('a17-'+k))]));if(Object.values(n).some(v=>!Number.isInteger(v)||v<1||v>1000))return toast('Введите целые значения от 1 до 1000','error');savePartnerData14('adminSettings',{public:true,billing:false,...S.adminSettings,...n},'Ограничения сохранены');}
function a17Toggle(k){const o={hor:18,batch:5,comp:4,public:true,billing:false,...S.adminSettings};o[k]=!o[k];savePartnerData14('adminSettings',o,'Настройка сохранена');}
function admin17(){if(S.page==='overview')return a17Overview();if(S.page==='analytics')return a17Analytics();if(S.page==='settings')return a17Settings();return a17Titles[S.page]?a17List(S.page):a17Overview();}

S.user=null;
render();

// Close the extra filters when clicking outside, including while custom menus are open.
document.addEventListener("click", (event) => {
  const details = document.querySelector(".catalog-filter__more[open]");
  if (!details || details.contains(event.target)) return;
  if (
    event.target.closest(".control-popup") &&
    controlTrigger &&
    details.contains(controlTrigger)
  )
    return;
  details.open = false;
});

// Keep the floating demo controls out of the way when interacting with the page.
document.addEventListener("click", (event) => {
  const control = document.querySelector(".demo-control[open]");
  if (control && !control.contains(event.target)) control.open = false;
});
document.addEventListener("keydown", (event) => {
  const control = document.querySelector(".demo-control[open]");
  if (event.key === "Escape" && control) {
    control.open = false;
    control.querySelector("summary").focus();
  }
});
