// Открывает карточку 2ГИС, листает вкладки фото и отзывов, сохраняет JSON-ответы API и ссылки на картинки.
// node tools/dump-2gis.mjs <firmId> <outDir>
import { launch } from './lib/browser.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [firm = '70000001025255885', out = 'data/raw/2gis'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
const ctx = await browser.newContext({ locale: 'ru-RU', viewport: { width: 1400, height: 1000 } });
const page = await ctx.newPage();
let n = 0;
page.on('response', async (r) => {
  const u = r.url();
  const ct = r.headers()['content-type'] || '';
  if (!ct.includes('json')) return;
  if (!/reviews|photo|items|byid|branches|catalog/.test(u)) return;
  try {
    fs.writeFileSync(path.join(out, `${firm}-${String(n++).padStart(3, '0')}.json`), JSON.stringify({ url: u, body: await r.json() }, null, 1));
  } catch {}
});

async function scrollPanel(times = 30) {
  for (let i = 0; i < times; i++) {
    await page.evaluate(() => {
      const els = [...document.querySelectorAll('div')].filter((d) => d.scrollHeight > d.clientHeight + 50 && getComputedStyle(d).overflowY.match(/auto|scroll/));
      els.forEach((e) => (e.scrollTop += 1400));
    });
    await page.waitForTimeout(500);
  }
}
function imgs() {
  return page.evaluate(() => {
    const s = new Set();
    document.querySelectorAll('*').forEach((el) => {
      const bg = getComputedStyle(el).backgroundImage;
      const m = bg && bg.match(/url\("?([^")]+)"?\)/);
      if (m && /2gis|photo/.test(m[1])) s.add(m[1]);
    });
    document.querySelectorAll('img').forEach((i) => { if (/2gis|photo/.test(i.src)) s.add(i.src); });
    return [...s];
  });
}

const result = {};
for (const tab of ['', 'tab/photos', 'tab/reviews']) {
  const url = `https://2gis.ru/ufa/firm/${firm}/${tab}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => console.log('goto', e.message));
  await page.waitForTimeout(3000);
  await page.getByText('Перейти на сайт').click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(5000);
  await scrollPanel(tab ? 40 : 3);
  const key = tab || 'main';
  result[key] = { text: await page.evaluate(() => document.body.innerText), imgs: await imgs() };
  await page.screenshot({ path: path.join(out, `${firm}-${key.replace('/', '_')}.png`) });
  console.log(key, 'imgs', result[key].imgs.length, 'text', result[key].text.length);
}
fs.writeFileSync(path.join(out, `${firm}-dom.json`), JSON.stringify(result, null, 1));
console.log('json responses', n);
await browser.close();
