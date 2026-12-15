// Static site generator: node build.mjs  -> dist/
import fs from "node:fs"; import path from "node:path";
const cfg = JSON.parse(fs.readFileSync("site.config.json","utf8"));
const pages = (await import("./site/pages.mjs")).default;
const out = "dist"; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out+"/assets",{recursive:true});
for (const f of fs.readdirSync("site/assets")) fs.copyFileSync(`site/assets/${f}`, `${out}/assets/${f}`);
const nav = pages.filter(p=>p.nav).map(p=>({slug:p.slug,label:p.nav}));
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
for (const p of pages) {
  const url = cfg.baseUrl + (p.slug ? p.slug + "/" : "");
  const rel = p.slug ? "../" : "./";
  const faq = p.faq?.length ? `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:p.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))})}</script>` : "";
  const app = p.tool ? `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:p.h1,url,applicationCategory:"EducationalApplication",operatingSystem:"Any",inLanguage:"tr",offers:{"@type":"Offer",price:"0",priceCurrency:"TRY"}})}</script>` : "";
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:locale" content="tr_TR">
<link rel="stylesheet" href="${rel}assets/style.css"><link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📐</text></svg>">${faq}${app}${cfg.analyticsSnippet||""}</head>
<body><header><a class="brand" href="${rel}">${cfg.name}</a><nav>${nav.map(n=>`<a href="${rel}${n.slug?n.slug+"/":""}"${n.slug===p.slug?' aria-current="page"':""}>${n.label}</a>`).join("")}</nav></header>
<main><h1>${p.h1}</h1><p class="lead">${p.lead}</p>${p.body}
${p.faq?.length?`<section><h2>Sık sorulan sorular</h2>${p.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`:""}</main>
<footer><p>${cfg.name}: Notların tarayıcında hesaplanır, hiçbir sunucuya gönderilmez. Sonuçlar bilgilendirme amaçlıdır; kesin kurallar için üniversitenin yönetmeliğine bak. · <a href="${rel}gizlilik/">Gizlilik</a> · <a href="${rel}hakkinda/">Hakkında</a></p></footer>
${p.script?`<script type="module">${p.script}</script>`:""}</body></html>`;
  const dir = path.join(out, p.slug); fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(path.join(dir,"index.html"), html);
}
fs.writeFileSync(out+"/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p=>`<url><loc>${cfg.baseUrl}${p.slug?p.slug+"/":""}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod></url>`).join("")}</urlset>`);
fs.writeFileSync(out+"/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${cfg.baseUrl}sitemap.xml\n`);
fs.writeFileSync(out+"/.nojekyll", "");
const ink = fs.readFileSync("site/assets/indexnow.txt","utf8").trim(); fs.writeFileSync(`${out}/${ink}.txt`, ink);
console.log(`built ${pages.length} pages -> ${out}/`);
