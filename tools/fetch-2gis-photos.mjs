// Качает фото из дампа 2ГИС: node tools/fetch-2gis-photos.mjs <dump.json> <outDir>
import fs from 'node:fs';
import path from 'node:path';
const [dump, out] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(dump, 'utf8'));
fs.mkdirSync(out, { recursive: true });
const manifest = [];
let i = 0;
const q = [...d.photos];
async function worker() {
  while (q.length) {
    const p = q.shift();
    const name = `${p.albums.filter((a) => !['user', 'owner'].includes(a)).join('-') || 'misc'}_${p.date.slice(0, 10)}_${p.id}.jpg`;
    const file = path.join(out, name);
    if (!fs.existsSync(file)) {
      try {
        const r = await fetch(p.url);
        if (!r.ok) throw new Error(r.status);
        fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      } catch (e) { console.log('fail', p.url, e.message); continue; }
    }
    manifest.push({ ...p, file: name });
    if (++i % 25 === 0) console.log(i);
  }
}
await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log('done', manifest.length);
