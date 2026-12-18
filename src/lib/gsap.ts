'use client';
// GSAP и Lenis грузятся после load + idle: так их ~60 КБ gzip не стоят в очереди до LCP.
// Экспорты — живые привязки ES-модуля: после ready() в них лежат настоящие объекты.
import type { gsap as G } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import type { Flip as FL } from 'gsap/Flip';
import type { Draggable as DR } from 'gsap/Draggable';
import type Lenis from 'lenis';

export let gsap = null as unknown as typeof G;
export let ScrollTrigger = null as unknown as typeof ST;
export let Flip = null as unknown as typeof FL;
export let Draggable = null as unknown as typeof DR;
export let LenisCtor = null as unknown as typeof Lenis;
export type FlipState = ReturnType<typeof FL.getState>;
export type GsapContext = ReturnType<typeof G.context>;

export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const animReady = () => gsap !== null;

let promise: Promise<void> | null = null;
export function ready(): Promise<void> {
  if (typeof window === 'undefined') return new Promise(() => {});
  if (promise) return promise;
  promise = new Promise<void>((resolve) => {
    let started = false;
    const load = () => {
      if (started) return; started = true;
      Promise.all([import('./gsap-core'), import('lenis')]).then(([m, l]) => {
        gsap = m.gsap; ScrollTrigger = m.ScrollTrigger; Flip = m.Flip; Draggable = m.Draggable; LenisCtor = l.default;
        (window as unknown as { __ST: typeof ST }).__ST = m.ScrollTrigger;
        resolve();
      });
    };
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => load(), { timeout: 600 }) : setTimeout(load, 120));
    // первое действие пользователя не ждёт idle
    const early = () => { off(); load(); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, early));
    evs.forEach((e) => window.addEventListener(e, early, { once: true, passive: true }));
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', () => idle(), { once: true });
  });
  return promise;
}

/** useEffect(() => whenAnim(() => { ...; return cleanup }), deps) */
export function whenAnim(fn: () => void | (() => void)): () => void {
  let dead = false;
  let clean: void | (() => void);
  ready().then(() => { if (!dead) clean = fn(); });
  return () => { dead = true; if (clean) clean(); };
}
