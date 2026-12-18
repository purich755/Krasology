// Прайс из онлайн-записи yclients, филиал Гагарина 60 (снят 18.12.2026).
// Вилка min–max = разница между уровнями мастеров (юниор / топ / VIP).
// Брови — из записи филиала Перовской 50 (на Гагарина этих услуг в записи нет).

export type Price = { min: number; max: number; mins: number };
export type Row = { name: string; note?: string; mins: number; min: number; max: number; per?: string };

const p = (min: number, max: number, mins: number): Price => ({ min, max, mins });

// ---------- комплексы для калькулятора ----------
export const HANDS = {
  none: { plain: p(895, 995, 60), removal: p(1340, 1540, 60) },
  baseTop: { plain: p(1360, 1460, 90), removal: p(1510, 1610, 90) },
  gel: { plain: p(1840, 2090, 90), removal: p(1990, 2240, 120) },
  // моделирование: цена фиксированная, снятие старых нарощенных — отдельной строкой
  ext: { short: p(3200, 3200, 210), mid: p(3400, 3400, 240), long: p(3600, 3600, 240) },
  correction: p(2550, 2550, 180),
  extRemoval: p(495, 595, 30),
};

export const FEET = {
  full: { none: { plain: p(1695, 1895, 60), removal: p(1845, 2045, 60) }, gel: { plain: p(2640, 2890, 90), removal: p(2790, 3140, 90) } },
  express: { none: { plain: p(1195, 1295, 30), removal: p(1345, 1445, 30) }, gel: { plain: p(2140, 2390, 60), removal: p(2290, 2540, 60) } },
  footlogix: { none: { plain: p(2145, 2245, 90), removal: null }, gel: { plain: null, removal: null } },
};

export const FOUR_HANDS = p(200, 200, 0);

export const DESIGNS: { id: string; name: string; price: Price }[] = [
  { id: 'french', name: 'Френч', price: p(350, 450, 30) },
  { id: 'glitter', name: 'Растяжка блёстками', price: p(450, 550, 30) },
  { id: 'sliders', name: 'Слайдеры', price: p(500, 600, 30) },
  { id: 'stamping', name: 'Стемпинг', price: p(500, 600, 30) },
  { id: 'web', name: 'Паутинка', price: p(500, 600, 30) },
  { id: 'cateye', name: 'Втирка', price: p(600, 700, 30) },
  { id: 'marble', name: 'Мрамор, геометрия', price: p(600, 700, 30) },
  { id: 'drops', name: 'Акварельные капли', price: p(600, 700, 60) },
  { id: 'brush', name: 'Сложный дизайн кистью', price: p(105, 205, 30) },
  { id: 'stones', name: 'Стразы до 25 шт.', price: p(200, 200, 30) },
];

export const CARE: { id: string; name: string; price: Price }[] = [
  { id: 'spa', name: 'SPA на DETOX INKI', price: p(500, 600, 30) },
  { id: 'paraffin', name: 'Парафин', price: p(500, 600, 30) },
  { id: 'gloss', name: 'Экоглянцевание', price: p(550, 650, 30) },
];

