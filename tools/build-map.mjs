// Статичная карта двух студий из тайлов OpenStreetMap, перекрашенная в палитру сайта
// (тёмное → --rosette-deep, светлое → --base). Виджет Яндекса не используем: рейтинг и реклама.
//   node tools/build-map.mjs  → public/images/map/*.webp + src/data/map.json (позиции меток в %)
import sharp from 'sharp';
import fs from 'node:fs';

const PTS = { gagarina: [54.774383, 56.078904], perovskaya: [54.697429, 55.989766] };
const Z = 13, W = 1000, H = 1200;
const n = 2 ** Z;
const proj = ([lat, lon]) => [((lon + 180) / 360) * n * 256, ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * n * 256];
const pg = proj(PTS.gagarina), pp = proj(PTS.perovskaya);
const cx = (pg[0] + pp[0]) / 2, cy = (pg[1] + pp[1]) / 2;
const x0 = Math.floor((cx - W / 2) / 256), y0 = Math.floor((cy - H / 2) / 256);
const x1 = Math.floor((cx + W / 2) / 256), y1 = Math.floor((cy + H / 2) / 256);
fs.mkdirSync('data/raw/osm', { recursive: true });
const comps = [];
for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
  const f = `data/raw/osm/${Z}-${x}-${y}.png`;
  if (!fs.existsSync(f)) {
    const r = await fetch(`https://tile.openstreetmap.org/${Z}/${x}/${y}.png`, { headers: { 'User-Agent': 'demo-site static map (one-off build)' } });
    if (!r.ok) throw new Error(`tile ${x},${y}: ${r.status}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    await new Promise((r) => setTimeout(r, 200));
  }
  comps.push({ input: f, left: (x - x0) * 256, top: (y - y0) * 256 });
}
const big = await sharp({ create: { width: (x1 - x0 + 1) * 256, height: (y1 - y0 + 1) * 256, channels: 3, background: '#fff' } }).composite(comps).png().toBuffer();
const left = Math.round(cx - W / 2 - x0 * 256), top = Math.round(cy - H / 2 - y0 * 256);
const { data, info } = await sharp(big).extract({ left, top, width: W, height: H }).removeAlpha().greyscale().linear(1.25, -40).raw().toBuffer({ resolveWithObject: true });
const dark = [0x6e, 0x0b, 0x30], light = [0xf6, 0xec, 0xe6];
const rgb = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const g = Math.max(0, Math.min(1, data[i] / 255)) ** 1.4; // плавная кривая: больше светлого
  for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(dark[c] + (light[c] - dark[c]) * g);
}
const base = sharp(rgb, { raw: { width: W, height: H, channels: 3 } });
fs.mkdirSync('public/images/map', { recursive: true });
await base.clone().resize(600).webp({ quality: 74 }).toFile('public/images/map/map-600.webp');
await base.clone().webp({ quality: 72 }).toFile('public/images/map/map-1000.webp');
const pos = (p) => ({ x: +(((p[0] - (cx - W / 2)) / W) * 100).toFixed(2), y: +(((p[1] - (cy - H / 2)) / H) * 100).toFixed(2) });
fs.writeFileSync('src/data/map.json', JSON.stringify({ w: W, h: H, gagarina: pos(pg), perovskaya: pos(pp) }, null, 1));
console.log('map', W, H, pos(pg), pos(pp));
