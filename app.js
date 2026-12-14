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
const V = (id) => venues.find((v) => v.id == id) || venues[0],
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
    localStorage.setItem("toygo-demo-v2", JSON.stringify(S));
  } catch {}
}
function toast(t) {
  let e = document.getElementById("toast");
  e.innerHTML = `<div class="toast">${I("check")} ${esc(t)}</div>`;
  clearTimeout(window.tt);
  window.tt = setTimeout(() => (e.innerHTML = ""), 3000);
}
function go(p, id) {
  S.page = p;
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
      return toast("Можно сравнивать до 4 предложений");
    if (k === "cmp" && a.length && V(a[0]).cat !== V(id).cat)
      return toast("Сравнивайте предложения одной категории");
    a.push(id);
  }
  save();
  render();
  toast(k === "fav" ? "Избранное обновлено" : "Список сравнения обновлён");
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
    )}</nav><div class="row">${icon("heart", "go('favorites')", S.page === "favorites", "Избранное " + S.fav.length)}${icon("compare", "go('compare')", S.page === "compare", "Сравнение " + S.cmp.length)}${icon("bell", "go('notifications')", false, "Уведомления")}${btn(S.user ? "Профиль" : "Войти", S.user ? "go('account')" : "auth()", "soft", "user")}</div></div></div>`;
}
function demo() {
  return `<div class="demo"><span>TOYGO · ИНТЕРАКТИВНЫЙ ПРОТОТИП V2.0 · УСЛОВНЫЕ ДАННЫЕ</span><div class="row">${[
    ["client", "Клиент"],
    ["partner", "Партнёр"],
    ["admin", "Администратор"],
  ]
    .map(
      ([r, t]) =>
        `<button class="${S.role === r ? "sel" : ""}" onclick="switchRole('${r}')">${t}</button>`,
    )
    .join("")}<button onclick="resetDemo()">↻ Сброс</button></div></div>`;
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
        `<button class="${S.page === p ? "active" : ""}" onclick="go('${p}')">${I(i)}${t}</button>`,
    )
    .join("")}</div>`;
}
function image(v) {
  return v.img
    ? `<img src="${ASSETS[v.img]}" alt="Иллюстрация ${v.name}">`
    : `<div style="height:100%;display:grid;place-items:center;background:${cats[v.cat][2]};color:${cats[v.cat][3]}"><div style="transform:scale(3.4)">${I(cats[v.cat][1])}</div></div>`;
}
function photo(v) {
  return `<div class="photo" onclick="go('detail',${v.id})">${image(v)}<div class="actions" onclick="event.stopPropagation()">${icon("heart", `toggleArr('fav',${v.id})`, S.fav.includes(v.id), "Избранное")}${icon("compare", `toggleArr('cmp',${v.id})`, S.cmp.includes(v.id), "Сравнить")}</div></div>`;
}
function card(v, list = false) {
  return `<article class="card ${list ? "result" : ""}">${photo(v)}<div class="cardbody"><div class="row between"><h3><button style="padding:0;text-align:left;font-weight:inherit" onclick="go('detail',${v.id})">${v.name}</button></h3><span style="color:#996000;font-weight:700">★ ${v.rating} <small>(${v.reviews})</small></span></div><small>${I("pin")} Алматы, ${v.district} район</small><div class="row"><span class="tag gray">${I(cats[v.cat][1])}${v.resource}</span>${v.cat === 0 ? `<span class="tag gray">${I("users")} до ${v.cap} гостей</span>` : ""}</div><div class="row between">${tag(S.date ? v.state : "NEEDS_CHECK")}<span class="price">от ${fmt(v.price)} <small>${v.cat === 0 ? "/ гость" : "/ пакет"}</small></span></div><div class="row">${btn("Подробнее", `go('detail',${v.id})`, "sec")}${btn(v.state === "AVAILABLE" ? "Оставить заявку" : v.state === "CLOSED" ? "Другая дата" : "Уточнить дату", `startLead([${v.id}])`, "", "arrow")}</div></div></article>`;
}
function searchBar() {
  return `<div class="search"><label><small>${I("pin")} Город</small><select><option>Алматы</option></select></label><label><small>${I("calendar")} Дата</small>${input("hdate", S.date, "date")}</label><label><small>${I("spark")} Событие</small>${select("hevent", ["Свадьба", "Юбилей", "Корпоратив", "Другое"], S.event)}</label><label><small>${I("users")} Гости</small>${input("hguests", S.guests, "number", 'min="1" max="2000"')}</label>${btn("Найти", "searchHome()", "", "search")}</div>`;
}
function searchHome() {
  S.date = get("hdate");
  S.event = get("hevent");
  S.guests = +get("hguests") || 0;
  go("catalog");
}
function category(i) {
  S.cat = i;
  S.budget = i === 0 ? 40000 : 1000000;
  S.guests = i === 0 ? S.guests : 0;
  go("catalog");
}
function home() {
  return `<section class="home-hero"><div class="home-hero__content"><div class="home-hero__text"><h1>Ваш праздник<br>начинается здесь</h1><p>Найдите подходящее место и команду<br>для вашего события в Алматы</p></div><img class="home-hero__art" src="hero-wedding.png" alt=""></div>${searchBar()}</section><section class="section"><div class="row between" style="margin-bottom:12px"><h2>Что вы ищете?</h2><small>5 категорий для вашего события</small></div><div class="categories">${cats.map((c, i) => `<button class="cat" style="background:${c[2]};color:${c[3]}" onclick="category(${i})">${I(c[1])}<span style="color:var(--ink)">${c[0]}</span></button>`).join("")}</div></section><section class="section"><div class="row between" style="margin-bottom:15px"><h2>Рекомендуем в Алматы</h2><button class="linkbtn" onclick="category(0)">Все площадки ${I("arrow")}</button></div><div class="grid g3">${venues
    .slice(0, 3)
    .map((v) => card(v))
    .join(
      "",
    )}</div></section><section class="section steps" aria-label="Как это работает"><article class="steps__card steps__card--1"><div class="steps__art steps__art--1" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">1</span><h3>Найдите</h3></div><p>Откройте каталог и выберите подходящие варианты.</p></div></article><article class="steps__card steps__card--2"><div class="steps__art steps__art--2" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">2</span><h3>Сравните</h3></div><p>Проверьте условия, доступность и цены.</p></div></article><article class="steps__card steps__card--3"><div class="steps__art steps__art--3" aria-hidden="true"></div><div class="steps__content"><div class="steps__heading"><span class="steps__number">3</span><h3>Свяжитесь</h3></div><p>Оставьте заявку и получите контакты партнёра.</p></div></article></section>`;
}
function catalog() {
  let a = venues.filter(
    (v) =>
      v.cat === S.cat &&
      (!S.guests || v.cat !== 0 || v.cap >= S.guests) &&
      v.price <= S.budget &&
      (S.district === "Все районы" || v.district === S.district) &&
      (!S.only || v.state === "AVAILABLE") &&
      (!S.query || v.name.toLowerCase().includes(S.query.toLowerCase())),
  );
  if (S.sort === "price") a.sort((x, y) => x.price - y.price);
  if (S.sort === "rating") a.sort((x, y) => y.rating - x.rating);
  if (S.sort === "desc") a.sort((x, y) => y.price - x.price);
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
  )}</div><div class="toggle"><button class="${S.view === "list" ? "active" : ""}" onclick="set('view','list')">${I("list")} Список</button><button class="${S.view === "map" ? "active" : ""}" onclick="set('view','map')">${I("map")} Карта</button></div></div></div><div class="catalog-filter"><div class="catalog-filter__field"><span>${I("pin")} Город</span>${select("fcity", ["Алматы"], "Алматы")}</div><div class="catalog-filter__field"><span>${I("calendar")} Дата</span>${input("fdate", S.date, "date")}</div>${S.cat === 0 ? `<label class="catalog-filter__field"><span>${I("users")} Гости</span>${input("fg", S.guests, "number", 'min="0"')}</label>` : ""}<label class="catalog-filter__field"><span>${I("wallet")} Цена до, ₸</span>${input("fb", S.budget, "number", 'min="0"')}</label><details class="catalog-filter__more"><summary>${I("filter")} Ещё фильтры</summary><div class="catalog-filter__extra">${field("Название", input("fquery", S.query, "search", 'placeholder="Поиск..."'))}${field("Район", select("fd", ["Все районы", "Бостандыкский", "Медеуский", "Алмалинский"], S.district))}<label class="check"><input id="fo" type="checkbox" ${S.only ? "checked" : ""}> Только свободные на дату</label></div></details><button class="catalog-filter__reset" onclick="resetFilters()">${I("reset")} Сбросить</button>${btn("Применить", "applyFilters()", "", "filter")}</div><div class="catalog-results">${S.view === "map" ? `<div class="map"><span class="tag gray" style="position:absolute;top:10px;left:10px">Демо-карта · не 2GIS</span>${a.map((v, i) => `<button class="pin" style="left:${16 + (i % 3) * 28}%;top:${23 + Math.floor(i / 3) * 35 + (i % 2) * 12}%" onclick="go('detail',${v.id})">${fmt(v.price)}</button>`).join("")}</div>` : ""}${a.length ? `<div class="catalog-results__grid">${a.map((v) => card(v, true)).join("")}</div>` : empty("Ничего не найдено", "Попробуйте изменить дату, вместимость или бюджет.", "Сбросить фильтры", "resetFilters()")}</div>`;
}
function applyFilters() {
  S.query = get("fquery");
  S.date = get("fdate");
  S.guests = +get("fg") || 0;
  S.budget = +get("fb") || 99999999;
  S.district = get("fd");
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
function detail() {
  let v = V(currentId);
  return `<div class="crumb"><button class="linkbtn" onclick="go('catalog')">← Каталог</button> / ${v.name}</div><div class="row between" style="margin-bottom:18px"><div><div class="row"><span class="tag green">${I("shield")} Проверено TOYGO</span>${tag(v.state)}</div><h1 style="margin:8px 0">${v.name}</h1><p>★ ${v.rating} (${v.reviews} отзывов) · Алматы, ${v.district} район</p></div><div class="row">${icon("heart", `toggleArr('fav',${v.id})`, S.fav.includes(v.id), "Избранное")}${icon("compare", `toggleArr('cmp',${v.id})`, S.cmp.includes(v.id), "Сравнение")}</div></div><div class="detailhero">${image(v)}<div>${image(v)}${image(V(v.id === 2 ? 3 : 2))}</div></div><div class="detailgrid"><div class="panel"><div class="tabs">${["Обзор", "Залы и пакеты", "Доступность", "Отзывы", "Условия"].map((t) => `<button class="${detailTab === t ? "active" : ""}" onclick="detailTab='${t}';render()">${t}</button>`).join("")}</div>${detailTab === "Обзор" ? `<h2>О предложении</h2><p style="margin:12px 0">${v.about}</p><div class="pilllist"><span>${I("users")} до ${v.cap} гостей</span><span>${I("pin")} Алматы</span><span>${I("check")} Индивидуальное согласование</span></div><h3 style="margin:22px 0 10px">${v.resource}</h3>${resource(v)}` : detailTab === "Залы и пакеты" ? resource(v) : detailTab === "Доступность" ? `<h3>Выберите дату</h3><p class="availability-intro">Выберите дату, чтобы уточнить доступность у партнёра.</p><input id="availability-date" type="hidden" value="${esc(S.date)}" onchange="set('date',this.value)"><div id="availability-calendar" class="date-popup availability-calendar"></div><div class="availability-status">${tag(S.date ? v.state : "NEEDS_CHECK")}<small>Статус демонстрационный. Доступность подтверждает партнёр.</small></div>` : detailTab === "Отзывы" ? `<h2>Отзывы</h2><p style="margin:12px 0">★ ${v.rating} · ${v.reviews} оценок (условные)</p><div class="panel"><strong>Алия · Коммуникация</strong><p>Быстро ответили, подробно рассказали о пакетах.</p></div><br>${btn("Оставить отзыв", `review(${v.id})`, "sec")}` : `<h3>Коммерческие условия</h3><p>Предоплата, отмена, алкогольный сбор и дополнительные услуги уточняются у партнёра. TOYGO не принимает оплату.</p>`}</div><aside class="panel sticky stack"><small>Ориентировочная стоимость</small><h2>от ${fmt(v.price)} <small>${v.cat === 0 ? "/ гость" : "/ пакет"}</small></h2>${field("Ресурс", `<select><option>${v.resource}</option></select>`)}${field("Дата мероприятия", input("ds", S.date, "date", "onchange=\"set('date',this.value)\""))}${tag(S.date ? v.state : "NEEDS_CHECK")}${btn("Оставить заявку", `startLead([${v.id}])`, "", "mail")}${btn("Добавить в Мой той", `selectOffer(${v.id})`, "sec", "plus")}<div class="notice">${I("shield")} Контакт партнёра доступен после отправки заявки. Это не мгновенная бронь.</div></aside></div>`;
}
function resource(v) {
  return `<div class="panel stack"><div class="row between"><h3>${v.resource}</h3>${tag(v.state)}</div><p>${v.cat === 0 ? "Вместимость до " + v.cap + " гостей" : "Основная команда"} · Пакет «Стандарт»</p><strong>от ${fmt(v.price)} ${v.cat === 0 ? "/ гость" : "/ пакет"}</strong><p>Включения: базовая услуга. Доплаты и дополнительные условия — по запросу.</p>${btn("Выбрать предложение", `selectOffer(${v.id})`, "soft")}</div>`;
}
function selectOffer(id) {
  S.selected = S.selected.filter((x) => V(x).cat !== V(id).cat);
  S.selected.push(id);
  save();
  toast("Предложение добавлено в «Мой той»");
  render();
}
function favorite() {
  return `<h1>Избранное</h1><p style="margin:9px 0 22px">Сохранённые варианты · ${S.fav.length}</p>${S.fav.length ? `<div class="grid g3">${S.fav.map((id) => card(V(id))).join("")}</div>` : empty("Сохраните то, что нравится", "Нажмите на сердечко в каталоге, чтобы вернуться к предложению.", "Открыть каталог", "go('catalog')")}`;
}
function compare() {
  let a = S.cmp.map(V);
  return `<h1>Сравнение предложений</h1><p style="margin:8px 0 20px">Сравнивайте до 4 ресурсов одной категории, а не только названия компаний.</p>${
    a.length
      ? `<div class="tablewrap"><table><thead><tr><th>Критерий</th>${a.map((v) => `<th style="min-width:190px"><div class="row between"><span>${v.name}</span>${icon("x", `toggleArr('cmp',${v.id})`, false, "Удалить")}</div></th>`).join("")}</tr></thead><tbody><tr><td>Фото</td>${a.map((v) => `<td><div class="photo" style="height:110px;border-radius:10px">${image(v)}</div></td>`).join("")}</tr>${[
          ["Ресурс", (v) => v.resource],
          ["Пакет", (v) => "Стандарт"],
          [
            "Цена",
            (v) =>
              "от " + fmt(v.price) + (v.cat === 0 ? " / гость" : " / пакет"),
          ],
          ["Вместимость", (v) => v.cap + " гостей"],
          ["Дата", (v) => dateFmt(S.date)],
          ["Доступность", (v) => tag(v.state)],
          ["Рейтинг", (v) => "★ " + v.rating],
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
      : empty(
          "Пока нечего сравнивать",
          "Выберите иконку весов на карточках.",
          "Перейти в каталог",
          "go('catalog')",
        )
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
  if (!get("ename").trim()) return toast("Введите название");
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
  toast("Мероприятие сохранено");
}
function clientLeads() {
  return `<h1>Мои заявки</h1><p style="margin:8px 0 22px">История обращений к партнёрам</p>${S.leads.length ? `<div class="stack">${S.leads.map((l) => `<div class="panel row between"><div><strong>${V(l.listing).name}</strong><p>${esc(l.event)} · ${dateFmt(l.date)} · ${l.guests || "—"} гостей</p><small>${l.id}</small></div><div class="row">${tag(l.status)}${btn("Подробнее", `clientLead('${l.id}')`, "sec")}</div></div>`).join("")}</div>` : empty("Пока нет заявок", "Найдите предложение и отправьте заявку.", "Выбрать партнёра", "go('catalog')")}`;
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
  toast("Подтверждение клиента сохранено отдельно от статуса партнёра");
}
function withdraw(id) {
  let l = S.leads.find((x) => x.id === id);
  if (["WON", "LOST", "REJECTED"].includes(l.status))
    return toast("Заявка уже завершена");
  l.status = "WITHDRAWN";
  save();
  closeModal();
  render();
  toast("Заявка отозвана");
}
function openModal(t, b) {
  document.getElementById("overlay").innerHTML =
    `<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="row between" style="margin-bottom:20px"><h2>${t}</h2>${icon("x", "closeModal()", false, "Закрыть")}</div>${b}</div></div>`;
  enhanceControls(document.getElementById("overlay"));
  document
    .querySelector(
      ".modal input:not([type=hidden]),.modal .custom-control__trigger,.modal button",
    )
    ?.focus();
}
function closeModal() {
  closeControlPopup();
  document.getElementById("overlay").innerHTML = "";
  pendingAction = null;
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !e.defaultPrevented) closeModal();
});
function auth() {
  openModal(
    "Вход в TOYGO",
    `<p style="margin-bottom:16px">Введите тестовый номер. Реальное SMS не отправляется.</p>${field("Номер телефона", input("phone", S.user?.phone || "+7 700 123 45 67", "tel"))}<label class="check"><input type="checkbox" id="consent"> Принимаю условия обработки данных (демо)</label>${btn("Получить код", "authCode()", "", "arrow")}`,
  );
}
let authPhone = "";
function authCode() {
  if (!document.getElementById("consent").checked)
    return toast("Подтвердите согласие");
  authPhone = get("phone").trim();
  if (authPhone.replace(/\D/g, "").length < 10)
    return toast("Укажите корректный номер");
  openModal(
    "Подтверждение номера",
    `<div class="notice">Тестовый код: <strong>123456</strong></div><br>${field("Код из SMS", input("otp", "", "text", 'inputmode="numeric" maxlength="6"'))}${btn("Подтвердить", "authVerify()", "", "check")}`,
  );
}
function authVerify() {
  if (get("otp") !== "123456") return toast("Неверный тестовый код");
  S.user = { phone: authPhone, name: "Демо-клиент" };
  save();
  let a = pendingAction;
  closeModal();
  if (a) a();
  else {
    render();
    toast("Вы вошли в аккаунт");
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
    `<p>Получатели: <strong>${ids.map((id) => V(id).name).join(", ")}</strong></p><br>${field("Тип события", select("le", ["Свадьба", "Юбилей", "Корпоратив", "Другое"], S.event))}${field("Дата (можно не указывать)", input("ld", S.date, "date"))}${field("Гости", input("lg", S.guests, "number", 'min="0"'))}${field("Бюджет, ₸ (необязательно)", input("lb", "", "number", 'min="0"'))}${field("Комментарий", '<textarea id="ln" placeholder="Расскажите о мероприятии"></textarea>')}<label class="check"><input id="share" type="checkbox"> Согласен передать контакт указанным партнёрам</label><p style="margin:12px 0">Заявка не является бронированием или оплатой.</p>${btn("Отправить заявку", "submitLead()", "", "mail")}`,
  );
}
function submitLead() {
  if (!document.getElementById("share").checked)
    return toast("Подтвердите передачу контакта");
  if (leadTargets.some((id) => V(id).cat === 0) && +get("lg") <= 0)
    return toast("Для зала укажите количество гостей");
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
    `${field("Тип", select("rt", ["Коммуникация", "Проведённое мероприятие"], "Коммуникация"))}${field("Оценка", select("rr", [5, 4, 3, 2, 1], 5))}${field("Комментарий", '<textarea id="reviewtext"></textarea>')}${btn("На модерацию", "closeModal();toast('Отзыв отправлен на проверку')")}`,
  );
}
function account() {
  return `<h1>Профиль</h1><div class="section panel stack">${S.user ? `<h3>${esc(S.user.name)}</h3><p>${esc(S.user.phone)}</p>${btn("Мои заявки", "go('leads')", "sec", "mail")}${btn("Уведомления", "go('notifications')", "sec", "bell")}${btn("Изменить имя", "profileEdit()", "sec", "edit")}${btn("Выйти", "S.user=null;save();render();toast('Вы вышли')", "danger")}` : `<h3>Войдите, чтобы сохранить данные</h3>${btn("Вход по OTP", "auth()")}`}</div>`;
}
function profileEdit() {
  openModal(
    "Имя",
    field("Имя", input("pn", S.user.name)) +
      btn("Сохранить", "S.user.name=get('pn');save();closeModal();render()"),
  );
}
function notifications() {
  return `<h1>Уведомления</h1><div class="section panel stack"><div class="row between"><h3>Центр уведомлений</h3>${btn("Прочитать все", "set('noticeRead',true)", "sec")}</div>${[S.role === "client" ? "Ваши заявки сохраняются в истории." : "Новые заявки требуют внимания.", "Проверьте актуальность информации."].map((t) => `<div class="notice">${I("bell")} ${t} ${!S.noticeRead ? '<span class="tag">Новое</span>' : ""}</div>`).join("")}</div>`;
}
function workspace() {
  let isP = S.role === "partner",
    nav = isP ? pnav : anav;
  return `<div class="workspace"><aside class="side"><div class="logo" onclick="go('overview')"><img src="toygo-logo.svg" alt="TOYGO" class="logo__image"><em>${isP ? "Partner" : "Admin"}</em></div><small>${isP ? "Кабинет партнёра" : "Управление платформой"}</small>${nav.map(([p, i, t]) => `<button class="${S.page === p ? "active" : ""}" onclick="go('${p}')">${I(i)} ${t}${p === "leads" && isP ? ` <span class="count">${S.partnerLeads.filter((l) => l.status === "NEW").length}</span>` : ""}</button>`).join("")}</aside><div class="workbody"><header class="workhead"><div class="row"><span class="tag">${isP ? "Партнёр" : "Platform Admin"}</span><strong>${isP ? "Grand Hall Алматы" : "TOYGO Event"}</strong></div><div class="row">${icon("bell", "go('notifications')", false, "Уведомления")}${icon("user", "go('settings')", false, "Настройки")}</div></header><main class="workmain">${isP ? partner() : admin()}</main></div></div>`;
}
function kpi(t, n, i, c = "var(--lav)") {
  return `<div class="kpi"><div class="row between"><p>${t}</p><span class="tile" style="background:${c}">${I(i)}</span></div><div class="num">${n}</div></div>`;
}
function title(t, d, action = "") {
  return `<div class="row between" style="margin-bottom:22px"><div><div class="eyebrow">${S.role === "partner" ? "Рабочее пространство" : "Платформа TOYGO"}</div><h1>${t}</h1><p style="margin-top:6px">${d}</p></div>${action}</div>`;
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
        `<div class="grid g4">${kpi("Новые лиды", S.partnerLeads.filter((l) => l.status === "NEW").length, "mail")}${kpi("Требуют уточнения", 5, "calendar", "var(--amber)")}${kpi("В обсуждении", S.partnerLeads.filter((l) => l.status === "DISCUSSION").length, "clock", "var(--mint)")}${kpi("Подтверждены", S.partnerLeads.filter((l) => l.status === "WON").length, "check", "var(--pink)")}</div><div class="section grid g2"><div class="panel"><div class="row between"><h2>Новые заявки</h2><button class="linkbtn" onclick="go('leads')">Все →</button></div><div class="stack" style="margin-top:12px">${S.partnerLeads
          .slice(0, 3)
          .map(
            (l) =>
              `<div class="row between" style="border-bottom:1px solid var(--line);padding:12px 0"><div><strong>${esc(l.event)}</strong><p>${dateFmt(l.date)} · ${l.guests} гостей</p>${tag(l.status)}</div>${btn("Открыть", `partnerLead('${l.id}')`, "sec")}</div>`,
          )
          .join(
            "",
          )}</div></div><div class="panel stack"><h2>Задачи на сегодня</h2><div class="notice warn">${I("clock")} 5 слотов требуют подтверждения</div>${btn("Подтвердить период", "go('calendar')", "soft")}<div class="notice">${I("edit")} 1 карточка в черновике</div>${btn("Открыть карточки", "go('listings')", "sec")}</div></div><div class="section panel">${calendar(true)}</div>`
      );
    case "leads":
      return title("Лиды", "Адресные заявки вашей организации") + leadTable();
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
        `<div class="tablewrap"><table><thead><tr><th>Карточка</th><th>Статус</th><th>Действия</th></tr></thead><tbody>${S.listings.map((l) => `<tr><td><strong>${esc(l.name)}</strong></td><td>${tag(l.status)}</td><td>${btn("Редактировать", `editListing(${l.id})`, "sec")} ${btn("Ресурсы", "go('resources')", "soft")} ${btn("Пакеты", "go('packages')", "soft")}</td></tr>`).join("")}</tbody></table></div>`
      );
    case "resources":
      return (
        title(
          "Ресурсы и залы",
          "Вместимость, интервалы и буферы",
          btn(
            "Добавить ресурс",
            "simpleEdit('Новый ресурс',['Название','Вместимость','Буфер, мин'])",
            "",
            "plus",
          ),
        ) +
        table(
          ["Ресурс", "Вместимость", "Буфер", "Действие"],
          [
            [
              "Большой зал",
              "450 гостей",
              "60 мин",
              btn(
                "Изменить",
                "simpleEdit('Большой зал',['Название','Вместимость','Буфер, мин'])",
                "sec",
              ),
            ],
            [
              "Малый зал",
              "180 гостей",
              "45 мин",
              btn(
                "Изменить",
                "simpleEdit('Малый зал',['Название','Вместимость','Буфер, мин'])",
                "sec",
              ),
            ],
            [
              "Зал Crystal",
              "300 гостей",
              "60 мин",
              btn(
                "Изменить",
                "simpleEdit('Зал Crystal',['Название','Вместимость','Буфер, мин'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "packages":
      return (
        title(
          "Пакеты и цены",
          "Ориентиры и коммерческие условия",
          btn(
            "Создать пакет",
            "simpleEdit('Пакет',['Название','Цена','Единица','Мин. гостей','Доплаты'])",
            "",
            "plus",
          ),
        ) +
        table(
          ["Пакет", "Ресурс", "Цена", "Действие"],
          [
            [
              "Стандарт",
              "Большой зал",
              "25 000 ₸ / гость",
              btn(
                "Изменить",
                "simpleEdit('Стандарт',['Цена','Включения','Доплаты'])",
                "sec",
              ),
            ],
            [
              "Премиум",
              "Большой зал",
              "35 000 ₸ / гость",
              btn(
                "Изменить",
                "simpleEdit('Премиум',['Цена','Включения','Доплаты'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "analytics":
      return analytics();
    case "notifications":
      return notifications();
    case "plan":
      return (
        title(
          "Тариф и лимиты",
          "Коммерческие функции — демонстрационный этап",
        ) +
        `<div class="grid g3">${[
          ["Start", "0 ₸", "Базовый профиль"],
          ["Basic", "25 000 ₸ / мес", "Все адресные лиды"],
          ["PRO", "50 000 ₸ / мес", "Расширенная аналитика"],
        ]
          .map(
            ([n, p, d], i) =>
              `<div class="panel stack">${i === 0 ? '<span class="tag green">Пилотный доступ</span>' : '<span class="tag">Коммерческий MVP</span>'}<h2>${n}</h2><h3>${p}</h3><p>${d}</p>${btn("Детали", `openModal('${n}','<p>Тарифы и квоты подлежат согласованию. Оплата отключена в демо.</p>')`, "sec")}</div>`,
          )
          .join("")}</div>`
      );
    case "team":
      return (
        title(
          "Команда",
          "Роли и права доступа",
          btn(
            "Пригласить",
            "simpleEdit('Приглашение',['Телефон','Роль','Ресурс'])",
            "",
            "plus",
          ),
        ) +
        table(
          ["Сотрудник", "Роль", "Статус", "Действие"],
          [
            ["Демо-владелец", "Owner", tag("ACTIVE"), "—"],
            [
              "Оператор",
              "Operator",
              tag("ACTIVE"),
              btn(
                "Права",
                "simpleEdit('Права оператора',['Роль','Ресурс'])",
                "sec",
              ),
            ],
          ],
        )
      );
    case "reviews":
      return (
        title("Отзывы", "Оценки коммуникации и проведённых мероприятий") +
        table(
          ["Автор", "Тип", "Оценка", "Действие"],
          [
            [
              "Алия",
              "Коммуникация",
              "5 / 5",
              btn("Ответить", "simpleEdit('Ответ на отзыв',['Ответ'])", "sec"),
            ],
          ],
        )
      );
    case "feedback":
      return (
        title("Обратная связь", "Приватная оценка платформы") +
        `<div class="panel">${field("Оценка", select("nps", [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], 10))}${field("Комментарий", "<textarea></textarea>")}${btn("Отправить", "toast('Спасибо за обратную связь')")}</div>`
      );
    default:
      return (
        title("Настройки", "Профиль организации и уведомления") +
        `<div class="panel">${field("Организация", input("org", "Grand Hall Алматы"))}${field("Рабочий номер", input("orgphone", "+7 700 000 00 00"))}<label class="check"><input type="checkbox" checked> SMS о новых лидах</label>${btn("Сохранить", "audit('Настройки организации изменены');toast('Сохранено в демо')")}</div>`
      );
  }
}
function table(h, rows) {
  return `<div class="tablewrap"><table><thead><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function leadTable() {
  return (
    `<div class="panel" style="margin-bottom:14px"><div class="row">${field("Статус", select("lfilter", [["ALL", "Все"], ...["NEW", "CONTACT_ATTEMPTED", "CONTACTED", "DISCUSSION", "WON", "LOST", "REJECTED"].map((s) => [s, states[s][0]])], window.lfilter || "ALL", 'onchange="window.lfilter=this.value;render()"'))}</div></div>` +
    table(
      ["ID", "Событие", "Дата", "Гости", "Статус", "Действие"],
      S.partnerLeads
        .filter(
          (l) =>
            !window.lfilter ||
            window.lfilter === "ALL" ||
            l.status === window.lfilter,
        )
        .map((l) => [
          l.id,
          esc(l.event),
          dateFmt(l.date),
          l.guests || "—",
          tag(l.status),
          btn("Открыть", `partnerLead('${l.id}')`, "sec"),
        ]),
    )
  );
}
function partnerLead(id) {
  let l = S.partnerLeads.find((x) => x.id === id);
  let options =
    {
      NEW: ["CONTACT_ATTEMPTED", "CONTACTED", "REJECTED"],
      CONTACT_ATTEMPTED: ["CONTACTED", "LOST", "REJECTED"],
      CONTACTED: ["DISCUSSION", "WON", "LOST"],
      DISCUSSION: ["WON", "LOST"],
      WON: [],
      LOST: [],
      REJECTED: [],
    }[l.status] || [];
  openModal(
    "Лид " + id,
    `<div class="stack"><h3>${esc(l.event)}</h3>${tag(l.status)}<p>${dateFmt(l.date)} · ${l.guests || "—"} гостей · бюджет ${l.budget ? fmt(l.budget) : "не указан"}</p><div class="notice">${I("phone")} ${esc(l.name || "Клиент")} · +7 (700) 000-00-00 (демо)</div><div class="timeline"><div><strong>Заявка поступила</strong></div>${(l.history || []).map((s) => `<div>${tag(s)}</div>`).join("")}</div>${
      options.length
        ? `${field(
            "Следующее действие",
            select(
              "nextstatus",
              options.map((s) => [s, states[s][0]]),
              options[0],
            ),
          )}${field("Причина (обязательна для отказа/потери)", select("reason", ["", "Дата занята", "Бюджет", "Нет ответа клиента", "Выбран другой партнёр", "Другое"], ""))}${btn("Сохранить статус", `updateLead('${id}')`, "", "check")}`
        : '<div class="notice">Терминальный статус. Исправление — через администратора.</div>'
    }<small>Статус WON не меняет календарь автоматически.</small></div>`,
  );
}
function updateLead(id) {
  let l = S.partnerLeads.find((x) => x.id === id),
    n = get("nextstatus");
  if (["LOST", "REJECTED"].includes(n) && !get("reason"))
    return toast("Укажите причину");
  l.status = n;
  l.history = [...(l.history || []), n];
  l.reason = get("reason");
  let cl = S.leads.find((x) => x.id === id);
  if (cl) cl.status = n;
  audit(id + " → " + n);
  closeModal();
  render();
  toast("Статус сохранён");
}
function slotKey(r, d) {
  return `${r}:${S.week}:${d}`;
}
function slot(r, d) {
  return (
    S.slots[slotKey(r, d)] ||
    calStates[
      (r * 3 + d) % 5 === 0
        ? 1
        : (r + d) % 6 === 0
          ? 4
          : (r + d) % 5 === 0
            ? 2
            : (r + d) % 7 === 0
              ? 3
              : 0
    ]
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
  return `<div class="row between" style="margin-bottom:14px"><h2>Календарь залов</h2>${btn("Подтвердить период", "bulkConfirm()", "soft", "check")}</div><div class="row between" style="margin-bottom:14px"><div class="row">${btn("‹", "set('week',S.week-1)", "sec")}<strong>${calDate(0)} — ${calDate(6)}</strong>${btn("›", "set('week',S.week+1)", "sec")}</div><div class="tag gray">Неделя · Asia/Almaty</div></div><div class="row" style="margin-bottom:12px">${calStates.map(tag).join("")}</div><div style="overflow:auto"><div class="calendar"><div class="calcell head">Ресурс / дата</div>${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((t, d) => `<div class="calcell head">${t}<br>${calDate(d)}</div>`).join("")}${resources.map((r, i) => `<div class="calcell res">${r}</div>${Array.from({ length: 7 }, (_, d) => `<button class="calcell ${slot(i, d)}" title="${states[slot(i, d)][0]}" onclick="editSlot(${i},${d})">${I(states[slot(i, d)][2])}</button>`).join("")}`).join("")}</div></div><p style="margin-top:12px">Нажмите на слот для изменения статуса. Подтверждение периода не снимает удержания и брони.</p>`;
}
function editSlot(r, d) {
  selectedSlot = [r, d];
  openModal(
    resources[r] + " · " + calDate(d),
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
    return toast("Конец должен быть позже начала");
  if (n === "HOLD" && !get("expiry")) return toast("Укажите срок удержания");
  S.slots[slotKey(r, d)] = n;
  audit(resources[r] + " " + calDate(d) + " → " + n);
  closeModal();
  render();
  toast("Слот обновлён");
}
function bulkConfirm() {
  openModal(
    "Подтвердить период",
    `<p>Обновить свежесть слотов выбранной недели. Состояния HOLD, CONFIRMED и CLOSED не изменяются. Неизвестный слот не становится свободным.</p><br>${btn("Подтвердить", "audit('Подтверждён период '+calDate(0)+' — '+calDate(6));closeModal();toast('Свежесть периода обновлена (демо)')", "", "check")}`,
  );
}
function editListing(id) {
  let l = S.listings.find((x) => x.id === id);
  openModal(
    id ? "Редактор карточки" : "Новая карточка",
    `${field("Название", input("lname", l?.name || ""))}${field(
      "Категория",
      select(
        "lc",
        cats.map((x) => x[0]),
        "Залы",
      ),
    )}${field("Описание", "<textarea>Банкетный зал для мероприятий</textarea>")}${field("Адрес", input("la", "Алматы"))}<div class="notice">Опубликованная редакция остаётся доступной до одобрения изменений.</div><br>${btn("Сохранить черновик", `saveListing(${id},'DRAFT')`, "sec")} ${btn("На модерацию", `saveListing(${id},'SUBMITTED')`)}`,
  );
}
function saveListing(id, status) {
  let name = get("lname").trim();
  if (!name) return toast("Введите название");
  if (id)
    Object.assign(
      S.listings.find((x) => x.id === id),
      { name, status },
    );
  else S.listings.push({ id: Date.now(), name, status });
  if (status === "SUBMITTED")
    S.moderation.push({
      id: "M-" + Date.now().toString().slice(-5),
      name,
      org: "Grand Hall",
      status,
    });
  audit("Карточка " + name + " → " + status);
  closeModal();
  render();
  toast("Сохранено");
}
function simpleEdit(t, fields) {
  openModal(
    t,
    fields.map((f, i) => field(f, input("sf" + i, ""))).join("") +
      btn(
        "Сохранить",
        "closeModal();audit('Демо-настройка обновлена');toast('Демонстрационное действие сохранено')",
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
        `<div class="panel">${field("Горизонт календаря, мес.", input("hor", 18, "number"))}${field("Лимит пакетной отправки", input("batch", 5, "number"))}${field("Лимит сравнения", input("comp", 4, "number"))}<label class="check"><input type="checkbox" checked> Public MVP</label><label class="check"><input type="checkbox"> Коммерческий биллинг</label>${btn("Сохранить", "audit('Настройки платформы изменены');toast('Демо-настройки сохранены')")}</div>`
      );
  }
}
function moderate(id) {
  let x = S.moderation.find((x) => x.id === id);
  openModal(
    "Проверка " + esc(x.name),
    `<div class="stack"><h3>${esc(x.org)}</h3>${tag(x.status)}<div class="notice">Проверка медиа, контактов и подтверждения полномочий.</div>${field(
      "Решение",
      select(
        "modres",
        [
          ["PUBLISHED", "Одобрить"],
          ["CHANGES_REQUESTED", "На доработку"],
          ["REJECT", "Отклонить"],
        ],
        "PUBLISHED",
      ),
    )}${field("Комментарий", '<textarea id="modnote"></textarea>')}${btn("Применить", `modSave('${id}')`, "", "check")}</div>`,
  );
}
function modSave(id) {
  let x = S.moderation.find((x) => x.id === id),
    n = get("modres");
  if (n !== "PUBLISHED" && !get("modnote").trim())
    return toast("Укажите причину");
  x.status = n;
  let l = S.listings.find((l) => l.name === x.name);
  if (l) l.status = n;
  audit(id + " → " + n);
  closeModal();
  render();
  toast("Решение модератора сохранено");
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
  if (S.page === "legal")
    return `<h1>Правила и конфиденциальность</h1><div class="section panel stack"><h3>Демонстрационный режим</h3><p>Не вводите реальные персональные данные. Данные сохраняются только в браузере. TOYGO не принимает оплату за мероприятия.</p>${btn("Очистить демо-данные", "resetDemo()", "danger")}</div>`;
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
              account,
              notifications,
              help: helpPage,
              join: partnerPage,
            }[p] || misc
          )()
        : "";
  document.getElementById("app").innerHTML =
    demo() +
    (S.role === "client"
      ? header() + `<main class="wrap">${body}</main>` + footer()
      : workspace());
  enhanceControls(document.getElementById("app"));
  const calendar = document.getElementById("availability-calendar");
  if (calendar)
    showDatePicker(document.getElementById("availability-date"), calendar);
}
function resetDemo() {
  if (!confirm("Сбросить все демонстрационные изменения?")) return;
  S = structuredClone(initial);
  save();
  render();
  toast("Демо сброшено");
}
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
