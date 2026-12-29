// A category of the plan can hold several options. The main one counts in the budget: the one the client
// marked, or the first added. A refused option never is. The calm plan has no options and keeps a single hall.
// Every event has its own plan. The open one lies in S under these keys, the others wait in S.plans.
const planKeys = ["selected", "mainOffers", "offerStatus", "offerDeals", "ownOffers"];
const planEvent = () => S.events.find((item) => item.id === S.eventId) || S.events[0];
const newEventId = () => Math.max(Date.now(), ...S.events.map((e) => e.id + 1));
function stashPlan() {
  S.plans = { ...S.plans, [planEvent().id]: Object.fromEntries(planKeys.map((k) => [k, S[k]])) };
}
function loadPlan(id) {
  const { [id]: plan, ...others } = S.plans || {};
  Object.assign(S, structuredClone(Object.fromEntries(planKeys.map((k) => [k, initial[k]]))), plan, { plans: others, eventId: id });
}
function openPlan(id) { stashPlan(); loadPlan(id); }
function switchEvent(id) {
  if (id === planEvent()?.id) return;
  openPlan(id);
  save();
  render();
}
// Offers chosen before there was any event go to the first one.
function addEvent(event) {
  const first = !S.events.length;
  if (!first) stashPlan();
  S.events.push(event);
  if (first) S.eventId = event.id;
  else loadPlan(event.id);
}
const planOptions = (cat) => S.selected.map(V).filter((v) => v.cat === cat);
// Where the client is with each partner: [name, what to do next]. The first two are set by TOYGO, the client
// picks the others in any order.
const planStatuses = {
  REVIEW: ["На рассмотрении", "Отправьте заявку, чтобы узнать условия и свободные даты."],
  SENT: ["Заявка отправлена", "Контакты доступны в заявке. После начала обсуждения измените статус на «На согласовании»."],
  TALKS: ["На согласовании", "Уточните дату, состав услуг, цену и предоплату."],
  AGREED: ["Условия согласованы", "Подтвердите бронирование и зафиксируйте согласованные условия. До подтверждения брони дата может оставаться доступной для других клиентов."],
  BOOKED: ["Забронировано", "Бронирование подтверждено. Укажите согласованную стоимость и внесённую предоплату."],
  REFUSED: ["Не актуально", "Вариант не учитывается в бюджете."],
};
const autoStatus = (id) => (offerLead(id) ? "SENT" : "REVIEW");
const planStatus = (id) => S.offerStatus?.[id] || autoStatus(id);
function putOfferStatus(id, status, plan = S) {
  plan.offerStatus = { ...plan.offerStatus, [id]: status };
  if (status === autoStatus(id)) delete plan.offerStatus[id];
  if (status === "BOOKED") plan.mainOffers = { ...plan.mainOffers, [V(id).cat]: id };
}
function setOfferStatus(id, status) {
  const event = planEvent(), before = planTotal(event);
  putOfferStatus(id, status);
  refreshPlan(() => document.getElementById("offer-status-" + id)?.closest(".custom-control")?.querySelector("button"));
  const total = planTotal(event);
  toast(total === before ? "Статус обновлён" : `Статус обновлён. Бюджет пересчитан: ${budgetText(event)}`, "success");
}
function mainOffer(cat) {
  const options = planOptions(cat).filter((v) => planStatus(v.id) !== "REFUSED");
  return options.find((v) => v.id === S.mainOffers?.[cat]) || options[0];
}
function addToPlan(ids) {
  const kept = quiet() ? S.selected.filter((x) => !ids.some((id) => V(id).cat === V(x).cat)) : S.selected;
  S.selected = [...new Set([...kept, ...ids])];
}
// The agreed price of the whole service replaces the price from the catalogue.
const offerDeal = (id) => S.offerDeals?.[id];
const offerCost = (v, event) => offerDeal(v.id)?.price ?? (v.price || 0) * (v.cat === 0 && !v.own ? event.guests : 1);
const planTotal = (event) => cats.reduce((sum, _, cat) => { const v = mainOffer(cat); return sum + (v ? offerCost(v, event) : 0); }, 0);
const mainOffers = () => cats.map((_, cat) => mainOffer(cat)).filter(Boolean);
const planPaid = () => mainOffers().reduce((sum, v) => sum + (offerDeal(v.id)?.paid || 0), 0);
const planExact = () => mainOffers().length > 0 && mainOffers().every((v) => offerDeal(v.id));
const budgetText = (event) => (planExact() ? "" : "≈ ") + fmt(planTotal(event));
function refreshPlan(focused) {
  save();
  const top = scrollY;
  render();
  // The Kazakh text is put in after the render and has another height: keep the page where it was.
  setTimeout(() => scrollTo({ top, behavior: "instant" }));
  focused()?.focus({ preventScroll: true });
}
function setMainOffer(id) {
  const cat = V(id).cat, event = planEvent(), before = planTotal(event);
  S.mainOffers = { ...S.mainOffers, [cat]: id };
  refreshPlan(() => document.getElementById("main-offer-" + id));
  toast(planTotal(event) === before ? "Основной вариант изменён" : `Бюджет пересчитан: ${budgetText(event)}`, "success");
}
function askRemoveOffer(id) {
  openModal(
    "Убрать из плана?",
    `<div class="stack"><h3>${esc(V(id).name)}</h3><p>${id < 0 ? "Данные исполнителя, его статус, цена и предоплата удалятся." : "Статус, цена и предоплата по этому варианту удалятся."}</p></div><div class="actions-end">${btn("Отмена", "closeModal()", "sec")}${btn("Убрать", `removeSelected(${id},true)`, "danger", "trash")}</div>`,
  );
}
function editDeal(id) {
  const v = V(id), deal = offerDeal(id);
  openModal(
    "Цена и предоплата",
    `<div class="stack"><h3>${esc(v.name)}</h3><p>Укажите сумму за всю услугу${v.cat === 0 ? ", а не за одного гостя" : ""}. Она заменит примерную цену в бюджете.</p></div><br>${requiredField("Согласованная цена, ₸", groupedInput("dprice", deal?.price || ""))}${field("Внесённая предоплата, ₸", groupedInput("dpaid", deal?.paid || ""))}<div class="actions-end">${deal ? btn("Удалить цену", `saveDeal(${id},true)`, "sec") : ""}${btn("Сохранить", `saveDeal(${id})`, "", "check")}</div>`,
  );
}
function saveDeal(id, clear = false) {
  if (!clear && !formValid(() => [[+get("dprice") <= 0, "dprice", "Укажите согласованную цену"], [+get("dpaid") > +get("dprice"), "dpaid", "Предоплата больше согласованной цены"]])) return;
  const event = planEvent(), { [id]: old, ...others } = S.offerDeals || {};
  S.offerDeals = clear ? others : { ...others, [id]: { price: +get("dprice"), paid: +get("dpaid") || 0 } };
  closeModal();
  refreshPlan(() => document.getElementById("offer-deal-" + id));
  toast(`Бюджет пересчитан: ${budgetText(event)}`, "success");
}
function editOwnOffer(cat, id = 0) {
  const v = id ? V(id) : { cat };
  openModal(
    id ? "Изменить исполнителя" : "Свой исполнитель",
    `${id ? "" : "<p>Добавьте того, с кем договариваетесь сами. TOYGO не отправляет ему заявки, но статус и расходы будут в вашем плане.</p><br>"}${requiredField("Имя или название", input("oname", v.name || "", "text", 'maxlength="80"'))}${field("Категория", select("ocat", cats.map((c, i) => [i, c[0]]), v.cat))}${field("Телефон", `<span class="phone-control"><span class="phone-prefix" aria-hidden="true">+7</span>${input("ophone", formatPhone(v.phone || ""), "tel", 'inputmode="numeric" maxlength="13" placeholder="700 123 45 67" aria-label="Телефон после +7" oninput="maskPhone(this,event)" onpaste="pastePhone(event,this)"')}</span>`)}${field("Примерная цена за всю услугу, ₸", groupedInput("oprice", v.price || ""))}${field("Заметки", `<textarea id="onote" rows="4" maxlength="500" placeholder="О чём договорились, что входит в цену, что важно не забыть">${esc(v.note || "")}</textarea>`)}<div class="actions-end">${btn("Сохранить", `saveOwnOffer(${id})`, "", "check")}</div>`,
  );
}
function saveOwnOffer(id) {
  const phone = get("ophone").replace(/[^0-9]/g, "");
  if (!formValid(() => [[!get("oname").trim(), "oname", "Укажите имя или название"], [![0, 10].includes(get("ophone").replace(/[^0-9]/g, "").length), "ophone", "Введите номер полностью"]])) return;
  const own = { id: id || -Math.max(Date.now(), ...S.ownOffers.map((o) => 1 - o.id)), own: true, cat: +get("ocat"), name: get("oname").trim(), phone, price: +get("oprice") || 0, note: get("onote").trim() };
  S.ownOffers = id ? S.ownOffers.map((o) => (o.id === id ? own : o)) : [...S.ownOffers, own];
  addToPlan([own.id]);
  closeModal();
  refreshPlan(() => document.getElementById("main-offer-" + own.id));
  toast(id ? "Данные исполнителя сохранены" : "Исполнитель добавлен в план", "success");
}
function mytoy() {
  if (quiet()) return quietPlan();
  const event = planEvent();
  if (!event)
    return `<h1>Мой той</h1>${empty("У вас пока нет мероприятий", S.selected.length ? "Создайте мероприятие, и выбранные вами предложения появятся в плане." : "Создайте мероприятие, чтобы начать планирование.", "Создать новый той", "eventModal()")}`;
  const main = cats.map((_, cat) => mainOffer(cat)), chosen = main.filter(Boolean);
  const total = planTotal(event);
  const completed = chosen.length, booked = chosen.filter((v) => planStatus(v.id) === "BOOKED").length;
  const waiting = chosen.filter((v) => !v.own && planStatus(v.id) === "REVIEW");
  const progress = Math.round((completed / cats.length) * 100);
  const tasks = [
    "Определить формат и детали мероприятия",
    "Выбрать площадку",
    "Отправить заявки выбранным исполнителям",
    "Согласовать дату и условия",
    "Дополнить план услугами",
  ];
  const checked = S.plannerTasks?.[event.id] || [];
  const notes = S.plannerNotes?.[event.id] || "";
  const sections = [
    {
      cat: 0,
      title: "Банкетный зал",
      subtitle: "Место проведения вашего мероприятия",
    },
    {
      cat: 2,
      title: "Ведущий",
      subtitle: "Профессиональный ведущий создаст атмосферу вашего тоя",
    },
    {
      cat: 3,
      title: "Фото",
      subtitle: "Сохраните самые важные моменты",
    },
    {cat: 1, title: "Агентство", subtitle: "Организация и координация"},
    {cat: 4, title: "Декор", subtitle: "Оформление праздника"},
    {cat: 5, title: "Видео", subtitle: "Видеосъёмка и монтаж"},
  ];
  const optionCard = (item, isMain) => {
    const lead = offerLead(item.id), status = planStatus(item.id), refused = status === "REFUSED", auto = autoStatus(item.id);
    const statuses = Object.entries(planStatuses).filter(([k]) => k === auto || !["REVIEW", "SENT"].includes(k)).map(([k, [name]]) => [k, name]);
    const deal = offerDeal(item.id), rest = deal && deal.price - deal.paid;
    const money = deal ? `<dl class="toy-deal"><div><dt>Согласовано</dt><dd>${fmt(deal.price)}</dd></div><div><dt>Внесено</dt><dd>${fmt(deal.paid)}</dd></div><div><dt>Осталось</dt><dd>${rest ? fmt(rest) : "Оплачено"}</dd></div></dl>` : `<strong class="toy-service__price">${item.own ? (item.price ? `≈ ${fmt(item.price)}` : "Цена не указана") : offerPrice(item)}</strong>`;
    const dealLink = deal || ["TALKS", "AGREED", "BOOKED"].includes(status) ? `<button type="button" class="toy-link toy-deal__edit" id="offer-deal-${item.id}" onclick="editDeal(${item.id})">${I("wallet")} ${deal ? "Изменить цену и предоплату" : "Указать цену и предоплату"}</button>` : "";
    const next = item.own && status === "REVIEW" ? "Свяжитесь с исполнителем и обсудите дату, услуги и цену." : planStatuses[status][1];
    return `<article class="toy-option ${isMain ? "toy-option--main" : ""} ${refused ? "toy-option--refused" : ""}"><div class="toy-option__top"><label class="toy-option__pick"><input type="radio" id="main-offer-${item.id}" name="main-offer-${item.cat}" ${isMain ? "checked" : ""} ${refused ? "disabled" : ""} onchange="setMainOffer(${item.id})"><span>${isMain ? "Основной вариант" : refused ? "Не участвует в плане" : "Сделать основным"}</span></label><label class="toy-status toy-status--${status.toLowerCase()}"><span>Статус</span>${select("offer-status-" + item.id, statuses, status, `onchange="setOfferStatus(${item.id},this.value)"`)}</label></div>${item.own ? `<div class="toy-service__body toy-service__body--own"><span class="toy-icon toy-own__icon">${I(cats[item.cat][1])}</span><div class="toy-service__info"><div class="row between"><h3>${esc(item.name)}</h3><span class="tag gray">Свой исполнитель</span></div>${item.phone ? `<a class="toy-own__phone" href="tel:+7${esc(item.phone)}">${I("phone")} +7 ${esc(formatPhone(item.phone))}</a>` : ""}${money}${dealLink}${item.note ? `<p class="toy-own__note">${esc(item.note)}</p>` : ""}<p class="toy-option__next">${next}</p><div class="toy-service__actions">${btn("Изменить", `editOwnOffer(${item.cat},${item.id})`, "sec", "edit")}${icon("x", `removeSelected(${item.id})`, false, "Убрать из плана")}</div></div></div>` : `<div class="toy-service__body">${photo(item)}<div class="toy-service__info"><div class="row between"><h3>${esc(item.name)}</h3><strong class="toy-rating">${offerRating(item)}</strong></div><small>${I("pin")} ${offerLocation(item)}</small><div class="row"><span class="tag gray">${esc(item.resource)}</span>${item.cat === 0 ? `<span class="tag gray">${offerCapacity(item)}</span>` : ""}</div>${lead && lead.status !== "NEW" ? `<div class="toy-lead"><small>Ответ партнёра</small> ${tag(lead.status)}</div>` : ""}${money}${dealLink}<p class="toy-option__next">${next}</p><div class="toy-service__actions">${btn("Подробнее", `go('detail',${item.id})`, "sec")}${lead ? btn("Открыть заявку", `clientLead('${lead.id}')`, "", "mail") : btn("Оставить заявку", `startLead([${item.id}])`, refused ? "sec" : "", "mail")}${icon("x", `removeSelected(${item.id})`, false, "Убрать из плана")}</div></div></div>`}</article>`;
  };
  const serviceCard = ({ cat, title, subtitle }) => {
    const options = planOptions(cat), reserved = main[cat] && planStatus(main[cat].id) === "BOOKED";
    return `<section class="toy-card toy-service"><div class="toy-card__head"><div class="toy-card__title"><span class="toy-icon">${I(cats[cat][1])}</span><div><h3>${title} ${options.length > (reserved ? 1 : 0) ? `<span class="toy-chosen">${options.length > 1 ? `✓ Вариантов: ${options.length}` : "✓ Выбрано"}</span>` : ""}${reserved ? ' <span class="toy-chosen toy-chosen--booked">✓ Забронировано</span>' : ""}</h3><p>${subtitle}</p></div></div><div class="toy-card__links"><button class="toy-link" onclick="editOwnOffer(${cat})">${I("user")} Свой исполнитель</button><button class="toy-link" onclick="category(${cat})">${options.length ? `${I("plus")} Добавить вариант` : `${I("search")} Подобрать`}</button></div></div>${options.length ? `<div class="toy-options" role="radiogroup" aria-label="Основной вариант">${options.map((v) => optionCard(v, v.id === main[cat]?.id)).join("")}</div>` : `<div class="toy-service__empty"><div class="toy-empty-art toy-empty-art--${cat}" aria-hidden="true"><span>${I(cats[cat][1])}</span><i>${I("spark")}</i></div><span>Пока не выбрано</span></div>`}</section>`;
  };
  const dateOffset = (days) => {
    if (!event.date) return "Дата не указана";
    const date = new Date(`${event.date}T12:00:00`);
    date.setDate(date.getDate() - days);
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };
  return `<div class="toy-page"><section class="toy-hero"><div><h1>Мой той <span>♡</span></h1><p>Ваш личный планировщик праздника — здесь вы собираете площадку, услуги и идеи, управляете задачами, бюджетом и сроками подготовки.</p></div><img src="mytoy-hero.png" alt=""></section><section class="toy-event-picker toy-card"><div class="toy-picker-label"><span class="toy-icon">${I("calendar")}</span><div><h3>Выберите ваш той</h3><p>Переключайтесь между запланированными мероприятиями</p></div></div><div class="toy-events">${S.events.map((item) => `<button class="toy-event ${item.id === event.id ? "active" : ""}" onclick="switchEvent(${item.id})"><span class="toy-icon">${I("spark")}</span><span><strong>${esc(item.name)}</strong><small>${item.id === event.id ? "Активное мероприятие" : dateFmt(item.date)}</small></span><span class="toy-event__check">${item.id === event.id ? I("check") : ""}</span></button>`).join("")}</div><button class="btn sec toy-new" onclick="eventModal()">${I("plus")} Создать новый той</button></section><section class="toy-summary toy-card"><div class="toy-summary__main"><div class="toy-card__title"><span class="toy-icon">${I("calendar")}</span><div><h3>Мой праздник</h3><p>${esc(event.name)}</p></div></div><div class="toy-summary__fields"><div>${I("spark")} <span><small>Тип мероприятия</small><strong>${esc(event.type || S.event)}</strong></span></div><div>${I("pin")} <span><small>Город</small><strong>${esc(S.city || "Алматы")}</strong></span></div><div>${I("calendar")} <span><small>Дата</small><strong>${dateFmt(event.date)}</strong></span></div><div>${I("users")} <span><small>Гостей</small><strong>${event.guests ? groupDigits(event.guests) : "Не указано"}</strong></span></div><div>${I("wallet")} <span><small>Бюджет</small><strong>${event.budget ? fmt(event.budget) : "Не указан"}</strong></span></div></div></div><div class="toy-progress"><strong>Планирование: ${progress}%</strong><div class="bar"><span style="width:${progress}%"></span></div><small>${completed} из ${cats.length} категорий выбрано${booked ? ` · забронировано: ${booked}` : ""}</small><button class="btn sec" onclick="eventModal(true)">${I("edit")} Редактировать мероприятие</button><button class="toy-link toy-delete" onclick="askDeleteEvent(${event.id})">${I("trash")} Удалить мероприятие</button></div></section><div class="toy-layout"><div class="toy-main">${sections.map(serviceCard).join("")}<section class="toy-card"><div class="toy-card__head"><div class="toy-card__title"><span class="toy-icon">${I("layers")}</span><div><h3>Другие услуги моего тоя</h3><p>Дополнительные услуги и исполнители для вашего праздника</p></div></div></div><div class="toy-extra-list">${[
    1, 4, 5,
  ]
    .map((cat) => {
      const item = main[cat];
      return `<div class="toy-extra"><span class="toy-icon">${I(cats[cat][1])}</span><div><strong>${cats[cat][0]}</strong><small>${item ? esc(item.name) : "Пока не выбрано"}</small></div>${item ? `<strong>${offerDeal(item.id) ? fmt(offerDeal(item.id).price) : !item.own ? offerPrice(item) : item.price ? `≈ ${fmt(item.price)}` : ""}</strong>` : ""}<button class="btn sec" onclick="${item ? (item.own ? `editOwnOffer(${cat},${item.id})` : `go('detail',${item.id})`) : `category(${cat})`}">${item ? "Подробнее" : "Подобрать"}</button></div>`;
    })
    .join(
      "",
    )}</div></section><section class="toy-suggestions"><h3>${I("spark")} Что ещё добавить?</h3><p>Дополните ваш план и сделайте той ещё более особенным</p><div>${[1, 3, 4, 5].map((cat) => `<button onclick="category(${cat})"><span class="toy-icon">${I(cats[cat][1])}</span><strong>${cats[cat][0]}</strong><span>→</span></button>`).join("")}</div></section></div><aside class="toy-aside"><section class="toy-card toy-budget"><div class="toy-card__title"><span class="toy-icon">${I("wallet")}</span><div><h3>Бюджет</h3><p>${planExact() ? "Стоимость по согласованным ценам" : "Ориентировочная стоимость по основным вариантам"}</p></div></div><div class="toy-budget__total"><strong>${budgetText(event)}</strong><small>${event.budget ? `из ${fmt(event.budget)}` : "Бюджет не указан"}</small></div><div class="bar"><span style="width:${Math.min(100, event.budget ? (total / event.budget) * 100 : 0)}%"></span></div><div class="toy-budget__list">${cats
    .map((c, i) => {
      const v = main[i];
      return `<div><span>${I(c[1])} ${c[0]} (${planOptions(i).filter((o) => planStatus(o.id) !== "REFUSED").length})</span><strong>${!v ? "—" : offerDeal(v.id) ? fmt(offerCost(v, event)) : !v.own && i === 0 && !event.guests ? offerPrice(v) : v.own && !v.price ? "Не указана" : `≈ ${fmt(offerCost(v, event))}`}</strong></div>`;
    })
    .join(
      "",
    )}</div>${chosen.some((v) => offerDeal(v.id)) ? `<div class="toy-budget__paid"><div><span>Внесено</span><strong>${fmt(planPaid())}</strong></div><div><span>Осталось заплатить</span><strong>${planExact() ? "" : "≈ "}${fmt(total - planPaid())}</strong></div></div>` : ""}${!event.guests && main[0] && !main[0].own && !offerDeal(main[0].id) ? `<button class="toy-link" onclick="eventModal(true)">${I("users")} Укажите количество гостей</button>` : ""}</section><section class="toy-card toy-tasks"><div class="toy-card__title"><span class="toy-icon">${I("checkCircle")}</span><div><h3>Следующие шаги</h3><p>Ваш план по организации праздника</p></div></div><div class="toy-tasks__list">${tasks.map((task, i) => `<label><input type="checkbox" ${checked.includes(i) ? "checked" : ""} onchange="togglePlannerTask(${i}, this.checked)"><span>${task}</span></label>`).join("")}</div>${waiting.length || !chosen.length ? `<button class="btn toy-full" onclick="${waiting.length ? `startLead([${waiting.map((v) => v.id).join(",")}])` : "toast('Сначала выберите услуги','error')"}">${I("mail")} Отправить заявки (${waiting.length})</button>` : `<button class="btn sec toy-full" onclick="go('leads')">${I("mail")} Мои заявки</button>`}<button class="btn sec toy-full" onclick="save();toast('План сохранён','success')">${I("check")} Сохранить план</button><p class="toy-hint">${waiting.length ? "Заявки получат партнёры из основных вариантов. Остальным отправьте заявку из карточки варианта." : chosen.length ? "Партнёрам из основных вариантов заявки больше не нужны. Отмечайте статусы в карточках, чтобы видеть ход подготовки." : "Добавьте варианты из каталога, чтобы отправить заявки."}</p></section><section class="toy-card"><div class="toy-card__title"><span class="toy-icon">${I("calendar")}</span><div><h3>Ближайшие дедлайны</h3><p>Ориентиры подготовки к мероприятию</p></div></div><div class="toy-deadlines">${!event.date ? `<p class="toy-hint">Укажите дату праздника, и мы рассчитаем сроки подготовки.</p><button class="toy-link" onclick="eventModal(true)">${I("calendar")} Указать дату</button>` : [
    [60, "Выбрать площадку"],
    [45, "Уточнить услуги и условия"],
    [30, "Согласовать детали"],
    [14, "Проверить готовность"],
  ]
    .map(
      ([days, label]) =>
        `<div>${I("calendar")}<strong>${dateOffset(days)}</strong><span>${label}</span></div>`,
    )
    .join(
      "",
    )}</div></section><section class="toy-card"><div class="toy-card__head"><div class="toy-card__title"><span class="toy-icon">${I("edit")}</span><h3>Мои заметки</h3></div><button class="toy-link" onclick="editPlannerNotes()">${I("edit")} Редактировать</button></div><p class="toy-notes">${notes ? esc(notes) : "Добавьте идеи и важные детали вашего праздника."}</p></section></aside></div><section class="toy-banner"><span class="toy-banner__art" aria-hidden="true"></span><div><h3>Продолжайте планировать ваш той с TOYGO!</h3><p>Собирайте идеи, сравнивайте варианты и отправляйте заявки.</p></div><span class="toy-banner__mountains" aria-hidden="true"></span><button class="btn" onclick="go('catalog')">Продолжить планирование ${I("arrow")}</button></section></div>`;
}

