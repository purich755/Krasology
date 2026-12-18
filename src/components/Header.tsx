'use client';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import BookMenu from './BookMenu';
import s from './Header.module.css';

const NAV = [
  ['#works', 'Работы'],
  ['#prices', 'Цены'],
  ['#masters', 'Мастера'],
  ['#studios', 'Студии'],
];

export default function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const el = document.getElementById('top-sentinel');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <header className={s.bar} data-solid={solid || undefined}>
      <a href="#top" className={s.logo} aria-label="Красолоджи, наверх"><Logo className={s.mark} /></a>
      <nav className={s.nav} aria-label="Разделы">
        {NAV.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
      </nav>
      <BookMenu label="Записаться" align="right" className={`btn btn-base ${s.cta}`} />
    </header>
  );
}
