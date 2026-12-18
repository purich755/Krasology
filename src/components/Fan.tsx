'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Pic from './Pic';
import { M } from '@/lib/asset';
import { gsap, Flip, Draggable, ScrollTrigger, reduced, animReady, whenAnim, type FlipState, type GsapContext } from '@/lib/gsap';
import { SHADE_ORDER, SHADE_NAME, SHADES, setShade, type ShadeId } from '@/lib/shade';
import s from './Fan.module.css';

const STEP = 15; // градусов между типсами на кольце
const plural = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'работа' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'работы' : 'работ');

function Tip({ hex }: { hex: string }) {
  // типса-образец: миндаль, отверстие под кольцо у основания, блик топа
  const id = hex.slice(1);
  return (
    <svg viewBox="0 0 64 170" className={s.tipSvg} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={hex} />
          <stop offset=".55" stopColor={hex} />
          <stop offset="1" stopColor="#2b1419" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <path d="M32 3C51 3 60 26 60 52V150c0 9-7 16-16 16H20c-9 0-16-7-16-16V52C4 26 13 3 32 3Z" fill={hex} />
      <path d="M32 3C51 3 60 26 60 52V150c0 9-7 16-16 16H20c-9 0-16-7-16-16V52C4 26 13 3 32 3Z" fill={`url(#g${id})`} />
      <path d="M17 30c3-12 8-18 13-20-4 8-6 22-6 40v60c0 4-7 4-7 0V48c0-7 0-12 0-18Z" fill="#f6ece6" opacity=".42" />
      <circle cx="32" cy="148" r="6.5" fill="#f6ece6" />
      <circle cx="32" cy="148" r="6.5" fill="none" stroke="#2b1419" strokeOpacity=".18" />
    </svg>
  );
}

