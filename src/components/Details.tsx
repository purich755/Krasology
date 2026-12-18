'use client';
import { useEffect, useRef } from 'react';
import Pic from './Pic';
import { gsap, reduced, whenAnim } from '@/lib/gsap';
import s from './Details.module.css';

const QUOTES = [
  { q: 'Покрытие получилось таким ровным, глянцевым и идеальным, что со стороны кажется, будто это дорогой гель-лак', who: 'Наталья, 2ГИС', about: 'про обычный лак у мастера Камилы' },
  { q: 'Мастер всё делала спокойно, подробно объяснила, как ухаживать, и не навязывала лишние услуги', who: 'Марина, 2ГИС', about: 'про наращивание на Перовской' },
];

export default function Details() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const stop = whenAnim(() => {
    const ctx = gsap.context(() => {
      // фото чуть параллаксят, ±20px
      gsap.utils.toArray<HTMLElement>('[data-par]').forEach((el) => {
        gsap.fromTo(el, { y: 20 }, { y: -20, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, root);
    return () => ctx.revert();
    });
    // цитаты появляются целиком
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { (e.target as HTMLElement).dataset.in = '1'; io.unobserve(e.target); } }), { threshold: 0.4 });
    root.current!.querySelectorAll('blockquote').forEach((q) => io.observe(q));
    return () => { stop(); io.disconnect(); };
  }, []);
  return (
    <section ref={root} className={`${s.details} emboss on-light`} aria-labelledby="details-title">
      <div className="wrap">
        <h2 id="details-title" className={s.title}>Мелочи, ради которых возвращаются</h2>
        <div className={s.grid}>
          <figure className={s.hall}>
            <div className={s.frame}><div data-par className={s.par}><Pic k="hall" alt="Рабочий зал на Перовской: кольцевые светильники, лампы над столами, тёмно-зелёные бархатные кресла" sizes="(max-width: 860px) 100vw, 40vw" imgClassName={s.img} /></div></div>
            <figcaption>
              <h3>Стерильно</h3>
              <p>Их собственными словами: «У нас безопасно и стерильно». Инструменты в крафт-пакетах вскрывают при клиентке, это замечают в отзывах.</p>
            </figcaption>
          </figure>
          <article className={s.fact}>
            <div className={s.thumb}><div data-par className={s.par}><Pic k="kids" alt="Детская зона: мольберт, игрушечная кухня, медвежонок-лётчик на стене" sizes="(max-width: 860px) 40vw, 18vw" imgClassName={s.img} /></div></div>
            <h3>Пока вы на маникюре, ребёнок рисует</h3>
            <p>Детская зона с мольбертом, игрушками и медвежонком на стене.</p>
          </article>
          <article className={s.fact}>
            <div className={s.thumb}><div data-par className={s.par}><Pic k="four" alt="Маникюр и педикюр в одном стиле, сделанные одновременно" sizes="(max-width: 860px) 40vw, 18vw" imgClassName={s.img} /></div></div>
            <h3>Маникюр и педикюр за один час</h3>
            <p>Работаем в 4 руки: два мастера одновременно. Доплата 200 ₽.</p>
          </article>
          <article className={`${s.fact} ${s.color}`}>
            <h3>Кофе, чай и массажные кресла</h3>
            <p>Пока делают педикюр, кресло делает массаж, а администратор приносит кофе.</p>
          </article>
          <article className={s.fact}>
            <div className={s.thumb}><div data-par className={s.par}><Pic k="stop" alt="Вход в студию на Софьи Перовской, 50" sizes="(max-width: 860px) 40vw, 18vw" imgClassName={s.img} /></div></div>
            <h3>Две минуты от остановки</h3>
            <p>Студия на Софьи Перовской стоит у остановки, «буквально в паре минут», как пишут клиентки.</p>
          </article>
        </div>
        <div className={s.quotes}>
          {QUOTES.map((q) => (
            <blockquote key={q.who} className={s.quote}>
              <p className="serif">«{q.q}»</p>
              <footer><b>{q.who}</b> <span>{q.about}</span></footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
