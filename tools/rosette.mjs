// Лепная потолочная розетка (как на стене фотозоны): контур для тиснения, бейджей и маски hero.
// node tools/rosette.mjs → public/rosette-tile.svg, src/data/rosette.json
import fs from 'node:fs';

const f = (n) => +n.toFixed(2);
function rosette(cx, cy, R, lobes = 16, petals = 12) {
  const parts = [];
  // фестончатый край
  let d = '';
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2, a1 = ((i + 1) / lobes) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * R * 0.92, y0 = cy + Math.sin(a0) * R * 0.92;
    const x1 = cx + Math.cos(a1) * R * 0.92, y1 = cy + Math.sin(a1) * R * 0.92;
    const am = (a0 + a1) / 2, xm = cx + Math.cos(am) * R * 1.06, ym = cy + Math.sin(am) * R * 1.06;
    d += (i === 0 ? `M${f(x0)} ${f(y0)}` : '') + `Q${f(xm)} ${f(ym)} ${f(x1)} ${f(y1)}`;
  }
  parts.push({ d: d + 'Z', kind: 'edge' });
  // лепестки
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2, w = (Math.PI / petals) * 0.78;
    const p = (r, ang) => `${f(cx + Math.cos(ang) * r * R)} ${f(cy + Math.sin(ang) * r * R)}`;
    parts.push({ d: `M${p(0.36, a)}Q${p(0.6, a - w)} ${p(0.8, a)}Q${p(0.6, a + w)} ${p(0.36, a)}Z`, kind: 'petal' });
  }
  return parts;
}
const ring = (cx, cy, r) => `M${f(cx - r)} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

function rosetteSvg(cx, cy, R, ops = { edge: 0.55, petal: 1 }) {
  const ps = rosette(cx, cy, R);
  let s = ps.map((p) => `<path d="${p.d}" fill="#000" fill-opacity="${ops[p.kind]}"/>`).join('');
  s += `<path d="${ring(cx, cy, R * 0.86)}" fill="none" stroke="#000" stroke-width="${f(R * 0.035)}"/>`;
  s += `<path d="${ring(cx, cy, R * 0.3)}" fill="#000" fill-opacity=".8"/>`;
  s += `<path d="${ring(cx, cy, R * 0.16)}" fill="none" stroke="#000" stroke-opacity=".9" stroke-width="${f(R * 0.04)}"/>`;
  return s;
}

const T = 420;
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${T} ${T}" width="${T}" height="${T}">` +
  rosetteSvg(110, 120, 86) + rosetteSvg(320, 300, 104) + rosetteSvg(330, 70, 46) + rosetteSvg(90, 360, 54) +
  // продолжение по краям, чтобы плитка не резала розетки
  rosetteSvg(320 - T, 300, 104) + rosetteSvg(330, 70 + T, 46) + rosetteSvg(90 + T, 360, 54) + rosetteSvg(90, 360 - T, 54) + rosetteSvg(320, 300 - T, 104) +
  `</svg>`;
fs.writeFileSync('public/rosette-tile.svg', tile);
const one = rosette(100, 100, 92);
fs.writeFileSync('src/data/rosette.json', JSON.stringify({ edge: one[0].d, petals: one.slice(1).map((p) => p.d).join(''), ring: ring(100, 100, 92 * 0.86), boss: ring(100, 100, 92 * 0.3), core: ring(100, 100, 92 * 0.16) }));
console.log('rosette ok', tile.length);
