'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { BRANCHES, bookBranch, type BranchId } from '@/data/site';
import s from './BookMenu.module.css';

// «Записаться онлайн»: выбор студии → ссылка на онлайн-запись yclients этого филиала. Не форма.
export default function BookMenu({ label = 'Записаться онлайн', className = 'btn btn-base', align = 'left' }: { label?: string; className?: string; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className={s.box} ref={box}>
      <button type="button" className={className} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {label}
      </button>
      <div id={id} className={`${s.pop} ${align === 'right' ? s.right : ''}`} data-open={open || undefined} role="menu">
        <span className={s.hint}>Выберите студию</span>
        {(Object.keys(BRANCHES) as BranchId[]).map((b) => (
          <a key={b} role="menuitem" className={s.item} href={bookBranch(b)} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
            <span>{BRANCHES[b].title}</span>
            <small>{b === 'perovskaya' ? 'Южный, у остановки' : 'Сипайлово'}</small>
          </a>
        ))}
      </div>
    </div>
  );
}
