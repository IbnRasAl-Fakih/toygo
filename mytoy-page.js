function mytoy() {
  if (quiet()) return quietPlan();
  const event = S.events.find((item) => item.id === S.eventId) || S.events[0];
  if (!event)
    return `<h1>Мой той</h1>${empty("У вас пока нет мероприятий", S.selected.length ? "Создайте мероприятие, и выбранные вами предложения появятся в плане." : "Создайте мероприятие, чтобы начать планирование.", "Создать новый той", "eventModal()")}`;
  const selected = S.selected.map(V);
  const total = selected.reduce(
    (sum, item) => sum + (item.price || 0) * (item.cat === 0 ? event.guests : 1),
    0,
  );
  const completed = Math.min(selected.length, cats.length);
  const progress = Math.round((completed / cats.length) * 100);
  const tasks = [
    "Определить формат и детали мероприятия",
    "Выбрать площадку",
    "Отправить заявки выбранным подрядчикам",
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
      change: "Изменить площадку",
    },
    {
      cat: 2,
      title: "Ведущий",
      subtitle: "Профессиональный ведущий создаст атмосферу вашего тоя",
      change: "Изменить ведущего",
    },
    {
      cat: 3,
      title: "Фото",
      subtitle: "Сохраните самые важные моменты",
      change: "Изменить команду",
    },
    {cat: 1, title: "Агентство", subtitle: "Организация и координация", change: "Сменить агентство"},
    {cat: 4, title: "Декор", subtitle: "Оформление праздника", change: "Сменить декоратора"},
    {cat: 5, title: "Видео", subtitle: "Видеосъёмка и монтаж", change: "Сменить видеографа"},
  ];
  const serviceCard = ({ cat, title, subtitle, change }) => {
    const item = selected.find((v) => v.cat === cat), lead = item && offerLead(item.id);
    return `<section class="toy-card toy-service"><div class="toy-card__head"><div class="toy-card__title"><span class="toy-icon">${I(cats[cat][1])}</span><div><h3>${title} ${item ? '<span class="toy-chosen">✓ Выбрано</span>' : ""}</h3><p>${subtitle}</p></div></div><button class="toy-link" onclick="category(${cat})">${I("edit")} ${item ? change : "Подобрать"}</button></div>${item ? `<div class="toy-service__body">${photo(item)}<div class="toy-service__info"><div class="row between"><h3>${esc(item.name)}</h3><strong class="toy-rating">${offerRating(item)}</strong></div><small>${I("pin")} ${offerLocation(item)}</small><div class="row"><span class="tag gray">${esc(item.resource)}</span>${cat === 0 ? `<span class="tag gray">${offerCapacity(item)}</span>` : ""}</div>${lead ? `<div class="toy-lead"><small>Заявка</small> ${tag(lead.status)}</div>` : ""}<strong class="toy-service__price">${offerPrice(item)}</strong><div class="toy-service__actions">${btn("Подробнее", `go('detail',${item.id})`, "sec")}${lead ? btn("Открыть заявку", `clientLead('${lead.id}')`, "", "mail") : btn("Оставить заявку", `startLead([${item.id}])`, "", "mail")}${icon("x", `removeSelected(${item.id})`, false, "Убрать из плана")}</div></div></div>` : `<div class="toy-service__empty"><div class="toy-empty-art toy-empty-art--${cat}" aria-hidden="true"><span>${I(cats[cat][1])}</span><i>${I("spark")}</i></div><span>Пока не выбрано</span></div>`}</section>`;
  };
  const dateOffset = (days) => {
    if (!event.date) return "Дата не указана";
    const date = new Date(`${event.date}T12:00:00`);
    date.setDate(date.getDate() - days);
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };
  return `<div class="toy-page"><section class="toy-hero"><div><h1>Мой той <span>♡</span></h1><p>Ваш личный планировщик праздника — здесь вы собираете площадку, услуги и идеи, управляете задачами, бюджетом и сроками подготовки.</p></div><img src="mytoy-hero.png" alt=""></section><section class="toy-event-picker toy-card"><div class="toy-picker-label"><span class="toy-icon">${I("calendar")}</span><div><h3>Выберите ваш той</h3><p>Переключайтесь между запланированными мероприятиями</p></div></div><div class="toy-events">${S.events.map((item) => `<button class="toy-event ${item.id === event.id ? "active" : ""}" onclick="set('eventId',${item.id})"><span class="toy-icon">${I("spark")}</span><span><strong>${esc(item.name)}</strong><small>${item.id === event.id ? "Активное мероприятие" : dateFmt(item.date)}</small></span><span class="toy-event__check">${item.id === event.id ? I("check") : ""}</span></button>`).join("")}</div><button class="btn sec toy-new" onclick="eventModal()">${I("plus")} Создать новый той</button></section><section class="toy-summary toy-card"><div class="toy-summary__main"><div class="toy-card__title"><span class="toy-icon">${I("calendar")}</span><div><h3>Мой праздник</h3><p>${esc(event.name)}</p></div></div><div class="toy-summary__fields"><div>${I("spark")} <span><small>Тип мероприятия</small><strong>${esc(event.type || S.event)}</strong></span></div><div>${I("pin")} <span><small>Город</small><strong>${esc(S.city || "Алматы")}</strong></span></div><div>${I("calendar")} <span><small>Дата</small><strong>${dateFmt(event.date)}</strong></span></div><div>${I("users")} <span><small>Гостей</small><strong>${event.guests ? groupDigits(event.guests) : "Не указано"}</strong></span></div><div>${I("wallet")} <span><small>Бюджет</small><strong>${event.budget ? fmt(event.budget) : "Не указан"}</strong></span></div></div></div><div class="toy-progress"><strong>Планирование: ${progress}%</strong><div class="bar"><span style="width:${progress}%"></span></div><small>${completed} из ${cats.length} категорий выбрано</small><button class="btn sec" onclick="eventModal(true)">${I("edit")} Редактировать мероприятие</button><button class="toy-link toy-delete" onclick="askDeleteEvent(${event.id})">${I("trash")} Удалить мероприятие</button></div></section><div class="toy-layout"><div class="toy-main">${sections.map(serviceCard).join("")}<section class="toy-card"><div class="toy-card__head"><div class="toy-card__title"><span class="toy-icon">${I("layers")}</span><div><h3>Другие услуги моего тоя</h3><p>Дополнительные услуги и подрядчики для вашего праздника</p></div></div></div><div class="toy-extra-list">${[
    1, 4, 5,
  ]
    .map((cat) => {
      const item = selected.find((v) => v.cat === cat);
      return `<div class="toy-extra"><span class="toy-icon">${I(cats[cat][1])}</span><div><strong>${cats[cat][0]}</strong><small>${item ? esc(item.name) : "Пока не выбрано"}</small></div>${item ? `<strong>${offerPrice(item)}</strong>` : ""}<button class="btn sec" onclick="${item ? `go('detail',${item.id})` : `category(${cat})`}">${item ? "Подробнее" : "Подобрать"}</button></div>`;
    })
    .join(
      "",
    )}</div></section><section class="toy-suggestions"><h3>${I("spark")} Что ещё добавить?</h3><p>Дополните ваш план и сделайте той ещё более особенным</p><div>${[1, 3, 4, 5].map((cat) => `<button onclick="category(${cat})"><span class="toy-icon">${I(cats[cat][1])}</span><strong>${cats[cat][0]}</strong><span>→</span></button>`).join("")}</div></section></div><aside class="toy-aside"><section class="toy-card toy-budget"><div class="toy-card__title"><span class="toy-icon">${I("wallet")}</span><div><h3>Бюджет</h3><p>Ориентировочная стоимость по выбранным позициям</p></div></div><div class="toy-budget__total"><strong>≈ ${fmt(total)}${""}</strong><small>${event.budget ? `из ${fmt(event.budget)}` : "Бюджет не указан"}</small></div><div class="bar"><span style="width:${Math.min(100, event.budget ? (total / event.budget) * 100 : 0)}%"></span></div><div class="toy-budget__list">${cats
    .map((c, i) => {
      const v = selected.find((item) => item.cat === i);
      return `<div><span>${I(c[1])} ${c[0]} (${v ? 1 : 0})</span><strong>${!v ? "—" : i === 0 && !event.guests ? offerPrice(v) : `≈ ${fmt(v.price * (i === 0 ? event.guests : 1))}`}</strong></div>`;
    })
    .join(
      "",
    )}</div>${!event.guests && selected.some((v) => v.cat === 0) ? `<button class="toy-link" onclick="eventModal(true)">${I("users")} Укажите количество гостей</button>` : ""}</section><section class="toy-card toy-tasks"><div class="toy-card__title"><span class="toy-icon">${I("checkCircle")}</span><div><h3>Следующие шаги</h3><p>Ваш план по организации праздника</p></div></div><div class="toy-tasks__list">${tasks.map((task, i) => `<label><input type="checkbox" ${checked.includes(i) ? "checked" : ""} onchange="togglePlannerTask(${i}, this.checked)"><span>${task}</span></label>`).join("")}</div><button class="btn toy-full" onclick="${selected.length ? `startLead([${S.selected.join(",")}])` : "toast('Сначала выберите услуги','error')"}">${I("mail")} Отправить заявки (${selected.length})</button><button class="btn sec toy-full" onclick="save();toast('План сохранён','success')">${I("check")} Сохранить план</button><p class="toy-hint">Вы можете отправить заявки нескольким подрядчикам и получить предложения в одном месте.</p></section><section class="toy-card"><div class="toy-card__title"><span class="toy-icon">${I("calendar")}</span><div><h3>Ближайшие дедлайны</h3><p>Ориентиры подготовки к мероприятию</p></div></div><div class="toy-deadlines">${!event.date ? `<p class="toy-hint">Укажите дату праздника, и мы рассчитаем сроки подготовки.</p><button class="toy-link" onclick="eventModal(true)">${I("calendar")} Указать дату</button>` : [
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
    `<div class="stack"><h3>${esc(event.name)}</h3><p>Вместе с ним удалятся отметки о выполненных шагах и заметки. Выбранные услуги и отправленные заявки останутся.</p></div><div class="actions-end">${btn("Отмена", "closeModal()", "sec")}${btn("Удалить", `deleteEvent(${id})`, "danger", "trash")}</div>`,
  );
}

function deleteEvent(id) {
  const index = S.events.findIndex((item) => item.id === id);
  if (index < 0) return closeModal();
  S.events = S.events.filter((item) => item.id !== id);
  delete S.plannerTasks?.[id];
  delete S.plannerNotes?.[id];
  // The next event in the list becomes active, or the previous one if the last was deleted.
  S.eventId = (S.events[index] || S.events[index - 1])?.id ?? null;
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
