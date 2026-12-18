'use client';
import { useRef, useState } from 'react';
import Pic from './Pic';
import { gsap, Flip, reduced, animReady } from '@/lib/gsap';
import s from './Kraso.module.css';

const ITEMS = [
  { l: 'К', k: 'acc-k', t: 'Классика и гель-лак', d: 'Маникюр с гель-лаком от 1 840 ₽', alt: 'Красный гель-лак, работа мастера' },
  { l: 'Р', k: 'acc-r', t: 'Руки и ноги сразу', d: 'В 4 руки: маникюр и педикюр одновременно, +200 ₽', alt: 'Маникюр и педикюр в одном стиле, сделанные одновременно' },
  { l: 'А', k: 'acc-a', t: 'Аппаратный и полный педикюр', d: 'Педикюр на Footlogix от 2 145 ₽', alt: 'Педикюр на косметике Footlogix' },
  { l: 'С', k: 'acc-s', t: 'Сложные ногти и наращивание', d: 'Моделирование от 3 200 ₽. Спасаем даже очень сложные', alt: 'Длинные нарощенные ногти тёмно-красного цвета' },
  { l: 'О', k: 'acc-o', t: 'Отдых для рук', d: 'SPA DETOX INKI, парафин, горячий маникюр от 500 ₽', alt: 'Масла и сыворотки для ногтей и кутикулы INKI' },
];

export default function Kraso() {
  const [act, setAct] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const go = (i: number) => {
    if (i === act) return;
    const els = list.current!.querySelectorAll(`.${s.item}`);
    if (reduced() || !animReady()) { setAct(i); return; }
    const st = Flip.getState(els);
    setAct(i);
    requestAnimationFrame(() => Flip.from(st, { duration: 0.75, ease: 'power3.inOut', nested: true }));
    gsap.fromTo(list.current!.querySelectorAll(`[data-i="${i}"] .${s.body} > *`), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.25, stagger: 0.06 });
  };
  return (
    <section className={`${s.kraso} on-light`} aria-labelledby="kraso-title">
      <div className="wrap">
        <h2 id="kraso-title" className={s.title}>Что мы делаем</h2>
        <ul className={s.list} ref={list}>
          {ITEMS.map((it, i) => (
            <li key={it.l} className={s.item} data-i={i} data-active={i === act || undefined}>
              <button
                type="button"
                className={s.hit}
                aria-expanded={i === act}
                aria-label={`${it.l}: ${it.t}`}
                onMouseEnter={() => window.matchMedia('(hover: hover)').matches && go(i)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && go(i)}
                onClick={() => go(i)}
              />
              <Pic k={it.k} alt={it.alt} sizes="(max-width: 860px) 100vw, 46vw" className={s.pic} imgClassName={s.img} />
              <span className={s.veil} aria-hidden />
              <span className={`${s.letter} serif`} aria-hidden>{it.l}</span>
              <div className={s.body}>
                <h3 className={s.h}>{it.t}</h3>
                <p className={s.d}>{it.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