// ---------- полный прайс во вкладках ----------
export const TABS: { id: string; title: string; note?: string; rows: Row[] }[] = [
  {
    id: 'mani',
    title: 'Маникюр',
    rows: [
      { name: 'Маникюр', note: 'форма, кутикула, прозрачный лак, масло', mins: 60, min: 895, max: 995 },
      { name: 'Горячий маникюр', note: 'без аппарата, массаж рук горячим лосьоном', mins: 60, min: 995, max: 1095 },
      { name: 'Маникюр + база и топ', mins: 90, min: 1360, max: 1460 },
      { name: 'Маникюр + гель-лак в один тон', mins: 90, min: 1840, max: 2090 },
      { name: 'Снятие + маникюр + база и топ', mins: 90, min: 1510, max: 1610 },
      { name: 'Снятие + маникюр + гель-лак', mins: 120, min: 1990, max: 2240 },
      { name: 'Бережное снятие + маникюр без покрытия', mins: 60, min: 1340, max: 1540 },
      { name: 'Снятие + гель-лак без маникюра', mins: 60, min: 1095, max: 1245 },
      { name: 'Мужской маникюр', mins: 60, min: 1095, max: 1195 },
      { name: 'Детский маникюр', mins: 30, min: 600, max: 700 },
      { name: 'Придание формы без маникюра', mins: 20, min: 250, max: 300 },
    ],
  },
  {
    id: 'pedi',
    title: 'Педикюр',
    rows: [
      { name: 'Педикюр экспресс', mins: 30, min: 1195, max: 1295 },
      { name: 'Полный педикюр', mins: 60, min: 1695, max: 1895 },
      { name: 'Полный педикюр на Footlogix', mins: 90, min: 2145, max: 2245 },
      { name: 'Полный педикюр + гель-лак', mins: 90, min: 2640, max: 2890 },
      { name: 'Снятие + полный педикюр + гель-лак', mins: 90, min: 2790, max: 3140 },
      { name: 'Экспресс-педикюр + гель-лак', mins: 60, min: 2140, max: 2390 },
      { name: 'Обработка пяток', mins: 30, min: 945, max: 1045 },
      { name: 'Обработка пяток на Footlogix', mins: 40, min: 1150, max: 1350 },
      { name: 'Полный педикюр мужской', mins: 90, min: 1795, max: 2095 },
      { name: 'Мужской педикюр на Footlogix', mins: 90, min: 2195, max: 2395 },
      { name: 'Педикюр пальчики мужской', mins: 60, min: 1195, max: 1245 },
    ],
  },
  {
    id: 'model',
    title: 'Моделирование',
    rows: [
      { name: 'Моделирование в один тон, длина до 5', mins: 210, min: 3200, max: 3200 },
      { name: 'Моделирование, длина 5–7', mins: 240, min: 3400, max: 3400 },
      { name: 'Моделирование, длина 7–10', mins: 240, min: 3600, max: 3600 },
      { name: 'Моделирование + выкладной френч', mins: 210, min: 3700, max: 3700 },
      { name: 'Моделирование + аквариумный дизайн', mins: 210, min: 3900, max: 3900 },
      { name: 'Коррекция', note: 'снятие, маникюр, коррекция, покрытие в один тон', mins: 180, min: 2550, max: 2550 },
      { name: 'Ремонт ногтя в ходе услуги', mins: 15, min: 200, max: 200 },
      { name: 'Ремонт ногтя вне услуги', mins: 15, min: 300, max: 300 },
      { name: 'Донаращивание ногтя в ходе услуги', mins: 30, min: 200, max: 250 },
      { name: 'Донаращивание ногтя вне услуги', mins: 30, min: 350, max: 400 },
    ],
  },
  {
    id: 'design',
    title: 'Дизайн',
    note: 'Цена на десять ногтей, если не сказано иное',
    rows: [
      ...DESIGNS.filter((d) => d.id !== 'brush' && d.id !== 'stones').map((d) => ({ name: d.name, mins: d.price.mins, min: d.price.min, max: d.price.max })),
      { name: 'Сложный дизайн кистью', mins: 30, min: 105, max: 205, per: 'за ноготь' },
      { name: 'Стразы до 25 шт.', mins: 30, min: 200, max: 200 },
    ],
  },
  {
    id: 'care',
    title: 'Уход',
    rows: [
      { name: 'SPA на косметике DETOX INKI', mins: 30, min: 500, max: 600 },
      { name: 'Горячий парафин', mins: 30, min: 500, max: 600 },
      { name: 'Холодный парафин', mins: 30, min: 500, max: 600 },
      { name: 'Экоглянцевание', mins: 30, min: 550, max: 650 },
      { name: 'Услуга в 4 руки', note: 'маникюр и педикюр одновременно', mins: 0, min: 200, max: 200 },
    ],
  },
  {
    id: 'brows',
    title: 'Брови',
    note: 'Только на Софьи Перовской',
    rows: [
      { name: 'Оформление бровей', note: 'пинцетом или воском', mins: 60, min: 350, max: 795 },
      { name: 'Окрашивание бровей краской', mins: 60, min: 350, max: 795 },
      { name: 'Оформление + окрашивание', mins: 40, min: 600, max: 1090 },
      { name: 'Долговременная укладка, биоламинирование', mins: 45, min: 900, max: 1500 },
      { name: 'Укладка + окрашивание', mins: 50, min: 1200, max: 1950 },
      { name: 'Укладка + оформление + окрашивание', mins: 55, min: 1400, max: 2200 },
    ],
  },
];

export const rub = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
export const range = (min: number, max: number) => (min === max ? `${rub(min)} ₽` : `${rub(min)}–${rub(max)} ₽`);
export const dur = (m: number) => {
  if (!m) return '';
  const h = Math.floor(m / 60), r = m % 60;
  return [h ? `${h} ч` : '', r ? `${r} мин` : ''].filter(Boolean).join(' ');
};
