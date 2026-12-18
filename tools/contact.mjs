// Контактный лист с номерами: node tools/contact.mjs <outName> <cols> <cell> <file...>
// Номер в углу = индекс в списке; список печатается в консоль.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [outName, colsS, cellS, ...files] = process.argv.slice(2);
const cols = +colsS, cell = +cellS;
fs.mkdirSync('.work/sheets', { recursive: true });
const per = cols * (+process.env.ROWS || 5);
for (let p = 0; p * per < files.length; p++) {
  const chunk = files.slice(p * per, (p + 1) * per);
  const rows = Math.ceil(chunk.length / cols);
  const comps = [];
  for (let i = 0; i < chunk.length; i++) {
    const idx = p * per + i;
    const img = await sharp(chunk[i]).rotate().resize(cell, cell, { fit: 'cover' }).toBuffer().catch(() => null);
    if (!img) continue;
    const label = Buffer.from(`<svg width="${cell}" height="${cell}"><rect x="0" y="0" width="54" height="30" fill="#000" opacity=".7"/><text x="6" y="22" font-size="20" font-family="Arial" fill="#ff0">${idx}</text></svg>`);
    comps.push({ input: await sharp(img).composite([{ input: label }]).toBuffer(), left: (i % cols) * (cell + 4), top: Math.floor(i / cols) * (cell + 4) });
  }
  const out = `.work/sheets/${outName}-${p + 1}.jpg`;
  await sharp({ create: { width: cols * (cell + 4), height: rows * (cell + 4), channels: 3, background: '#222' } }).composite(comps).jpeg({ quality: 70 }).toFile(out);
  console.log(out);
}
files.forEach((f, i) => console.log(i, path.basename(f)));
