'use client';
import { useEffect, useRef, useState } from 'react';
import Pic from './Pic';
import masters from '@/data/masters.json';
import { BRANCHES, bookMaster, type BranchId } from '@/data/site';
import { gsap, Draggable, reduced, whenAnim } from '@/lib/gsap';
import s from './Masters.module.css';

const LEVEL: Record<string, string> = { vip: 'VIP-мастер', top: 'Топ-мастер', master: 'Мастер', junior: 'Мастер-юниор' };
const LEVELS = [
  { id: 'junior', t: 'Мастер-юниор', d: 'опытные руки по самой мягкой цене', c: '#d7af99' },
  { id: 'top', t: 'Топ-мастер', d: 'сложные дизайны и любимые клиентки', c: '#b3134f' },
  { id: 'vip', t: 'VIP-мастер', d: 'самые опытные, к ним записываются заранее', c: '#5f4033' },
];
const INITIAL_BG = ['#d65f82', '#9a8fa3', '#4b6a5d', '#5f4033'];

export default function Masters() {
  const [b, setB] = useState<BranchId>('perovskaya');
  const track = useRef<HTMLUListElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const list = (masters as Record<BranchId, { id: number; name: string; dat: string; level: string; photo: string | null }[]>)[b];

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 861px) and (hover: hover)');
    if (!mq.matches) return;
    return whenAnim(() => {
    gsap.set(track.current, { x: 0 });
    const d = Draggable.create(track.current, {
      type: 'x', bounds: view.current, inertia: true, edgeResistance: 0.85, dragClickables: false, zIndexBoost: false,
      onPress() { track.current!.style.cursor = 'grabbing'; }, onRelease() { track.current!.style.cursor = ''; },
    })[0];
    if (!reduced()) gsap.from(track.current!.children, { y: 40, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
    return () => { d.kill(); };
    });
  }, [b]);

  return (
    <section className={`${s.masters} on-light`} id="masters" aria-labelledby="masters-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="masters-title" className={s.title}>Кто будет держать вашу руку</h2>
          <div className={s.switch} role="tablist" aria-label="Студия">
            {(Object.keys(BRANCHES) as BranchId[]).map((id) => (
              <button key={id} type="button" role="tab" aria-selected={b === id} onClick={() => setB(id)}>{BRANCHES[id].title}</button>
            ))}
          </div>
        </div>
        <dl className={s.levels}>
          {LEVELS.map((l) => (
            <div key={l.id} className={s.level}>
              <dt><span className={s.mark} style={{ background: l.c }} aria-hidden />{l.t}</dt>
              <dd>{l.d}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.view} ref={view}>
        <ul className={s.track} ref={track} key={b}>
          {list.map((m, i) => (
            <li key={m.id} className={s.card}>
              <div className={s.photo}>
                {m.photo ? (
                  <Pic k={m.photo} alt={`${m.name}, ${LEVEL[m.level].toLowerCase()}`} sizes="260px" imgClassName={s.img} />
                ) : (
                  <span className={`${s.initials} serif`} style={{ background: INITIAL_BG[i % INITIAL_BG.length] }} aria-hidden>{m.name[0]}</span>
                )}
              </div>
              <div className={s.meta}>
                <p className={`serif ${s.name}`}>{m.name}</p>
                <p className={s.lvl}>{LEVEL[m.level]}</p>
                <a className={`btn btn-ink-line ${s.book}`} href={bookMaster(b, m.id)} target="_blank" rel="noopener">Записаться к {m.dat}</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
