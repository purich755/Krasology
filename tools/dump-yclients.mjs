// Открывает страницы онлайн-записи yclients и сохраняет все JSON-ответы API.
// node tools/dump-yclients.mjs <companyId> <outDir>
import { launch } from './lib/browser.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [company = '686701', out = 'data/raw/yc'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ locale: 'ru-RU', viewport: { width: 1280, height: 900 } });
let n = 0;
page.on('response', async (r) => {
  const ct = r.headers()['content-type'] || '';
  if (!ct.includes('json')) return;
  try {
    const body = await r.text();
    const name = `${company}-${String(n++).padStart(3, '0')}-${r.url().replace(/^https?:\/\//, '').replace(/[^\w.-]+/g, '_').slice(0, 120)}.json`;
    fs.writeFileSync(path.join(out, name), JSON.stringify({ url: r.url(), method: r.request().method(), post: r.request().postData(), body: JSON.parse(body) }, null, 1));
  } catch {}
});
for (const p of ['select-services', 'select-master']) {
  await page.goto(`https://n753755.yclients.com/company/${company}/personal/${p}?o=`, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => console.log('goto', e.message));
  await page.waitForTimeout(4000);
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 1500); await page.waitForTimeout(400); }
  fs.writeFileSync(path.join(out, `${company}-${p}.txt`), await page.evaluate(() => document.body.innerText));
  await page.screenshot({ path: path.join(out, `${company}-${p}.png`), fullPage: true });
}
console.log('responses', n);
await browser.close();
