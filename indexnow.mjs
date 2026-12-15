// Notify IndexNow (Bing, Yandex, ...) about all sitemap URLs. Usage: node tools-indexnow.mjs
import fs from "node:fs";
const cfg = JSON.parse(fs.readFileSync("site.config.json", "utf8"));
const key = fs.readFileSync("site/assets/indexnow.txt", "utf8").trim();
const xml = fs.readFileSync("dist/sitemap.xml", "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const host = new URL(cfg.baseUrl).host;
const body = { host, key, keyLocation: `${cfg.baseUrl}${key}.txt`, urlList };
for (const ep of ["https://api.indexnow.org/indexnow", "https://yandex.com/indexnow"]) {
  const r = await fetch(ep, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
  console.log(ep, r.status, (await r.text()).slice(0, 120));
}