export default function Fan() {
  const [cur, setCur] = useState<ShadeId>('fuchsia');
  const ringRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const flipState = useRef<FlipState | null>(null);
  const dragRef = useRef<ReturnType<typeof Draggable.create>[number] | null>(null);
  const curRef = useRef(cur);
  curRef.current = cur;
  const idx = SHADE_ORDER.indexOf(cur);
  const items = SHADES[cur].items;

  const choose = (sh: ShadeId, fromUser = true) => {
    if (sh === curRef.current) return;
    if (gridRef.current && !reduced() && animReady()) flipState.current = Flip.getState(gridRef.current.querySelectorAll('[data-flip-id]'));
    setCur(sh);
    if (fromUser) setShade(sh);
  };
  const chooseRef = useRef(choose);
  chooseRef.current = choose;

  // Flip: ячейки коллажа перетекают в новые размеры, фото проявляются
  useLayoutEffect(() => {
    const st = flipState.current;
    if (!st || !gridRef.current) return;
    flipState.current = null;
    const els = gridRef.current.querySelectorAll('[data-flip-id]');
    Flip.from(st, {
      targets: els, duration: 0.7, ease: 'power3.inOut', absolute: true, stagger: 0.025,
      onEnter: (en) => gsap.fromTo(en, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.15 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    gsap.fromTo(gridRef.current.querySelectorAll('img'), { opacity: 0.25 }, { opacity: 1, duration: 0.6, ease: 'power1.out' });
  }, [cur]);

  // веер: раскрытие из одной точки при входе, поворот кольца к выбранной типсе
  useEffect(() => whenAnim(() => {
    const rot = rotRef.current!, ring = ringRef.current!;
    const desk = window.matchMedia('(min-width: 861px)');
    let ctx: GsapContext | null = null;
    const setup = () => {
      ctx?.revert(); dragRef.current = null;
      if (!desk.matches) return;
      ctx = gsap.context(() => {
        const tips = gsap.utils.toArray<HTMLElement>(`.${s.tip}`, ring);
        tips.forEach((t, i) => gsap.set(t, { rotation: (i - 4) * STEP, transformOrigin: '50% 87%' }));
        gsap.set(rot, { rotation: -(SHADE_ORDER.indexOf(curRef.current) - 4) * STEP, transformOrigin: '50% 83.333%' });
        if (!reduced()) {
          gsap.from(tips, {
            rotation: 0, duration: 1.1, ease: 'expo.out', stagger: { each: 0.05, from: 'center' },
            scrollTrigger: { trigger: ring, start: 'top 80%', once: true },
          });
        }
        const d = Draggable.create(rot, {
          type: 'rotation', inertia: true, trigger: ring,
          bounds: { minRotation: -4 * STEP, maxRotation: 4 * STEP },
          snap: (v) => Math.round(v / STEP) * STEP,
          onThrowComplete() { pick(this.rotation); },
          onDragEnd() { if (!this.tween) pick(this.rotation); },
          allowContextMenu: true, dragClickables: true, minimumMovement: 6,
        })[0];
        dragRef.current = d;
      }, ring);
    };
    const pick = (r: number) => {
      const i = Math.max(0, Math.min(8, Math.round(-r / STEP) + 4));
      chooseRef.current(SHADE_ORDER[i]);
    };
    setup();
    desk.addEventListener('change', setup);
    return () => { desk.removeEventListener('change', setup); ctx?.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  // поворот кольца при выборе кликом / стрелками
  useEffect(() => {
    if (!animReady() || !window.matchMedia('(min-width: 861px)').matches) return;
    gsap.to(rotRef.current, { rotation: -(idx - 4) * STEP, duration: reduced() ? 0 : 0.8, ease: 'power3.out', onComplete: () => dragRef.current?.update() });
  }, [idx]);

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(k)) return;
    e.preventDefault();
    const n = k === 'Home' ? 0 : k === 'End' ? 8 : Math.max(0, Math.min(8, idx + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1)));
    choose(SHADE_ORDER[n]);
    requestAnimationFrame(() => (ringRef.current?.querySelector(`[data-shade="${SHADE_ORDER[n]}"]`) as HTMLElement)?.focus());
  };

  return (
    <section className={`${s.fan} emboss on-light`} id="works" aria-labelledby="fan-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.left}>
          <h2 id="fan-title" className={s.title}>Какой цвет у вас на этой неделе?</h2>
          <div className={s.ring} ref={ringRef} role="radiogroup" aria-label="Оттенок" onKeyDown={onKey}>
            <div className={s.rot} ref={rotRef}>
              {SHADE_ORDER.map((sh, i) => (
                <button
                  key={sh}
                  type="button"
                  role="radio"
                  aria-checked={sh === cur}
                  tabIndex={sh === cur ? 0 : -1}
                  data-shade={sh}
                  className={s.tip}
                  style={{ ['--a' as string]: `${(i - 4) * STEP}deg` }}
                  onClick={() => choose(sh)}
                >
                  <span className={s.tipBody}><Tip hex={SHADES[sh].hex} /></span>
                  <span className={s.tipName}>{SHADE_NAME[sh]}</span>
                </button>
              ))}
            </div>
            <span className={s.pin} aria-hidden />
          </div>
          <p className={`${s.note} hand`} aria-hidden>листайте, как в студии</p>
          <p className={s.now} aria-live="polite">
            <span className={s.swatch} style={{ background: SHADES[cur].hex }} />
            <span className="serif">{SHADE_NAME[cur]}</span>
            <small>{items.length} {plural(items.length)}</small>
          </p>
        </div>

        <div className={s.right}>
          <ul className={s.collage} ref={gridRef}>
            {items.map((k, i) => (
              <li key={k} data-flip-id={`slot-${i}`} className={s.ph} style={{ ['--rows' as string]: Math.round(22 / Math.max(0.78, Math.min(1.25, M[k].ratio))) }}>
                <Pic k={k} alt={`${SHADE_NAME[cur]}: работа мастеров Красолоджи`} sizes="(max-width: 860px) 46vw, 20vw" imgClassName={s.phImg} />
              </li>
            ))}
          </ul>
          <p className={s.cap}>Все фото — работы наших мастеров</p>
        </div>
      </div>
    </section>
  );
}
