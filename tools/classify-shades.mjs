// Прикидка оттенка ногтей на фото работ: k-means в Lab по центральному кропу,
// отсечение кожи и фона, ближайший из 9 оттенков. Плюс dHash для дублей.
// node tools/classify-shades.mjs → data/shades-auto.json
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = [
  ...fs.readdirSync('data/raw/hd/perovskaya').filter((f) => f.startsWith('services')).map((f) => `data/raw/hd/perovskaya/${f}`),
  ...fs.readdirSync('data/raw/hd/gagarina').filter((f) => f.startsWith('services')).map((f) => `data/raw/hd/gagarina/${f}`),
  ...fs.readdirSync('data/raw/photos/vk').filter((f) => f.endsWith('.jpg')).map((f) => `data/raw/photos/vk/${f}`),
];

function srgb2lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function rgb2lab(r, g, b) {
  const R = srgb2lin(r), G = srgb2lin(g), B = srgb2lin(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const isSkin = ([L, a, b]) => L > 35 && L < 85 && a > 6 && a < 28 && b > 10 && b < 32 && b > a * 0.7;

// эталоны групп (Lab) — только как центры притяжения, итоговый цвет типсы считается по группе
const PROTO = {
  red: [42, 62, 42], fuchsia: [50, 70, -8], nude: [75, 12, 16], milk: [92, 1, 5], cocoa: [32, 14, 16],
  lavender: [68, 16, -22], lime: [88, -32, 72], green: [40, -38, 14], graphite: [22, 0, -2],
};

function kmeans(pts, k = 5, it = 12) {
  let c = pts.filter((_, i) => i % Math.floor(pts.length / k) === 0).slice(0, k).map((p) => [...p]);
  let asg = new Array(pts.length).fill(0);
  for (let t = 0; t < it; t++) {
    asg = pts.map((p) => { let bi = 0, bd = 1e9; c.forEach((q, i) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; });
    c = c.map((q, i) => { const m = pts.filter((_, j) => asg[j] === i); if (!m.length) return q; return [0, 1, 2].map((d) => m.reduce((s, p) => s + p[d], 0) / m.length); });
  }
  return c.map((q, i) => ({ lab: q, w: asg.filter((a) => a === i).length / pts.length }));
}

async function dhash(file) {
  const px = await sharp(file).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let h = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h += px[y * 9 + x] > px[y * 9 + x + 1] ? '1' : '0';
  return h;
}

const res = [];
for (const file of SRC) {
  try {
    const img = sharp(file).rotate();
    const m = await img.metadata();
    const { data, info } = await img.resize(120, 120, { fit: 'cover', position: 'centre' }).extract({ left: 18, top: 18, width: 84, height: 84 }).raw().toBuffer({ resolveWithObject: true });
    const pts = [];
    for (let i = 0; i < data.length; i += info.channels * 2) pts.push(rgb2lab(data[i], data[i + 1], data[i + 2]));
    const cl = kmeans(pts, 6).sort((a, b) => b.w - a.w);
    // кандидаты на «ноготь»: не кожа, не почти-белый фон с малым весом, с весом > 6%
    const cand = cl.filter((c) => c.w > 0.06 && !isSkin(c.lab));
    const chroma = (l) => Math.hypot(l[1], l[2]);
    // предпочитаем насыщенные кластеры; если всё ненасыщенное — самый весомый не-кожа
    const sat = cand.filter((c) => chroma(c.lab) > 18).sort((a, b) => b.w * chroma(b.lab) - a.w * chroma(a.lab));
    const pick = sat[0] || cand[0] || cl[0];
    let best = null, bd = 1e9;
    for (const [k, p] of Object.entries(PROTO)) { const d = (pick.lab[0] - p[0]) ** 2 * 0.5 + (pick.lab[1] - p[1]) ** 2 + (pick.lab[2] - p[2]) ** 2; if (d < bd) { bd = d; best = k; } }
    if (!sat.length && cand.every((c) => isSkin(c.lab) || chroma(c.lab) < 12)) best = pick.lab[0] > 80 ? 'milk' : pick.lab[0] < 35 ? 'graphite' : 'nude';
    res.push({ file, w: m.width, h: m.height, shade: best, lab: pick.lab.map((v) => +v.toFixed(1)), hash: await dhash(file) });
  } catch (e) { console.log('err', file, e.message); }
}
// дубли по dHash (Хэмминг ≤ 6): оставляем больший файл
const ham = (a, b) => [...a].reduce((s, c, i) => s + (c !== b[i]), 0);
for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) {
  if (res[i].dup || res[j].dup) continue;
  if (ham(res[i].hash, res[j].hash) <= 6) { const lose = res[i].w * res[i].h >= res[j].w * res[j].h ? res[j] : res[i]; lose.dup = (lose === res[i] ? res[j] : res[i]).file; }
}
fs.writeFileSync('data/shades-auto.json', JSON.stringify(res, null, 1));
const cnt = {}; res.filter((r) => !r.dup).forEach((r) => (cnt[r.shade] = (cnt[r.shade] || 0) + 1));
console.log('всего', res.length, 'дублей', res.filter((r) => r.dup).length, cnt);
