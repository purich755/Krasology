// OG 1200×630: неоновая стена + подпись. node tools/build-og.mjs
import { launch } from './lib/browser.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const img = pathToFileURL(path.resolve('public/images/hero/hero-wall-1600.webp')).href;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Prata&family=Geologica:wght@500&display=block&subset=cyrillic" rel="stylesheet">
<style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#6E0B30}
.bg{position:absolute;left:0;top:0;bottom:0;width:640px;background:url(${img}) 50% 66%/cover}) 30% 50%/cover}
.sh{position:absolute;left:0;top:0;bottom:0;width:640px;background:linear-gradient(270deg,#6E0B30 0%,rgba(110,11,48,0) 22%)}
.t{position:absolute;left:676px;right:56px;bottom:96px;color:#F6ECE6;font-family:Prata,serif;font-size:74px;line-height:1.02;letter-spacing:-.01em}
.s{margin-top:22px;font-family:Geologica,sans-serif;font-weight:500;font-size:34px;line-height:1.2;color:#F2C9D6}
</style></head><body><div class="bg"></div><div class="sh"></div>
<div class="t">Красолоджи<div class="s">маникюр и педикюр в Уфе</div></div></body></html>`;
fs.writeFileSync('.work/og.html', html);
const b = await launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(pathToFileURL(path.resolve('.work/og.html')).href, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
await b.close();
console.log('public/og.jpg', fs.statSync('public/og.jpg').size);
