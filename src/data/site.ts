// Факты о студии: VK (описание, закреплённый пост 8 декабря), yclients, 2ГИС. См. README → «Источники».
import yc from './yclients-min.json';

export const PHONE = '+7 (927) 236-57-44';
export const PHONE_HREF = 'tel:+79272365744';
export const YC = 'https://n753755.yclients.com';
export const VK = 'https://vk.ru/clubkrasology';
export const VK_MSG = 'https://vk.me/nogtida_tsk';
export const TG = 'https://t.me/krasology_official';
export const WA = 'https://wa.me/79272365744';

export type BranchId = 'gagarina' | 'perovskaya';
export const BRANCHES: Record<BranchId, {
  id: BranchId; company: string; short: string; title: string; addr: string; extra?: string;
  lat: number; lon: number; twoGis: string; photo: string;
}> = {
  gagarina: {
    id: 'gagarina', company: '686701', short: 'Гагарина', title: 'Гагарина, 60', addr: 'ул. Юрия Гагарина, 60',
    lat: yc.gagarina.lat, lon: yc.gagarina.lon, twoGis: 'https://2gis.ru/ufa/firm/70000001029464548', photo: 'out-gagarina',
  },
  perovskaya: {
    id: 'perovskaya', company: '625150', short: 'Перовской', title: 'Софьи Перовской, 50', addr: 'ул. Софьи Перовской, 50, 1 этаж', extra: 'Южный, рядом с остановкой',
    lat: yc.perovskaya.lat, lon: yc.perovskaya.lon, twoGis: 'https://2gis.ru/ufa/firm/70000001025255885', photo: 'out-perovskaya',
  },
};

export const bookBranch = (b: BranchId) => `${YC}/company/${BRANCHES[b].company}/personal/select-services`;
export const bookMaster = (b: BranchId, staff: number) => `${YC}/company/${BRANCHES[b].company}/personal/menu?o=m${staff}`;
export const routeTo = (b: BranchId) => `https://yandex.ru/maps/?rtext=~${BRANCHES[b].lat},${BRANCHES[b].lon}&rtt=auto`;

export const HOURS = 'ежедневно 10:00–21:00, по записи';

// Новогодняя акция из закреплённого поста VK от 8 декабря. Срок не указан: см. вопросы владельцу.
export const PROMO = { on: true, text: '−500 ₽ на первый маникюр', note: 'новогодняя акция' };
