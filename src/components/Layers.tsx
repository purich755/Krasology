'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, reduced, whenAnim } from '@/lib/gsap';
import { useShade, SHADES } from '@/lib/shade';
import rosette from '@/data/rosette.json';
import s from './Layers.module.css';

const NAIL = 'M120 8C186 8 222 70 222 150V300c0 36-26 52-62 52H80c-36 0-62-16-62-52V150C18 70 54 8 120 8Z';
const LAYERS = [
  { t: 'Подготовка', d: 'Форма, кутикула, ни одного пропила' },
  { t: 'База', d: 'Выравнивает и держит всё остальное' },
  { t: 'Цвет', d: 'Два тонких слоя вместо одного толстого' },
  { t: 'Дизайн', d: 'Френч, втирка, стемпинг, роспись кистью' },
  { t: 'Топ', d: 'Защищает и даёт глянец' },
];

function Art({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 240 360" className={s.svg} aria-hidden>
      <defs>
        <clipPath id={`nc${i}`}><path d={NAIL} /></clipPath>
        {i === 0 && (
          <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f1d3c8" /><stop offset="1" stopColor="#dcaa9b" />
          </linearGradient>
        )}
        {i === 2 && (
          <linearGradient id="shade" x1="0" x2="1">
            <stop offset="0" stopColor="#2b1419" stopOpacity="0" /><stop offset=".6" stopColor="#2b1419" stopOpacity=".05" /><stop offset="1" stopColor="#2b1419" stopOpacity=".32" />
          </linearGradient>
        )}
        {i === 3 && (
          <radialGradient id="stone" cx=".35" cy=".35" r=".7">
            <stop offset="0" stopColor="#fff8f2" /><stop offset=".5" stopColor="#f2c9d6" /><stop offset="1" stopColor="#b9a6d3" />
          </radialGradient>
        )}
        {i === 4 && (
          <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6ece6" stopOpacity=".85" /><stop offset="1" stopColor="#f6ece6" stopOpacity="0" />
          </linearGradient>
        )}
      </defs>
      {i === 0 && (
        <g clipPath={`url(#nc${i})`}>
          <path d={NAIL} fill="url(#plate)" />
          <path d="M0 0H240V62C190 76 50 76 0 62Z" fill="#f8e8de" />
          <ellipse cx="120" cy="352" rx="78" ry="46" fill="#f7e2d9" opacity=".85" />
          {[60, 92, 124, 156, 188].map((x) => <path key={x} d={`M${x} 80V330`} stroke="#c98f80" strokeOpacity=".18" strokeWidth="2" />)}
        </g>
      )}
      {i === 1 && <path d={NAIL} fill="#f6ece6" fillOpacity=".55" stroke="#f6ece6" strokeOpacity=".9" strokeWidth="3" />}
      {i === 2 && (
        <g>
          <path d={NAIL} style={{ fill: 'var(--tip)', transition: 'fill .6s' }} />
          <path d={NAIL} fill="url(#shade)" />
        </g>
      )}
      {i === 3 && (
        <g clipPath={`url(#nc${i})`}>
          <path d="M18 150C18 70 54 8 120 8s102 62 102 142c-26-30-60-44-102-44S44 120 18 150Z" fill="none" stroke="#f6ece6" strokeWidth="7" opacity=".95" />
          <g transform="translate(62 196) scale(.58)" fill="#f6ece6" opacity=".9">
            <path d={rosette.edge} fillOpacity=".35" />
            <path d={rosette.petals} />
            <path d={rosette.boss} fillOpacity=".7" />
          </g>
          {[[86, 310], [120, 318], [154, 310]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" fill="url(#stone)" />)}
        </g>
      )}
      {i === 4 && (
        <g>
          <path d={NAIL} fill="#f6ece6" fillOpacity=".06" stroke="#f6ece6" strokeOpacity=".45" strokeWidth="3" />
          <path d="M52 92C60 54 84 30 108 24c-22 22-30 60-30 104v150c0 10-26 10-26 0Z" fill="url(#gloss)" />
          <ellipse cx="170" cy="70" rx="9" ry="16" fill="#f6ece6" opacity=".6" transform="rotate(28 170 70)" />
        </g>
      )}
    </svg>
  );
}

export default function Layers() {
  const root = useRef<HTMLElement>(null);
  const chosen = useShade();
  const chosenRef = useRef<string | null>(null);
  chosenRef.current = chosen ? SHADES[chosen].hex : null;

  // если в веере выбрали оттенок и типса уже собрана — перекрашиваем сразу
  useEffect(() => {
    const el = root.current;
    if (!el || !chosen) return;
    if (el.dataset.done === '1' || reduced()) el.style.setProperty('--tip', SHADES[chosen].hex);
  }, [chosen]);

  useEffect(() => {
    const el = root.current!;
    if (reduced()) { el.dataset.static = '1'; return; }
    return whenAnim(() => {
    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, (c) => {
      const desk = !!c.conditions?.desk;
      const layers = gsap.utils.toArray<HTMLElement>(`.${s.layer}`, el);
      const labels = gsap.utils.toArray<HTMLElement>(`.${s.label}`, el);
      const lines = gsap.utils.toArray<SVGPathElement>(`.${s.lead}`, el);
      const nail = el.querySelector(`.${s.nail}`) as HTMLElement;
      const gap = desk ? 74 : 46;
      const rz = [-5, 4, -3, 5, -2];

      gsap.set(nail, { rotationX: 46, rotationZ: -22, scale: 1 });
      gsap.set(layers, { z: (i) => i * 2 });
      gsap.set(labels, { autoAlpha: 0, y: 14 });
      const tl = gsap.timeline({ defaults: { ease: 'none' } });
      // 0 → 0.5: слои расходятся, подписи рисуются по очереди
      tl.to(layers, { z: (i) => (i - 2) * gap + 60, rotationZ: (i) => rz[i], duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(nail, { rotationX: 58, rotationZ: -32, duration: 0.5, ease: 'power2.inOut' }, 0);
      labels.forEach((lb, i) => {
        const at = 0.12 + i * 0.07;
        tl.to(lb, { autoAlpha: 1, y: 0, duration: 0.08 }, at);
        if (lines[i]) tl.fromTo(lines[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.09 }, at);
      });
      // 0.5 → 1: собираются в одну глянцевую типсу, подписи уходят, типса поворачивается к нам
      tl.to(labels, { autoAlpha: desk ? 0 : 1, duration: 0.1 }, 0.62)
        .to(lines, { strokeDashoffset: -1, duration: 0.1 }, 0.62)
        .to(layers, { z: (i) => i * 2, rotationZ: 0, duration: 0.34, ease: 'power2.inOut' }, 0.64)
        .to(nail, { rotationX: 24, rotationZ: -12, scale: desk ? 1.08 : 1, duration: 0.34, ease: 'power2.inOut' }, 0.64)
        .to(el.querySelector(`.${s.end}`), { autoAlpha: 1, y: 0, duration: 0.08 }, 0.9);

      const st = ScrollTrigger.create({
        trigger: el, start: 'top top', end: desk ? '+=150%' : '+=80%', pin: true, scrub: 0.6, animation: tl,
        onUpdate: (self) => {
          const done = self.progress > 0.8;
          if (done !== (el.dataset.done === '1')) {
            el.dataset.done = done ? '1' : '0';
            el.style.setProperty('--tip', done && chosenRef.current ? chosenRef.current : 'var(--rosette)');
          }
        },
      });
      // выноски: от подписи к краю слоя в разобранном виде (меряем на прогрессе 0.5)
      const place = () => {
        if (!desk) return;
        const p = tl.progress(); tl.progress(0.5);
        const box = el.querySelector(`.${s.stage}`)!.getBoundingClientRect();
        layers.forEach((ly, i) => {
          const r = ly.getBoundingClientRect(); const lb = labels[i];
          const cy = r.top + r.height * 0.5 - box.top;
          const left = i % 2 === 0;
          lb.style.top = `${cy}px`;
          const lr = lb.getBoundingClientRect();
          const x1 = left ? lr.right - box.left + 12 : lr.left - box.left - 12;
          const x2 = left ? r.left - box.left + r.width * 0.32 : r.right - box.left - r.width * 0.32;
          lines[i]?.setAttribute('d', `M${x1.toFixed(1)} ${cy.toFixed(1)}H${((x1 + x2) / 2).toFixed(1)}L${x2.toFixed(1)} ${cy.toFixed(1)}`);
        });
        tl.progress(p);
      };
      place();
      ScrollTrigger.addEventListener('refreshInit', place);
      return () => { ScrollTrigger.removeEventListener('refreshInit', place); st.kill(); };
    });
    return () => mm.revert();
    });
  }, []);

  return (
    <section ref={root} className={s.layers} aria-labelledby="layers-title">
      <div className={`wrap ${s.inner}`}>
        <h2 id="layers-title" className={s.title}>Маникюр — это пять слоёв. Мы не пропускаем ни одного</h2>
        <div className={s.stage}>
          <div className={s.nailWrap}>
            <div className={s.nail}>
              {LAYERS.map((_, i) => <div key={i} className={s.layer} style={{ zIndex: i }}><Art i={i} /></div>)}
            </div>
          </div>
          <svg className={s.leads} aria-hidden>
            {LAYERS.map((_, i) => <path key={i} className={s.lead} pathLength={1} />)}
          </svg>
          <ol className={s.labels}>
            {LAYERS.map((l, i) => (
              <li key={l.t} className={`${s.label} ${i % 2 === 0 ? s.l : s.r}`}>
                <b>{l.t}.</b> {l.d}
              </li>
            ))}
          </ol>
        </div>
        <p className={s.end}>У нас безопасно и стерильно</p>
      </div>
    </section>
  );
}
