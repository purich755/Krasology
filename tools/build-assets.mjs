// Сборка картинок сайта: кропы → AVIF + WebP в нескольких ширинах → public/images, манифест → src/data/media.json.
// Цвет каждой типсы веера = средний цвет ногтей по фото группы (кластер Lab, ближайший к эталону группы, без кожи).
// node tools/build-assets.mjs [--only=group]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const ORDER = fs.readFileSync('.work/order.txt', 'utf8').trim().split('\n');
const SHADES = JSON.parse(fs.readFileSync('data/shades-manual.json', 'utf8'));
const OUT = 'public/images';
const manifestPath = 'src/data/media.json';
const media = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

const P = 'data/raw/hd/perovskaya/', G = 'data/raw/hd/gagarina/';

async function emit(key, src, { widths, crop, aspect, q = 62, position = 'attention', dir = 'misc' }) {
  let img = sharp(src).rotate();
  const meta = await sharp(src).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  let W = meta.width, H = meta.height;
  if (crop) { // crop в долях [x, y, w, h]
    const [x, y, w, h] = crop;
    const ext = { left: Math.round(x * W), top: Math.round(y * H), width: Math.round(w * W), height: Math.round(h * H) };
    img = sharp(await img.extract(ext).toBuffer()); W = ext.width; H = ext.height;
  } else if (aspect) { // принудительное соотношение w/h
    const cur = W / H;
    let w = W, h = H;
    if (cur > aspect) w = Math.round(H * aspect); else h = Math.round(W / aspect);
    img = sharp(await img.resize(w, h, { fit: 'cover', position }).toBuffer()); W = w; H = h;
  }
  const base = await img.toBuffer();
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  const files = [];
  for (const w of widths.filter((w, i) => w <= W || i === 0)) {
    const ww = Math.min(w, W);
    const r = sharp(base).resize(ww);
    const name = `${dir}/${key}-${ww}`;
    await r.clone().avif({ quality: q - 12, effort: 5 }).toFile(`${OUT}/${name}.avif`);
    await r.clone().webp({ quality: q, effort: 5 }).toFile(`${OUT}/${name}.webp`);
    files.push(ww);
  }
  media[key] = { dir, w: W, h: H, widths: files, ratio: +(W / H).toFixed(4) };
  return media[key];
}

