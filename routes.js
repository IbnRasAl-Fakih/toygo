// Addresses, page titles and sharing. On the published site every category and offer has its
// own readable address (built by build-seo.js); locally the same pages open via ?offer= / ?catalog=.
const catSeo = [
  { slug: "banketnye-zaly", h1: "Банкетные залы в Алматы", title: "Банкетные залы в Алматы: цены, вместимость, свободные даты",
    desc: "Банкетный зал в Алматы для свадьбы, тоя, юбилея и корпоратива. Сравните цены за гостя, вместимость и районы и отправьте заявку сразу нескольким залам.",
    heading: "Как выбрать банкетный зал в Алматы", text: ["Начните с числа гостей: возьмите зал с запасом 10–15%, чтобы хватило места для танцев и сцены. Затем сравните цену за гостя и уточните, что в неё входит: меню, аренда, обслуживание, звук и свет.", "Летом популярны террасы и шатры у предгорий, зимой удобнее залы ближе к центру с тёплым гардеробом и парковкой. На субботы в сезон свадеб дату лучше искать за несколько месяцев."] },
  { slug: "event-agentstva", h1: "Event-агентства в Алматы", title: "Организация свадеб и мероприятий в Алматы",
    desc: "Агентства в Алматы для свадьбы, тоя и корпоратива: организация под ключ, координация дня и семейные праздники. Сравните пакеты и цены.",
    heading: "Когда нужно агентство", text: ["Агентство пригодится, если гостей много или времени на подготовку мало. Команда соберёт смету, найдёт подрядчиков и проведёт праздник по плану."] },
  { slug: "vedushchie", h1: "Ведущие и тамада в Алматы", title: "Ведущие и тамада в Алматы на свадьбу и той",
    desc: "Ведущие и тамада в Алматы на казахском и русском: свадьба, қыз ұзату, юбилей, корпоратив. Сравните программы и цены.",
    heading: "Как выбрать ведущего", text: ["Обсудите язык программы, обряды и характер гостей. Попросите сценарий и видео с прошлых праздников, чтобы понять стиль ведущего."] },
  { slug: "fotografy", h1: "Фотографы в Алматы", title: "Свадебные фотографы в Алматы: цены и пакеты",
    desc: "Фотографы в Алматы для свадьбы, love story и семейного праздника. Сравните длительность съёмки, количество кадров и цены.",
    heading: "Как выбрать фотографа", text: ["Посмотрите целую серию с одного праздника, а не только лучшие кадры. Уточните часы съёмки, число обработанных фотографий и срок готовности."] },
  { slug: "dekor", h1: "Декор и оформление в Алматы", title: "Оформление свадьбы и тоя в Алматы: цветы, шары, фотозоны",
    desc: "Декораторы и флористы в Алматы: арки, фотозоны, сервировка и воздушные шары. Сравните стили и цены.",
    heading: "Как спланировать оформление", text: ["Подбирайте декор под зал: уточните высоту потолка, свет и время на монтаж. Попросите эскиз и список того, что входит в цену."] },
  { slug: "videografy", h1: "Видеографы в Алматы", title: "Видеосъёмка свадьбы и тоя в Алматы",
    desc: "Видеографы в Алматы: свадебный фильм, клип, съёмка с дрона и монтаж. Сравните пакеты и цены.",
    heading: "Как выбрать видеографа", text: ["Решите, что важнее: полный фильм или короткий клип. Уточните число операторов, запись звука и срок монтажа."] },
];
const homeSeo = { title: "TOYGO: банкетные залы, ведущие и декор для тоя в Алматы",
  desc: "Найдите банкетный зал, ведущего, фотографа и декор для свадьбы, тоя или юбилея в Алматы. Сравните цены и отправьте заявку в одном месте." };
const pageTitles = { favorites: "Избранное", compare: "Сравнение", mytoy: "Мой той", leads: "Мои заявки", legal: "Правила и данные", notifications: "Уведомления", help: "Как это работает", join: "Партнёрам" };

