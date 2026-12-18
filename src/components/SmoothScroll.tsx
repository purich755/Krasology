'use client';
import { useEffect } from 'react';
import type Lenis from 'lenis';
import { gsap, ScrollTrigger, LenisCtor, reduced, whenAnim } from '@/lib/gsap';

declare global { interface Window { __lenis?: Lenis } }

export default function SmoothScroll() {
  useEffect(() => {
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute('href')!.slice(1);
      const el = id ? document.getElementById(id) : document.body;
      if (!el) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: id ? -72 : 0, duration: 1.2 });
      else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#' + id);
    };
    document.addEventListener('click', onAnchor);
    if (reduced()) return () => document.removeEventListener('click', onAnchor);

    const stop = whenAnim(() => {
    const lenis = new LenisCtor({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener('refresh', onRefresh);
    let lastH = 0; let rt = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) > 2) { const first = !lastH; lastH = h; lenis.resize(); if (!first) { clearTimeout(rt); rt = window.setTimeout(() => ScrollTrigger.refresh(), 250); } }
    });
    ro.observe(document.body);
    return () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      gsap.ticker.remove(tick);
      ro.disconnect();
      lenis.destroy();
      delete window.__lenis;
    };
    });
    return () => { document.removeEventListener('click', onAnchor); stop(); };
  }, []);
  return null;
}
