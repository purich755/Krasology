// Перекачивает фото 2ГИС в большем размере (суффикс _WxH к URL). node tools/fetch-hd.mjs <branch>
import fs from 'node:fs';
const b = process.argv[2];
const man = JSON.parse(fs.readFileSync(`data/raw/photos/${b}/manifest.json`, 'utf8'));
const out = `data/raw/hd/${b}`; fs.mkdirSync(out, { recursive: true });
const q = [...man]; let n = 0;
async function w() { while (q.length) { const p = q.shift();
  const cap = /^(interior|outside|kidszone)/.test(p.file) ? 3000 : 1800;
  const k = Math.min(1, cap / Math.max(p.w, p.h)); const W = Math.round(p.w * k), H = Math.round(p.h * k);
  const url = p.url.replace(/\.jpg$/, `_${W}x${H}.jpg`); const f = `${out}/${p.file}`;
  if (fs.existsSync(f)) continue;
  try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); n++; } catch (e) { console.log('fail', p.file, e.message); }
} }
await Promise.all(Array.from({ length: 8 }, w)); console.log(b, 'hd', n);