function prettyRoutes() { return !!document.querySelector?.('meta[name="toygo-routes"]'); }
function routeUrl(page, id, cat, calm = quiet()) {
  if (page === "as") return routeUrl("home", null, null, true);
  const pretty = prettyRoutes(), base = pretty ? "/" : location.pathname;
  if (calm) {
    if (page === "home") return pretty ? "/almaty/as/" : `${base}?section=as`;
    if (page === "catalog") return pretty ? "/almaty/as/zaly/" : `${base}?catalog=as`;
    if (page === "detail") return pretty ? `/almaty/as/${V(id).slug}/` : `${base}?offer=${V(id).slug}&section=as`;
    return `${base}?page=${page}&section=as`;
  }
  if (page === "home") return base;
  if (page === "catalog") return pretty ? `/almaty/${catSeo[cat].slug}/` : `${base}?catalog=${catSeo[cat].slug}`;
  if (page === "detail") { const v = V(id); return pretty ? `/almaty/${catSeo[v.cat].slug}/${v.slug}/` : `${base}?offer=${v.slug}`; }
  return `${base}?page=${page}`;
}
// A real link, so it can be opened in a new tab and followed by search engines.
function routeLink(page, id, cat, html, attrs = 'class="route-link"') {
  return `<a ${attrs} href="${routeUrl(page, id, cat)}" onclick="return followRoute(event,'${page}',${id},${cat})">${html}</a>`;
}
function followRoute(event, page, id, cat) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return true;
  event.preventDefault();
  if (page === "as") openSection(true);
  else if (page === "catalog") category(cat); else go(page, id);
  return false;
}
function readRoute() {
  const q = new URLSearchParams(location.search), path = location.pathname.match(/^\/almaty\/([\w-]+)(?:\/([\w-]+))?\/?$/);
  const offer = q.get("offer") || (path?.[2] === "zaly" ? "" : path?.[2]), cat = q.get("catalog") || path?.[1], page = q.get("page");
  if (q.get("section") === "as" || cat === "as") {
    const hall = venues.find((x) => x.slug === offer && quietHalls[x.id]);
    if (offer) return hall ? { page: "detail", id: hall.id, quiet: true } : { page: "catalog", cat: 0, quiet: true };
    if (q.get("catalog") || path?.[2]) return { page: "catalog", cat: 0, quiet: true };
    return { page: pageTitles[page] ? page : "home", quiet: true };
  }
  if (offer) { const v = venues.find((x) => x.slug === offer); return v ? { page: "detail", id: v.id } : { page: "home" }; }
  if (cat) { const i = catSeo.findIndex((c) => c.slug === cat); return i < 0 ? { page: "home" } : { page: "catalog", cat: i }; }
  return pageTitles[page] ? { page } : null;
}
function openRoute(route) {
  S.role = "client";
  setSection(!!route.quiet);
  S.page = route.page;
  if (route.id) { currentId = route.id; detailTab = "Обзор"; }
  if (route.cat != null && route.cat !== S.cat) {
    Object.assign(S, noFilters(), { cat: route.cat });
    if (route.cat !== 0) Object.assign(S, { view: "list", guests: 0 });
  }
  save();
}
function syncRoute() {
  const url = S.role === "client" ? routeUrl(S.page, currentId, S.cat) : routeUrl("home");
  if (url === location.pathname + location.search) return;
  try { history.pushState(null, "", url); } catch {}
}
function bootRoute() {
  const route = readRoute();
  if (route) openRoute(route);
  else if (S.role === "client" && location.protocol !== "file:") openRoute({ page: "home" });
  window.addEventListener("popstate", () => {
    closeModal();
    openRoute(readRoute() || { page: "home" });
    render();
  });
}
function pageMeta(page = S.page, id = currentId, cat = S.cat) {
  if (quiet() && page !== "detail") return quietSeo[page] || { title: { favorites: "Сохранённые", mytoy: "Мой план" }[page] || pageTitles[page] || "TOYGO", desc: quietSeo.home.desc };
  if (page === "home") return homeSeo;
  if (page === "catalog") return catSeo[cat];
  if (page === "detail") { const v = V(id); return { title: `${v.name}: ${v.resource.toLowerCase()} в Алматы`, desc: `${v.about} ${offerSummary(v)}.`, demo: true }; }
  return { title: pageTitles[page] || "TOYGO", desc: homeSeo.desc };
}
function applyMeta() {
  const meta = S.role === "client" ? pageMeta() : { title: "Кабинет", desc: homeSeo.desc };
  document.title = /TOYGO/.test(meta.title) ? meta.title : meta.title + (quiet() ? " | TOYGO · Ас" : " | TOYGO");
  document.querySelector('meta[name="description"]')?.setAttribute("content", meta.desc);
}
function catalogText() {
  const c = quiet() ? quietSeo.catalog : catSeo[S.cat];
  return `<section class="catalog-text"><h2>${c.heading}</h2>${c.text.map((t) => `<p>${t}</p>`).join("")}</section>`;
}

// ---------- Sharing
const shareIcons = {
  whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5 4.8 16A8.8 8.8 0 1 1 8 19.2Z"/><path d="M8.9 8.2c-.7.7-.5 2.3 1.3 4.3s3.7 2.7 4.7 2.2c.8-.4 1-1.3.8-1.6l-1.9-1-.9 1c-1.3-.5-2.3-1.6-2.7-2.8l.9-.8-.8-1.9c-.4-.2-1.1.1-1.4.6Z" fill="currentColor" stroke="none"/></svg>',
  telegram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M21 4 3 11.2l5.5 2.1L18 6.5l-7 8.3v4.7l2.9-3.3 3.9 2.9Z"/></svg>',
};
function offerSummary(v) {
  return `${v.cat === 0 ? `До ${v.cap} гостей, от` : "От"} ${fmt(v.price)} / ${v.unit}`;
}
function shareData(id) {
  const v = V(id), url = new URL(routeUrl("detail", id), location.href).href;
  return { title: v.name, text: `${v.name}: ${v.resource.toLowerCase()} в Алматы. ${offerSummary(v)}`, url };
}
function shareOffer(id) {
  const d = shareData(id), enc = encodeURIComponent;
  openModal("Поделиться", `<p class="share-title"><strong>${esc(d.title)}</strong></p><div class="share-list">
    <a class="share-item" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${enc(d.text + "\n" + d.url)}">${shareIcons.whatsapp}<span>WhatsApp</span></a>
    <a class="share-item" target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url=${enc(d.url)}&text=${enc(d.text)}">${shareIcons.telegram}<span>Telegram</span></a>
    ${navigator.share ? `<button type="button" class="share-item" onclick="shareNative(${id})">${I("share")}<span>Другие</span></button>` : ""}</div>
    <div class="share-copy"><input id="share-link" readonly aria-label="Ссылка на предложение" value="${esc(d.url)}" onfocus="this.select()">${btn("Скопировать", "copyShareLink()", "", "link")}</div>`, "share-modal");
}
function shareNative(id) { navigator.share(shareData(id)).catch(() => {}); }
async function copyShareLink() {
  const field = document.getElementById("share-link");
  let ok = false;
  try { await navigator.clipboard.writeText(field.value); ok = true; } catch {
    field.select();
    try { ok = document.execCommand("copy"); } catch {}
  }
  toast(ok ? "Ссылка скопирована" : "Не получилось скопировать. Выделите ссылку и скопируйте вручную", ok ? "success" : "error");
}
