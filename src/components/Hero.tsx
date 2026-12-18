import Pic from './Pic';
import BookMenu from './BookMenu';
import HeroDepthLoader from './HeroDepthLoader';
import { PHONE_HREF, PROMO } from '@/data/site';
import s from './Hero.module.css';

const FACTS = ['2 студии · Гагарина и Перовской', 'Работаем в 4 руки', 'Детская зона', 'Стерильные инструменты'];

export default function Hero() {
  return (
    <section className={s.hero} id="top" aria-labelledby="hero-title">
      <div id="top-sentinel" className={s.sentinel} aria-hidden />
      <div className={s.photo} data-hero-photo>
        <Pic
          k="hero-wall"
          priority
          alt="Малиновая стена из лепных розеток с неоновой надписью «Красолоджи» и хрустальными подвесами, студия на Софьи Перовской"
          sizes="(max-width: 860px) 100vw, 60vw"
          className={s.pic}
          imgClassName={s.img}
        />
        <HeroDepthLoader />
      </div>

      <div className={`${s.copy} emboss`}>
        <div className={s.inner}>
          <h1 id="hero-title" className={s.title}>
            <span className={s.line}>Любые ногти</span>
            <span className={s.line}>можно спасти</span>
          </h1>
          <p className={s.lead}>Маникюр и педикюр в Уфе с 2013 года. Две студии, ежедневно с 10 до 21</p>
          <div className={s.actions}>
            <BookMenu />
            <a className="btn btn-line" href={PHONE_HREF}>Позвонить</a>
          </div>
        </div>
        {PROMO.on && (
          <p className={s.sticker} aria-label={`${PROMO.text}, ${PROMO.note}`}>
            <span className={s.stickerBig}>−500 ₽</span>
            <span className={s.stickerTxt}>на первый маникюр</span>
            <span className={s.stickerNote}>{PROMO.note}</span>
          </p>
        )}
      </div>

      <ul className={s.facts}>
        {FACTS.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </section>
  );
}
