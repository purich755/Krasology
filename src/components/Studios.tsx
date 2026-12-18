'use client';
import { useEffect, useRef } from 'react';
import Pic from './Pic';
import map from '@/data/map.json';
import { asset } from '@/lib/asset';
import { BRANCHES, HOURS, PHONE, PHONE_HREF, VK_MSG, bookBranch, routeTo, type BranchId } from '@/data/site';
import { gsap, reduced, whenAnim } from '@/lib/gsap';
import s from './Studios.module.css';

export default function Studios() {
  const mapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = mapRef.current!;
    const pins = el.querySelectorAll(`.${s.pin}`);
    if (reduced()) return;
    return whenAnim(() => {
    gsap.set(pins, { y: -26, autoAlpha: 0 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      gsap.to(pins, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'bounce.out', stagger: 0.18 });
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
    });
  }, []);
  return (
    <section className={s.studios} id="studios" aria-labelledby="studios-title">
      <div className="wrap">
        <h2 id="studios-title" className={s.title}>Выбирайте студию поближе</h2>
        <div className={s.grid}>
          <div className={s.cards}>
            {(Object.keys(BRANCHES) as BranchId[]).map((b) => {
              const br = BRANCHES[b];
              return (
                <article key={b} className={`${s.card} on-light`}>
                  <Pic k={br.photo} alt={`Вход в студию, ${br.addr}`} sizes="(max-width: 860px) 100vw, 220px" className={s.ph} imgClassName={s.img} />
                  <div className={s.body}>
                    <h3 className="serif">{br.title}</h3>
                    <p className={s.addr}>{br.addr}{br.extra ? `, ${br.extra.toLowerCase()}` : ''}</p>
                    <p className={s.hours}>{HOURS[0].toUpperCase() + HOURS.slice(1)}</p>
                    <a className={s.tel} href={PHONE_HREF}>{PHONE}</a>
                    <div className={s.acts}>
                      <a className="btn btn-rose" href={bookBranch(b)} target="_blank" rel="noopener">Записаться онлайн</a>
                      <a className="btn btn-ink-line" href={routeTo(b)} target="_blank" rel="noopener">Маршрут</a>
                      <a className="btn btn-ink-line" href={VK_MSG} target="_blank" rel="noopener">Написать в VK</a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className={s.map} ref={mapRef} style={{ aspectRatio: `${map.w} / ${map.h}` }}>
            <picture>
              <source srcSet={`${asset('/images/map/map-600.webp')} 600w, ${asset('/images/map/map-1000.webp')} 1000w`} sizes="(max-width: 860px) 100vw, 45vw" type="image/webp" />
              <img src={asset('/images/map/map-1000.webp')} alt="Карта Уфы: студии на улице Юрия Гагарина и на Софьи Перовской" width={map.w} height={map.h} loading="lazy" className={s.mapImg} />
            </picture>
            {(['gagarina', 'perovskaya'] as BranchId[]).map((b) => (
              <a key={b} className={s.pin} href={BRANCHES[b].twoGis} target="_blank" rel="noopener" data-side={map[b].x < 30 ? 'l' : map[b].x > 70 ? 'r' : undefined} style={{ left: `${map[b].x}%`, top: `${map[b].y}%` }}>
                <span className={s.pinTip} aria-hidden />
                <span className={s.pinLabel}>{BRANCHES[b].title}</span>
              </a>
            ))}
            <span className={s.osm}>© участники OpenStreetMap</span>
          </div>
        </div>
      </div>
      <div className={s.banner}>
        <Pic k="neon-wide" alt="" sizes="100vw" className={s.bannerPic} imgClassName={s.img} />
        <p className={`serif ${s.bannerTxt}`}>Ждём вас с красивыми или пока не очень ногтями</p>
      </div>
    </section>
  );
}
