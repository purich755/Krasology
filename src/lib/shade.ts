'use client';
// Выбранный в «Веере» оттенок: его подхватывает «Пять слоёв». Простое внешнее хранилище без контекста.
import { useSyncExternalStore } from 'react';
import shades from '@/data/shades.json';

export type ShadeId = keyof typeof shades;
export const SHADE_ORDER: ShadeId[] = ['red', 'fuchsia', 'nude', 'milk', 'cocoa', 'lavender', 'lime', 'green', 'graphite'];
export const SHADE_NAME: Record<ShadeId, string> = {
  red: 'Красный', fuchsia: 'Фуксия', nude: 'Нюд', milk: 'Молочный', cocoa: 'Шоколад',
  lavender: 'Лаванда', lime: 'Лайм', green: 'Зелёный', graphite: 'Графит',
};
export const SHADES = shades as Record<ShadeId, { hex: string; items: string[] }>;

let current: ShadeId | null = null;
const subs = new Set<() => void>();
export function setShade(s: ShadeId) {
  if (current === s) return;
  current = s;
  subs.forEach((f) => f());
}
export function useShade() {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => current,
    () => null,
  );
}
