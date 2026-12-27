function helpPage() {
  if (quiet()) return quietHelp();
  const clients = [
    ["search", "Найдите", "Выберите категорию, город и параметры мероприятия."],
    ["compare", "Сравните", "Изучите предложения, фото, условия и отзывы."],
    [
      "mail",
      "Отправьте заявку",
      "Укажите детали мероприятия и отправьте партнёру.",
    ],
    [
      "checkCircle",
      "Обсудите и договоритесь",
      "Получите контакт и согласуйте детали напрямую.",
    ],
  ];
  const partners = [
    [
      "file",
      "Создайте профиль",
      "Добавьте информацию, фото и условия сотрудничества.",
    ],
    [
      "calendar",
      "Управляйте доступностью",
      "Укажите свободные даты, залы или ресурсы.",
    ],
    [
      "mail",
      "Получайте заявки",
      "Принимайте и обсуждайте запросы от заинтересованных клиентов.",
    ],
    [
      "chart",
      "Отмечайте результат",
      "Фиксируйте итог сделки и отслеживайте эффективность.",
    ],
  ];
  const steps = (items, variant) =>
    items
      .map(
        ([iconName, title, description], i) =>
          `<article class="help-step help-step--${variant}-${i + 1}"><span class="help-step__icon">${I(iconName)}</span><h3>${i + 1}. ${title}</h3><p>${description}</p></article>`,
      )
      .join("");
  const faqs = [
    [
      "Нужно ли регистрироваться, чтобы искать партнёров?",
      "Нет. Каталог, поиск и просмотр карточек доступны без регистрации. Аккаунт нужен только для отправки заявки и сохранения избранного.",
    ],
    [
      "TOYGO бронирует зал или услугу за меня?",
      "Нет. После отправки заявки вы согласовываете дату и условия напрямую с партнёром.",
    ],
    [
      "Сколько стоит размещение для партнёров?",
      "Условия размещения и доступные возможности зависят от выбранного тарифа.",
    ],
    [
      "Как подтверждается доступность даты?",
      "Партнёр подтверждает доступность и условия напрямую после получения заявки.",
    ],
  ];
  return `<div class="help-page"><div class="help-breadcrumb"><button onclick="go('home')" aria-label="Главная">${I("home")}</button><button onclick="go('home')">Главная</button><span>›</span><span>Как это работает</span></div><section class="help-hero"><div class="help-hero__text"><h1>Как работает TOYGO</h1><p>Простой и удобный сервис, который объединяет клиентов и проверенных партнёров для организации вашего мероприятия.</p></div><img src="help-hero.png" alt="" class="help-hero__image"></section><section class="help-section"><h2>Для клиентов</h2><p class="help-section__lead">Найдите подходящих партнёров и отправьте им заявку за несколько минут.</p><div class="help-steps">${steps(clients, "client")}</div></section><section class="help-section"><h2>Для партнёров</h2><p class="help-section__lead">Получайте больше целевых заявок и управляйте своим ресурсом удобно.</p><div class="help-steps">${steps(partners, "partner")}</div></section><section class="help-benefits"><div class="help-benefits__title"><h2>Почему это удобно<br>с TOYGO?</h2><span></span></div><article>${I("bolt")}<h3>Экономия времени</h3><p>Все варианты в одном месте</p></article><article>${I("shield")}<h3>Актуальная информация</h3><p>Доступность и условия от партнёров</p></article><article>${I("layers")}<h3>Прозрачный процесс</h3><p>Понятные заявки и статусы</p></article></section><section class="help-section help-faq"><div class="help-faq__heading"><h2>Частые вопросы</h2><button class="linkbtn" onclick="document.querySelectorAll('.help-faq details').forEach(item => item.open = true)">Смотреть все вопросы →</button></div><div class="help-faq__body"><div class="help-faq__art" aria-hidden="true"><span class="help-faq__bubble">?</span><span class="help-faq__dots">•••</span><i></i></div><div class="help-faq__list">${faqs.map(([question, answer], i) => `<details ${i === 0 ? "open" : ""}><summary>${question}</summary><p>${answer}</p></details>`).join("")}</div></div></section><section class="help-cta"><div><h2>Готовы организовать<br>своё мероприятие?</h2><p>Найдите площадку, команду и услуги для вашего мероприятия.</p></div><button onclick="go('catalog')">Перейти в каталог ${I("arrow")}</button></section></div>`;
}
