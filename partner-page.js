const partnerIcons = {
  venue:
    '<path d="M4 21h16M6 21V9l6-4 6 4v12M9 21v-6h6v6M9 11h.01M15 11h.01M12 3v2M4 9l8-6 8 6"/>',
  host: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M6.5 10v1a5.5 5.5 0 0 0 11 0v-1M12 16.5V21m-4 0h8"/>',
  media:
    '<path d="M3 7h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3"/><path d="M17.5 9h.01"/>',
  decor:
    '<path d="M12 12C5 12 4 7 6 5s6-1 6 7Zm0 0c0-7 5-8 7-6s1 6-7 6Zm0 0c7 0 8 5 6 7s-6 1-6-7Zm0 0c0 7-5 8-7 6s-1-6 7-6Z"/><circle cx="12" cy="12" r="1"/>',
  catering: '<path d="M3 16h18M5 14a7 7 0 0 1 14 0M12 5V3M3 19h18"/>',
  music:
    '<path d="M10 17V5l9-2v12M10 8l9-2"/><ellipse cx="7" cy="17" rx="3" ry="2"/><ellipse cx="16" cy="15" rx="3" ry="2"/>',
  clients:
    '<circle cx="7.3" cy="7.5" r="3.5"/><circle cx="16.9" cy="8" r="3"/><path d="M1.3 20.2a6 6 0 0 1 12 0M16 14.1h1.4a5 5 0 0 1 5 5"/>',
  aim: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  schedule:
    '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4m8-4v4M3 10h18M9 16l2 2 4-4"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l-2.7 2.8"/>',
  reputation:
    '<path d="m8.6 8.1 2.6-5.2a.9.9 0 0 1 1.6 0l2.6 5.2 5.8.9a.9.9 0 0 1 .5 1.5l-4.2 4.1 1 5.7a.9.9 0 0 1-1.3 1L12 18.6l-5.2 2.7a.9.9 0 0 1-1.3-1l1-5.7-4.2-4.1A.9.9 0 0 1 2.8 9Z"/>',
  trend: '<path d="m3 17 5.6-5.6 4 4L21 7m-6 0h6v6"/>',
};
function partnerIcon(name) {
  return partnerIcons[name]
    ? `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${partnerIcons[name]}</svg>`
    : I(name);
}

