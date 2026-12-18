'use client';
import { useEffect, useState, type ComponentType } from 'react';

// WebGL-параллакс подключается по первому движению или через 2.5 с после load.
// Создание WebGL-контекста блокирует поток на сотни мс на слабом GPU, поэтому даже проба
// не делается при гидратации: статичное фото остаётся основой.
export default function HeroDepthLoader() {
  const [C, setC] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false; let started = false; let timer = 0;
    const evs = ['pointermove', 'touchstart', 'wheel', 'keydown'] as const;
    const off = () => { evs.forEach((e) => window.removeEventListener(e, run)); clearTimeout(timer); };
    function run() {
      if (started || cancelled) return;
      started = true; off();
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return;
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      import('./HeroDepth').then((m) => { if (!cancelled) setC(() => m.default); });
    }
    evs.forEach((e) => window.addEventListener(e, run, { once: true, passive: true }));
    const arm = () => { timer = window.setTimeout(run, 2500); };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
    return () => { cancelled = true; off(); window.removeEventListener('load', arm); };
  }, []);
  return C ? <C /> : null;
}
