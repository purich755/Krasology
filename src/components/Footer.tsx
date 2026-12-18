import Logo from './Logo';
import { PHONE, PHONE_HREF, VK, YC, TG, WA, BRANCHES } from '@/data/site';
import s from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={s.foot}>
      <div className={`wrap ${s.grid}`}>
        <div>
          <Logo className={s.logo} />
          <p className={s.since}>© Красолоджи, с 2013</p>
        </div>
        <div className={s.col}>
          <a className={s.phone} href={PHONE_HREF}>{PHONE}</a>
          <p>{BRANCHES.gagarina.addr}<br />{BRANCHES.perovskaya.addr}</p>
        </div>
        <ul className={s.links}>
          <li><a href={VK} target="_blank" rel="noopener">ВКонтакте</a></li>
          <li><a href={TG} target="_blank" rel="noopener">Telegram</a></li>
          <li><a href={WA} target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href={YC} target="_blank" rel="noopener">Онлайн-запись</a></li>
          <li><a href={BRANCHES.perovskaya.twoGis} target="_blank" rel="noopener">2ГИС</a></li>
        </ul>
      </div>
      <p className={`wrap ${s.demo}`}>Сайт-демо, цены по данным онлайн-записи на декабрь 2026</p>
    </footer>
  );
}