function partnerPage() {
  const audience = [
    [
      "venue",
      "Площадки",
      "Банкетные залы, рестораны, кафе, загородные локации",
    ],
    ["host", "Ведущие", "Ведущие мероприятий, профессиональные организаторы"],
    ["media", "Фото и видео", "Фотографы, видеографы, продакшн-команды"],
    ["decor", "Декор", "Оформление, флористика, фотозоны, аренда декора"],
    ["catering", "Кейтеринг", "Выездное питание, банкеты, фуршеты"],
    ["music", "Музыка и шоу", "DJ, кавер-группы, артисты, шоу-программы"],
  ];
  const benefits = [
    [
      "clients",
      "Новые клиенты",
      "Дополнительный канал привлечения клиентов, которые активно ищут площадки и услуги для своих мероприятий.",
    ],
    [
      "aim",
      "Качественные заявки",
      "Получайте обращения с подтверждённым номером телефона и параметрами мероприятия, чтобы быстрее оценивать потребности клиента.",
    ],
    [
      "schedule",
      "Эффективное управление загрузкой",
      "Управляйте доступностью, находите возможности для заполнения свободных дат и планируйте работу бизнеса.",
    ],
    [
      "time",
      "Экономия времени",
      "Сокращайте рутинную работу, упрощайте обработку заявок и взаимодействие с клиентами.",
    ],
    [
      "reputation",
      "Узнаваемость и репутация",
      "Презентуйте свои услуги, развивайте присутствие в интернете и укрепляйте доверие клиентов.",
    ],
    [
      "trend",
      "Развитие бизнеса на основе данных",
      "Изучайте спрос, оценивайте эффективность продаж и находите новые возможности для роста.",
    ],
  ];
  const steps = [
    [
      "calendar",
      "Создайте профиль",
      "Зарегистрируйтесь, расскажите о компании и подтвердите контакты.",
    ],
    [
      "edit",
      "Заполните услуги и цены",
      "Добавьте описание, фото, пакеты и условия работы.",
    ],
    [
      "mail",
      "Получайте заявки",
      "Клиенты отправляют запросы прямо через платформу.",
    ],
    [
      "calendar",
      "Ведите календарь и отмечайте результат",
      "Контролируйте доступность, управляйте заявками и следите за результатами.",
    ],
  ];
  const features = [
    [
      "user",
      "Управление профилем",
      "Добавляйте и обновляйте информацию о вашей площадке или услугах: описание, фото, видео, контакты и цены.",
    ],
    [
      "mail",
      "Входящие заявки",
      "Все обращения от клиентов и детали мероприятия в одном месте: обсуждайте запросы и фиксируйте статусы.",
    ],
    [
      "calendar",
      "Календарь доступности",
      "Отмечайте свободные и занятые даты. Контролируйте загрузку и избегайте пересечений.",
    ],
    [
      "wallet",
      "Тарифы и квоты",
      "Выбирайте подходящий тариф и следите за доступными возможностями и лимитами.",
    ],
    [
      "users",
      "Доступ для команды",
      "Добавляйте сотрудников и распределяйте роли, чтобы работать вместе над заявками.",
    ],
    [
      "star",
      "Отзывы и репутация",
      "Получайте отзывы от клиентов, формируйте доверие и повышайте рейтинг.",
    ],
    [
      "chart",
      "Больше статистики",
      "Заявки, просмотры карточки, конверсия и динамика на понятных графиках.",
    ],
  ];
  const plans = [
    {
      name: "Start",
      icon: "spark",
      price: "0 ₸",
      desc: "Базовые возможности платформы",
      items: [
        "Карточка услуг в каталоге",
        "Входящие заявки",
        "Базовый календарь доступности",
      ],
      action: "Начать бесплатно",
    },
    {
      name: "Basic",
      icon: "bolt",
      price: "9 990 ₸",
      desc: "Для активного развития бизнеса",
      items: [
        "Расширенная карточка услуг",
        "Дополнительные возможности заявки",
        "Календарь и управление доступностью",
        "Базовая статистика",
      ],
      action: "Выбрать Basic",
      featured: true,
    },
    {
      name: "Pro",
      icon: "star",
      price: "19 990 ₸",
      desc: "Максимум возможностей для роста",
      items: [
        "Всё из тарифа Basic",
        "Приоритетное размещение в каталоге",
        "Расширенная аналитика",
        "Инструменты для команды и поддержка",
      ],
      action: "Выбрать Pro",
    },
  ];
  const questions = [
    [
      "Как стать партнёром TOYGO?",
      "Нажмите «Стать партнёром» на этой странице и заполните короткую заявку: название организации, контактное лицо, телефон, электронная почта, город и направление. Администратор TOYGO рассмотрит её и свяжется с вами по указанным контактам. После одобрения вы сможете заполнить профиль и отправить первую карточку на проверку.",
    ],
    [
      "Какие данные необходимы для размещения?",
      "Для карточки понадобятся название, категория, описание, город и хотя бы одна фотография. Рекомендуем также указать район и адрес, цены и пакеты, вместимость, условия бронирования и ссылку на 2GIS: по этим данным клиенты сравнивают предложения. Подойдут фотографии в формате JPG, PNG или WebP размером до 10 МБ.",
    ],
    [
      "Как проходит проверка и публикация карточки?",
      "Вы заполняете карточку, смотрите, как её увидит клиент, и отправляете на проверку. Администратор проверяет данные об организации, описание и фотографии. Если всё в порядке, карточка появляется в каталоге. Если нужны правки, она вернётся к вам с комментарием, и после исправления её можно отправить снова. Чем полнее заполнена карточка, тем быстрее проходит проверка.",
    ],
    [
      "Сколько стоит размещение на платформе?",
      `Начать можно бесплатно: тариф ${plans[0].name} включает карточку в каталоге, входящие заявки и базовый календарь. ${plans[1].name} стоит ${plans[1].price} в месяц и добавляет расширенную карточку и статистику. ${plans[2].name} стоит ${plans[2].price} в месяц и даёт приоритетное размещение, расширенную аналитику и инструменты для команды. Подробное сравнение приведено выше, в разделе с тарифами.`,
    ],
    [
      "Взимает ли TOYGO комиссию со сделок?",
      "Нет. TOYGO не берёт процент с ваших сделок и не принимает оплату от клиентов. О стоимости, предоплате и договоре вы договариваетесь с клиентом напрямую, а платформе оплачиваете только выбранный тариф.",
    ],
    [
      "Как я буду получать заявки от клиентов?",
      "Заявки поступают в личный кабинет, в раздел «Лиды». В каждой указаны имя и телефон клиента, тип мероприятия и число гостей, а также дата, бюджет и комментарий, если клиент их заполнил. Свяжитесь с клиентом, обсудите детали и отмечайте статус заявки, чтобы не потерять ни одного обращения.",
    ],
    [
      "Подтверждаются ли номера телефонов клиентов?",
      "Да. Перед отправкой заявки клиент входит по номеру телефона и подтверждает его кодом из SMS. Так вы получаете реальный контакт и меньше случайных обращений.",
    ],
    [
      "Означает ли получение заявки бронирование?",
      "Нет. Заявка показывает интерес клиента к вашему предложению, но не бронирует дату. Бронирование вступает в силу, когда вы согласуете с клиентом дату, стоимость и условия. После этого отметьте заявку как подтверждённую и закройте дату в календаре.",
    ],
    [
      "Можно ли разместить несколько залов или услуг?",
      "Да. В одном кабинете можно вести несколько карточек: например, отдельно для каждого зала или вида услуг. У каждой будут свои фотографии, описание, цены и условия, а все заявки собираются в одном разделе.",
    ],
    [
      "Можно ли самостоятельно обновлять информацию и доступность?",
      "Да. В личном кабинете вы в любое время можете изменить описание, фотографии, цены и пакеты, а также отметить в календаре свободные и занятые даты. Изменения в карточке проходят проверку перед публикацией, а календарь обновляется сразу.",
    ],
  ];
  return `<div class="partner-landing"><section class="partner-hero"><div class="partner-hero__copy"><h1>Помогаем клиентам<br>найти именно вас <span class="partner-accent">✦</span></h1><p>TOYGO помогает площадкам и профессионалам event-индустрии получать целевые заявки, управлять доступностью и увеличивать доход от мероприятий.</p><div class="partner-hero__buttons"><button class="btn" onclick="openPartnerApplication()">Стать партнёром ${I("arrow")}</button><button class="btn sec" onclick="document.getElementById('partner-features').scrollIntoView({behavior:'smooth'})">Посмотреть возможности</button></div><div class="partner-hero__checks"><span>${I("shield")} Проверка карточки</span><span>${I("wallet")} Без посредников</span><span>${I("checkCircle")} Прозрачные статусы</span></div></div><div class="partner-hero__visual"><img src="partner-hero.png" alt=""><div class="partner-float partner-float--leads"><span class="partner-float__icon">${I("users")}</span><strong>Заявки</strong><b>+12</b></div><div class="partner-float partner-float--calendar"><strong>Доступность</strong><div class="partner-mini-calendar"><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="active"></i><i></i><i></i></div></div><div class="partner-float partner-float--growth"><strong>Доход</strong><b>+35%</b><span class="partner-mini-bars"><i></i><i></i><i></i><i></i></span></div></div></section><section class="partner-section"><h2>Кто может стать партнёром TOYGO?</h2><p class="partner-section__intro">Если ваш бизнес связан с организацией и проведением мероприятий в Алматы, присоединяйтесь к TOYGO.</p><div class="partner-audience">${audience.map(([iconName, title, desc]) => `<article><span class="partner-icon">${partnerIcon(iconName)}</span><h3>${title}</h3><p>${desc}</p></article>`).join("")}</div></section><section class="partner-benefits"><h2>Что TOYGO даёт вашему бизнесу</h2><div class="partner-benefits__grid">${benefits.map(([iconName, title, desc]) => `<article><span class="partner-feature-icon">${partnerIcon(iconName)}</span><h3>${title}</h3><p>${desc}</p></article>`).join("")}</div></section><section class="partner-section"><h2>Как это работает для партнёров</h2><div class="partner-steps">${steps.map(([iconName, title, desc], i) => `<article><div class="partner-step__heading"><span class="partner-step__number">${i + 1}</span><span class="partner-feature-icon">${partnerIcon(iconName)}</span><h3>${title}</h3></div><p>${desc}</p></article>`).join("")}</div></section><section class="partner-section" id="partner-features"><h2>Возможности платформы</h2><p class="partner-section__intro">Всё необходимое, чтобы удобно управлять услугами, заявками и загрузкой в одном месте.</p><div class="partner-features">${features.map(([iconName, title, desc], i) => `<article class="partner-features__item partner-features__item--${i + 1}"><div class="partner-features__content"><h3><span class="partner-feature-icon">${partnerIcon(iconName)}</span> ${title}</h3><p>${desc}</p></div><div class="partner-feature-art partner-feature-art--${i + 1}" aria-hidden="true">${i >= 3 && i < 6 ? `<span>${partnerIcon(iconName)}</span>` : ""}</div></article>`).join("")}</div></section><section class="partner-dashboard"><div class="partner-dashboard__copy"><h2>Личный кабинет партнёра</h2><p>Удобный рабочий инструмент для вашего бизнеса в единой системе.</p><ul><li>Все заявки и статусы</li><li>Контакты и история общения</li><li>Календарь доступности</li><li>Управление услугами и ценами</li><li>Отзывы и рейтинг</li></ul><button class="linkbtn" onclick="switchRole('partner')">Открыть демо кабинета ${I("arrow")}</button></div><div class="partner-dashboard__image"><img class="partner-dashboard__illustration" src="partner-dashboard-white-pro.png" alt="Иллюстрация личного кабинета партнёра"><span class="partner-dashboard__brand" aria-hidden="true"><img src="toygo-logo.svg" alt=""></span></div></section><section class="partner-section partner-pricing"><h2>Тарифы для партнёров</h2><p class="partner-section__intro">Выберите подходящий тариф и развивайтесь вместе с TOYGO.</p><div class="partner-plans">${plans.map((plan) => `<article class="partner-plan ${plan.featured ? "partner-plan--featured" : ""}">${plan.featured ? '<span class="partner-plan__badge">Популярный</span>' : ""}<h3><span class="partner-feature-icon">${I(plan.icon)}</span> ${plan.name}</h3><p>${plan.desc}</p><div class="partner-plan__price">${plan.price} <small>/ мес</small></div><ul>${plan.items.map((item) => `<li>${I("check")} ${item}</li>`).join("")}</ul><button class="btn ${plan.featured ? "" : "sec"}" onclick="switchRole('partner');go('plan')">${plan.action} ${plan.featured ? I("arrow") : ""}</button></article>`).join("")}</div><small class="partner-pricing__note">Тарифы и цены показаны для демонстрации.</small></section><section class="partner-section partner-faq"><h2>Частые вопросы</h2><div>${questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section><section class="partner-cta"><div class="partner-cta__icon"><img src="partner-cta-calendar.png" alt=""></div><div><h2>Готовы получать больше целевых заявок?</h2><p>Присоединяйтесь к TOYGO и развивайте ваш event-бизнес в Алматы.</p></div><button onclick="openPartnerApplication()">Присоединиться к TOYGO ${I("arrow")}</button></section></div>`;
}