// ---------- цвет типсы ----------
function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function rgb2lab(r, g, b) {
  const R = lin(r), Gg = lin(g), B = lin(b);
  let x = (R * 0.4124 + Gg * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + Gg * 0.7152 + B * 0.0722, z = (R * 0.0193 + Gg * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function lab2hex([L, a, b]) {
  let y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
  const fi = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  x = fi(x) * 0.95047; y = fi(y); z = fi(z) * 1.08883;
  const r = x * 3.2406 + y * -1.5372 + z * -0.4986, g = x * -0.9689 + y * 1.8758 + z * 0.0415, bb = x * 0.0557 + y * -0.204 + z * 1.057;
  const g8 = (c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(c * 255))); };
  return '#' + [r, g, bb].map((c) => g8(c).toString(16).padStart(2, '0')).join('');
}
const PROTO = { red: [40, 58, 38], fuchsia: [55, 62, -2], nude: [78, 11, 13], milk: [90, 0, 4], cocoa: [30, 12, 14], lavender: [66, 14, -22], lime: [86, -30, 70], green: [38, -32, 10], graphite: [24, 0, -2] };
const isSkin = ([L, a, b]) => L > 35 && L < 85 && a > 6 && a < 26 && b > 12 && b < 32 && b > a * 0.75;
async function nailLab(file, proto, skipSkin) {
  const { data, info } = await sharp(file).rotate().resize(140, 140, { fit: 'cover' }).extract({ left: 20, top: 20, width: 100, height: 100 }).raw().toBuffer({ resolveWithObject: true });
  const pts = [];
  for (let i = 0; i < data.length; i += info.channels) { const l = rgb2lab(data[i], data[i + 1], data[i + 2]); if (!(skipSkin && isSkin(l))) pts.push(l); }
  // пиксели ближе всего к эталону: берём 12% ближайших и усредняем
  const d = pts.map((p) => [(p[0] - proto[0]) ** 2 * 0.4 + (p[1] - proto[1]) ** 2 + (p[2] - proto[2]) ** 2, p]).sort((a, b) => a[0] - b[0]);
  // освещённая часть ногтя: из ближайших к эталону отбрасываем тени (нижние 40% по L) и блики (верхние 10%)
  const near = d.slice(0, Math.max(40, Math.round(d.length * 0.12))).map((x) => x[1]).sort((a, b) => a[0] - b[0]);
  const top = near.slice(Math.floor(near.length * 0.4), Math.ceil(near.length * 0.9));
  return [0, 1, 2].map((k) => top.reduce((s, p) => s + p[k], 0) / top.length);
}

const shadeMeta = {};
if (!only || only === 'works') {
  for (const [shade, idxs] of Object.entries(SHADES)) {
    if (shade.startsWith('_')) continue;
    const labs = [];
    const items = [];
    for (const [n, i] of idxs.entries()) {
      const file = ORDER[i];
      const src = fs.existsSync(file) ? file : file;
      labs.push(await nailLab(src, PROTO[shade], !['nude', 'milk'].includes(shade)));
      const m = await sharp(src).rotate().metadata();
      const r = (m.orientation >= 5 ? m.height / m.width : m.width / m.height);
      const aspect = Math.max(0.78, Math.min(1.25, r));
      const key = `${shade}-${n + 1}`;
      await emit(key, src, { widths: [420, 840], aspect, dir: 'works', q: 60 });
      items.push(key);
    }
    const avg = [0, 1, 2].map((k) => labs.reduce((s, l) => s + l[k], 0) / labs.length);
    shadeMeta[shade] = { hex: lab2hex(avg), lab: avg.map((v) => +v.toFixed(1)), items };
    console.log(shade, shadeMeta[shade].hex, items.length);
  }
  fs.writeFileSync('src/data/shades.json', JSON.stringify(shadeMeta, null, 1));
}

const JOBS = {
  hero: async () => {
    await emit('hero-wall', P + 'interior_2025-10-30_30258560269852364.jpg', { widths: [640, 1080, 1600, 2200], crop: [0.05, 0.06, 0.8, 0.84], dir: 'hero', q: 64 });
  },
  places: async () => {
    await emit('hall', P + 'interior_2025-10-30_30258560269852367.jpg', { widths: [560, 1000, 1400], crop: [0, 0, 1, 1], dir: 'place' });
    await emit('kids', P + 'kidszone_2026-10-31_30258560347448756.jpg', { widths: [480, 900], aspect: 1, dir: 'place' });
    await emit('gagarina-wall', G + 'interior_2026-01-25_30258560286318908.jpg', { widths: [480, 900], aspect: 0.8, dir: 'place' });
    await emit('out-gagarina', G + 'outside_2026-08-24_30258560333857974.jpg', { widths: [480, 900], aspect: 1.25, position: 'centre', dir: 'place' });
    await emit('out-perovskaya', P + 'outside_2026-07-28_30258560328206701.jpg', { widths: [480, 900], aspect: 1.25, position: 'centre', dir: 'place' });
    await emit('four', ORDER[99], { widths: [480, 900], aspect: 1, dir: 'place' });
    await emit('stop', P + 'outside_2026-06-16_30258560319887252.jpg', { widths: [480, 900], aspect: 1, position: 'centre', dir: 'place' });
    await emit('neon-wide', P + 'interior_2025-10-30_30258560269852364.jpg', { widths: [800, 1400, 2000], crop: [0, 0.3, 1, 0.5], dir: 'place' });
    await emit('palette', G + 'inventory_2018-10-10_2392537336877860.jpg', { widths: [480, 900], aspect: 1, dir: 'place' });
  },
  accordion: async () => {
    const acc = { k: ORDER[14], r: ORDER[126], a: G + 'inventory_2026-11-12_30258560349797281.jpg', s: ORDER[8], o: G + 'inventory_2022-03-24_30258560084748351.jpg' };
    for (const [k, f] of Object.entries(acc)) await emit(`acc-${k}`, f, { widths: [560, 1000], aspect: 0.8, dir: 'acc' });
  },
  masters: async () => {
    for (const f of fs.readdirSync('data/raw/masters')) await emit(`m-${f.replace('.jpg', '').split('_')[1]}`, 'data/raw/masters/' + f, { widths: [320, 600], aspect: 0.75, position: 'north', dir: 'masters' });
  },
};
for (const [k, fn] of Object.entries(JOBS)) if (!only || only === k) { await fn(); console.log('ok', k); }
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync(manifestPath, JSON.stringify(media, null, 1));