function askDeleteEvent(id) {
  const event = S.events.find((item) => item.id === id);
  if (!event) return;
  openModal(
    "Удалить мероприятие?",
    `<div class="stack"><h3>${esc(event.name)}</h3><p>Вместе с ним удалится его план: выбранные партнёры, статусы, цены, отметки и заметки. Отправленные заявки останутся.</p></div><div class="actions-end">${btn("Отмена", "closeModal()", "sec")}${btn("Удалить", `deleteEvent(${id})`, "danger", "trash")}</div>`,
  );
}

function deleteEvent(id) {
  const index = S.events.findIndex((item) => item.id === id);
  if (index < 0) return closeModal();
  const open = planEvent().id === id;
  S.events = S.events.filter((item) => item.id !== id);
  delete S.plannerTasks?.[id];
  delete S.plannerNotes?.[id];
  // The next event in the list becomes active, or the previous one if the last was deleted.
  if (open) loadPlan((S.events[index] || S.events[index - 1])?.id ?? null);
  else delete S.plans?.[id];
  closeModal();
  save();
  render();
  toast("Мероприятие удалено", "success");
}

function togglePlannerTask(index, checked) {
  S.plannerTasks ||= {};
  const tasks = new Set(S.plannerTasks[S.eventId] || []);
  if (checked) tasks.add(index);
  else tasks.delete(index);
  S.plannerTasks[S.eventId] = [...tasks];
  save();
}

function editPlannerNotes() {
  const note = S.plannerNotes?.[S.eventId] || "";
  openModal(
    "Мои заметки",
    `${field("Заметки", `<textarea id="planner-note" maxlength="500">${esc(note)}</textarea>`)}${btn("Сохранить", "savePlannerNotes()", "", "check")}`,
  );
}

function savePlannerNotes() {
  S.plannerNotes ||= {};
  S.plannerNotes[S.eventId] = get("planner-note").trim();
  save();
  closeModal();
  render();
  toast("Заметки сохранены", "success");
}
