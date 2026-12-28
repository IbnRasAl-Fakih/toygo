// Build step: writes ready-made HTML for the home page, each category and each offer into dist/,
// so links have a preview in messengers and search engines see the text without running scripts.
const fs = require("fs"), path = require("path"), vm = require("vm");
const dist = path.join(__dirname, "dist");
// SITE_URL is the public domain. On Cloudflare Pages without it, use <project>.pages.dev.
const pages = (process.env.CF_PAGES_URL || "").match(/^https:\/\/(?:[^.]+\.)?([^.]+\.pages\.dev)/);
const site = (process.env.SITE_URL || (pages ? "https://" + pages[1] : "")).replace(/\/+$/, "");
if (!site) console.warn("SITE_URL is not set: canonical links, link previews and sitemap.xml are skipped");

const ctx = vm.createContext({ console, structuredClone, URL, URLSearchParams, navigator: {}, history: {},
  location: { pathname: "/", search: "", protocol: "https:", href: "https://toygo.invalid/" },
  matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} },
  document: { addEventListener() {}, getElementById: () => null, querySelector: () => ({}) }, addEventListener() {} });
ctx.window = ctx;
for (const f of ["constants.js", "demo-data.js", "components.js", "help-page.js", "mytoy-page.js", "partner-page.js", "routes.js", "quiet.js", "i18n.js", "i18n-cabinet.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/^(startTranslation|bootRoute|render)\(\);\r?$/gm, ""), ctx, { filename: f });
const list = vm.runInContext(`[{page:"home"}, ...catSeo.map((c,cat)=>({page:"catalog",cat})), ...venues.map(v=>({page:"detail",id:v.id,cat:v.cat,img:v.photos[0].url})),
  {page:"home",quiet:true,img:"img/offers/ailuna-holl-2.jpg"}, {page:"catalog",cat:0,quiet:true,img:"img/offers/ailuna-holl.jpg"},
  ...venues.filter(v=>quietHalls[v.id]).map(v=>({page:"detail",id:v.id,cat:0,quiet:true,img:quietHall(v).photos[0].url}))].map(r => {
  setSection(!!r.quiet);
  Object.assign(S, {role:"client", page:r.page, cat:r.cat??0, budget:0, guests:0}); currentId = r.id||1; detailTab = "Обзор";
  const body = {home,catalog,detail}[r.page]();
  return {...r, url: routeUrl(r.page, r.id, r.cat), meta: pageMeta(), html: header()+'<main class="wrap">'+body+'</main>'+footer()};
})`, ctx);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const source = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
function html(r) {
  const title = /TOYGO/.test(r.meta.title) ? r.meta.title : r.meta.title + (r.quiet ? " | TOYGO · Ас" : " | TOYGO");
  const img = site && `${site}/${r.img || (r.page === "catalog" ? `img/offers/${list.find((x) => x.page === "detail" && x.cat === r.cat).img.split("/").pop()}` : "img/og-home.jpg")}`;
  const head = [
    '<base href="/" />', '<meta name="toygo-routes" content="pretty" />',
    // Offers are fictional for now, so they open by link but stay out of search results.
    r.meta.demo ? '<meta name="robots" content="noindex,follow" />' : "",
    site && `<link rel="canonical" href="${site}${r.url}" />`,
    '<meta property="og:type" content="website" />', '<meta property="og:site_name" content="TOYGO" />', '<meta property="og:locale" content="ru_KZ" />',
    `<meta property="og:title" content="${esc(title)}" />`, `<meta property="og:description" content="${esc(r.meta.desc)}" />`,
    site && `<meta property="og:url" content="${site}${r.url}" />`, site && `<meta property="og:image" content="${img}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    r.page === "home" && site && `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "TOYGO", url: site + "/", inLanguage: "ru" })}</script>`,
  ].filter(Boolean).join("\n    ");
  return source
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(r.meta.desc))
    .replace(/(<meta charset="UTF-8" \/>)/, (m) => `${m}\n    ${head}`)
    .replace("<body>", r.quiet ? '<body class="quiet">' : "<body>")
    .replace('<div id="app"></div>', () => `<div id="app">${r.html}</div>`);
}
for (const r of list) {
  const dir = path.join(dist, r.url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html(r));
}
fs.copyFileSync(path.join(dist, "index.html"), path.join(dist, "TOYGO_Interactive_Design_v2.0.html"));
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ""}`);
if (site) fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.filter((r) => !r.meta.demo).map((r) => `  <url><loc>${site}${r.url}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`${list.length} pages written${site ? " for " + site : ""}`);
