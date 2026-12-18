'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

// Ленивая гидратация: до подхода к экрану секция живёт серверным HTML (React его не трогает),
// потом рендерится по-настоящему. Так гидратация не встаёт одной длинной задачей при загрузке.
export default function Later({ children, cv }: { children: ReactNode; cv?: boolean }) {
  const isServer = typeof window === 'undefined';
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (on) return;
    const el = ref.current!;
    const go = () => setOn(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && go(), { rootMargin: '700px 0px' });
    io.observe(el);
    el.addEventListener('focusin', go);
    el.addEventListener('pointerover', go);
    return () => { io.disconnect(); el.removeEventListener('focusin', go); el.removeEventListener('pointerover', go); };
  }, [on]);
  if (isServer || on) return <div ref={ref} data-later className={cv ? 'cv' : undefined}>{children}</div>;
  return <div ref={ref} data-later className={cv ? 'cv' : undefined} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}
