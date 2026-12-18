// Скриншоты: node tools/shot.mjs <width> <name> [url] [--full] [--at=sel|px,...] [--rm] [--click=sel]
// --at: список целей через запятую: CSS-селектор (#works), селектор+сдвиг (#layers+0.5 = доля пин-длины) или пиксели
import { launch } from './lib/browser.mjs';
import fs from 'node:fs';

const args = process.argv.slice(2);
const W = +args[0] || 1440; const name = args[1] || 'shot';
const url = args.find((a) => a.startsWith('http')) || 'http://localhost:8741/';
const full = args.includes('--full'); const rm = args.includes('--rm');
const at = (args.find((a) => a.startsWith('--at=')) || '').slice(5).split(',').filter(Boolean);
const clicks = (args.find((a) => a.startsWith('--click=')) || '').slice(8).split(',').filter(Boolean);
const H = W < 600 ? 844 : W < 1000 ? 1024 : 900;
fs.mkdirSync('.shots', { recursive: true });
const b = await launch({ args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: rm ? 'reduce' : 'no-preference', isMobile: W < 600, hasTouch: W < 600 });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
for (const c of clicks) {
  // элемент под другими (веер): обычный клик с коротким таймаутом, иначе программный
  await p.click(c, { timeout: 3000 }).catch(() => p.$eval(c, (el) => el.click()).catch((e) => errs.push('click ' + c + ' ' + e.message)));
  await p.waitForTimeout(1500);
}

async function scrollTo(y) {
  await p.evaluate((y) => { if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); }, y);
  await p.waitForTimeout(1600);
}
for (const [i, t] of (at.length ? at : ['0']).entries()) {
  let y;
  if (/^\d+$/.test(t)) y = +t;
  else {
    const [sel, frac] = t.split('+');
    y = await p.evaluate(([sel, frac]) => {
      const el = document.querySelector(sel); if (!el) return 0;
      const sp = el.closest('.pin-spacer') || el;
      const top = sp.getBoundingClientRect().top + window.scrollY;
      if (!frac) return top - 0;
      const len = sp.offsetHeight - window.innerHeight;
      return top + len * +frac;
    }, [sel, frac]);
  }
  await scrollTo(Math.round(y));
  const f = `.shots/${name}-${i}.jpg`;
  await p.screenshot({ path: f, quality: 72, type: 'jpeg' });
  console.log(f, Math.round(y));
}
if (full) {
  // прокрутка шагами, чтобы проснулись ленивые картинки и триггеры
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += Math.round(H * 0.7)) await scrollTo(y);
  await scrollTo(0);
  // пины в fullPage-снимке дают пустые блоки: снимаем их, секции встают в поток
  await p.evaluate(() => { const ST = window.__ST; if (ST) ST.getAll().forEach((t) => { if (!t.pin) return; const a = t.animation; t.kill(true, true); if (a) a.progress(0.6).pause(); }); });
  // content-visibility:auto вне экрана fullPage не рисует
  await p.evaluate(() => document.querySelectorAll('.cv').forEach((e) => { e.style.contentVisibility = 'visible'; }));
  await p.waitForTimeout(900);
  await p.screenshot({ path: `.shots/${name}-full.jpg`, fullPage: true, quality: 70, type: 'jpeg' });
  console.log(`.shots/${name}-full.jpg`);
}
const sw = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
console.log('scrollWidth', sw.sw, 'innerWidth', sw.iw, errs.length ? 'ERR:\n' + errs.join('\n') : 'no errors');
await b.close();
