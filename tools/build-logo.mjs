// Логотип из настоящей неоновой надписи на стене (Перовской, фото 2ГИС 30.10.2025): маска → potrace → SVG.
import sharp from 'sharp';
import fs from 'node:fs';
import potrace from 'potrace';
const src = 'data/raw/hd/perovskaya/interior_2025-10-30_30258560269852364.jpg';
const { data, info } = await sharp(src).extract({ left: 760, top: 1020, width: 1000, height: 740 }).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, m = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); m[i] = mx > 205 && mx - mn < 70 ? 0 : 255; }
// убираем низ подвесов над буквами
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if ((y < 64 && x < 270) || (y < 80 && x > 690)) m[y * W + x] = 255; }
const clean = await sharp(m, { raw: { width: W, height: H, channels: 1 } }).median(5).blur(1.2).threshold(128).png().toBuffer();
potrace.trace(clean, { turdSize: 60, optTolerance: 0.4, threshold: 128 }, (err, svg) => {
  if (err) throw err;
  const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((x) => x[1]).join(' ');
  fs.writeFileSync('src/data/logo-path.json', JSON.stringify({ w: W, h: H, d }));
  fs.writeFileSync('.work/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#B3134F"/><path fill="#F6ECE6" fill-rule="evenodd" d="${d}"/></svg>`);
  console.log('logo path', d.length);
});
