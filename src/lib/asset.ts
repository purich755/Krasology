import media from '@/data/media.json';

export const BASE = process.env.NEXT_PUBLIC_BASE || '';
export const asset = (p: string) => `${BASE}${p.startsWith('/') ? p : '/' + p}`;

export type MediaKey = keyof typeof media;
export type MediaItem = { dir: string; w: number; h: number; widths: number[]; ratio: number };
export const M = media as Record<string, MediaItem>;

export function srcset(key: string, fmt: 'avif' | 'webp') {
  const m = M[key];
  if (!m) throw new Error('no media ' + key);
  return m.widths.map((w) => `${asset(`/images/${m.dir}/${key}-${w}.${fmt}`)} ${w}w`).join(', ');
}
export function fallback(key: string) {
  const m = M[key];
  const w = m.widths[Math.min(1, m.widths.length - 1)];
  return asset(`/images/${m.dir}/${key}-${w}.webp`);
}
