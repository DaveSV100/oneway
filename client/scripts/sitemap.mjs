// Writes public/sitemap.xml: this site's pages plus the InfiniStart app pages it serves
// (/marketing-con-ia, /para/<giro>, /empresa…). Run after adding pages:
//   node scripts/sitemap.mjs [path/to/infinistart-business/contracts/business-types.json]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"

const SITE = "https://www.infinistart.com"
const today = new Date().toISOString().slice(0, 10)
const urls = [
  ["/", "1.0", "weekly"],
  ["/marketing-con-ia", "1.0", "weekly"],
  ["/prompts", "0.7", "weekly"],
  ["/empresa", "0.6", "monthly"],
  ["/descargar", "0.6", "monthly"],
  ["/soporte", "0.4", "monthly"],
  ["/privacidad", "0.2", "yearly"],
  ["/terminos", "0.2", "yearly"],
]
for (const m of readFileSync("src/data/industries.js", "utf8").matchAll(/slug: '([^']+)'/g)) urls.push([`/industrias/${m[1]}`, "0.7", "monthly"])
for (const f of readdirSync("src/data/prompts")) if (f.endsWith(".json")) urls.push([`/prompts/${f.replace(/\.json$/, "")}`, "0.6", "monthly"])
const contract = process.argv[2] ?? "../../infinistart-business/contracts/business-types.json"
if (existsSync(contract)) for (const t of JSON.parse(readFileSync(contract, "utf8")).types) urls.push([`/para/${t.id}`, "0.6", "monthly"])
else console.warn(`(no ${contract}: /para pages left out)`)

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, priority, freq]) => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${priority}</priority></url>`).join("\n")}
</urlset>
`
writeFileSync("public/sitemap.xml", xml)
console.log(`public/sitemap.xml: ${urls.length} URLs`)
