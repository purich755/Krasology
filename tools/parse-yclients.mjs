// Разбирает дампы yclients: прайс (из текста страницы, там вилки по уровням мастеров) и мастеров (из API).
import fs from 'node:fs';
import path from 'node:path';

const dir = 'data/raw/yc';
const out = {};
for (const id of ['686701', '625150']) {
  const lines = fs.readFileSync(path.join(dir, `${id}-select-services.txt`), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
  const services = [];
  let cat = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/₽$/.test(l) && i >= 2 && /(ч|мин)$/.test(lines[i - 1])) {
      const nums = l.replace(/\s/g, '').replace('₽', '').split(/[–-]/).map(Number);
      services.push({ cat, title: lines[i - 2], time: lines[i - 1], min: nums[0], max: nums[1] ?? nums[0] });
    } else if (!/(ч|мин)$/.test(l) && !(lines[i + 1] && /(ч|мин)$/.test(lines[i + 1]))) {
      cat = l;
    }
  }
  const sf = fs.readdirSync(dir).find((x) => x.includes(`book_staff_${id}`));
  const staff = JSON.parse(fs.readFileSync(path.join(dir, sf))).body
    .filter((s) => !s.fired && !s.hidden && s.specialization !== 'оператор')
    .map((s) => ({ id: s.id, name: s.name, spec: s.specialization, position: s.position?.title || '', bookable: s.bookable, avatar: s.avatar_big?.includes('no-master') ? null : s.image_group?.images?.origin?.path || s.avatar_big }));
  const lf = fs.readdirSync(dir).find((x) => x.includes(`widget_location_${id}`));
  const loc = JSON.parse(fs.readFileSync(path.join(dir, lf))).body;
  out[id] = { title: loc.title, address: loc.address, schedule: loc.schedule, lat: loc.coordinate_lat, lon: loc.coordinate_lon, phone: loc.phone, logo: loc.logo, photos: loc.company_photos, description: loc.description, services, staff };
}
fs.writeFileSync('data/yclients.json', JSON.stringify(out, null, 1));
for (const [id, b] of Object.entries(out)) {
  console.log(`\n== ${id} ${b.title} | ${b.schedule} | ${b.lat},${b.lon} | услуг ${b.services.length}`);
  for (const s of b.staff) console.log('  мастер:', s.name, '|', s.spec, '|', s.position, '| фото:', !!s.avatar, '| запись:', s.bookable);
}
// разница цен между филиалами
const a = Object.fromEntries(out['686701'].services.map((s) => [s.title, s]));
const b = Object.fromEntries(out['625150'].services.map((s) => [s.title, s]));
console.log('\n== различия Гагарина / Перовской');
for (const t of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const x = a[t], y = b[t];
  if (!x || !y) console.log(' только', x ? 'Гагарина' : 'Перовской', ':', t, (x || y).min, (x || y).max);
  else if (x.min !== y.min || x.max !== y.max || x.time !== y.time) console.log(' ≠', t, `${x.min}-${x.max} ${x.time}`, '/', `${y.min}-${y.max} ${y.time}`);
}
