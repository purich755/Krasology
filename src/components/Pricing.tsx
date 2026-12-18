'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, reduced, animReady } from '@/lib/gsap';
import { HANDS, FEET, FOUR_HANDS, DESIGNS, CARE, TABS, rub, range, dur, type Price } from '@/data/prices';
import { BRANCHES, bookBranch, type BranchId } from '@/data/site';
import s from './Pricing.module.css';

type Zone = 'hands' | 'feet' | 'both';
type Cover = 'none' | 'baseTop' | 'gel' | 'ext' | 'correction';
type Pedi = 'full' | 'express' | 'footlogix';
type Len = 'short' | 'mid' | 'long';
type Line = { name: string; p: Price; track: 'h' | 'f' | 'x' };

function Opt<T extends string>({ value, cur, set, children, disabled }: { value: T; cur: T; set: (v: T) => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" role="radio" aria-checked={cur === value} disabled={disabled} className={s.chip} onClick={() => set(value)}>
      {children}
    </button>
  );
}
function Step({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className={s.step}>
      <p className={s.stepT}>{title}</p>
      <div className={s.chips} role="radiogroup" aria-label={title}>{children}</div>
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

function useTween(value: number) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef({ v: value });
  const first = useRef(rub(value)).current; // React не трогает текст после первого рендера, дальше его ведёт твин
  useEffect(() => {
    const el = ref.current!;
    if (reduced() || !animReady()) { cur.current.v = value; el.textContent = rub(value); return; }
    const t = gsap.to(cur.current, { v: value, duration: 0.6, ease: 'power2.out', onUpdate: () => { el.textContent = rub(cur.current.v); } });
    return () => { t.kill(); };
  }, [value]);
  return [ref, first] as const;
}

export default function Pricing() {
  const [zone, setZone] = useState<Zone>('hands');
  const [removal, setRemoval] = useState<'no' | 'yes'>('yes');
  const [cover, setCover] = useState<Cover>('gel');
  const [len, setLen] = useState<Len>('short');
  const [pedi, setPedi] = useState<Pedi>('full');
  const [feetCover, setFeetCover] = useState<'none' | 'gel'>('gel');
  const [designs, setDesigns] = useState<string[]>([]);
  const [care, setCare] = useState<string[]>([]);
  const [branch, setBranch] = useState<BranchId>('gagarina');
  const [tab, setTab] = useState(TABS[0].id);
  const [more, setMore] = useState(false);

  const hands = zone !== 'feet';
  const feet = zone !== 'hands';
  // на ногах в прайсе есть только «без покрытия» и гель-лак; с Footlogix — без покрытия
  const fc: 'none' | 'gel' = zone === 'feet' ? (cover === 'gel' ? 'gel' : 'none') : feetCover;
  const footGel = pedi === 'footlogix' ? 'none' : fc;

  const lines = useMemo<Line[]>(() => {
    const L: Line[] = [];
    const rem = removal === 'yes';
    if (hands) {
      if (cover === 'none') L.push({ name: rem ? 'Бережное снятие + маникюр' : 'Маникюр', p: rem ? HANDS.none.removal : HANDS.none.plain, track: 'h' });
      if (cover === 'baseTop') L.push({ name: rem ? 'Снятие + маникюр + база и топ' : 'Маникюр + база и топ', p: rem ? HANDS.baseTop.removal : HANDS.baseTop.plain, track: 'h' });
      if (cover === 'gel') L.push({ name: rem ? 'Снятие + маникюр + гель-лак' : 'Маникюр + гель-лак', p: rem ? HANDS.gel.removal : HANDS.gel.plain, track: 'h' });
      if (cover === 'ext') {
        L.push({ name: `Моделирование, длина ${len === 'short' ? 'до 5' : len === 'mid' ? '5–7' : '7–10'}`, p: HANDS.ext[len], track: 'h' });
        if (rem) L.push({ name: 'Снятие нарощенных ногтей', p: HANDS.extRemoval, track: 'h' });
      }
      if (cover === 'correction') L.push({ name: 'Коррекция нарощенных ногтей', p: HANDS.correction, track: 'h' });
    }
    if (feet) {
      const t = FEET[pedi];
      const set = t[footGel];
      const pr = (rem && set.removal) || set.plain || t.none.plain!;
      const name = { full: 'полный педикюр', express: 'экспресс-педикюр', footlogix: 'полный педикюр на Footlogix' }[pedi];
      const cap = name[0].toUpperCase() + name.slice(1);
      L.push({ name: `${rem && set.removal ? 'Снятие + ' + name : cap}${footGel === 'gel' ? ' + гель-лак' : ''}`, p: pr, track: 'f' });
    }
    if (zone === 'both') L.push({ name: 'Услуга в 4 руки', p: FOUR_HANDS, track: 'x' });
    DESIGNS.filter((d) => designs.includes(d.id)).forEach((d) => L.push({ name: d.name, p: d.price, track: hands ? 'h' : 'f' }));
    CARE.filter((c) => care.includes(c.id)).forEach((c) => L.push({ name: c.name, p: c.price, track: hands ? 'h' : 'f' }));
    return L;
  }, [zone, removal, cover, len, pedi, footGel, designs, care, hands, feet]);

  const min = lines.reduce((a, l) => a + l.p.min, 0);
  const max = lines.reduce((a, l) => a + l.p.max, 0);
  const th = lines.filter((l) => l.track === 'h').reduce((a, l) => a + l.p.mins, 0);
  const tf = lines.filter((l) => l.track === 'f').reduce((a, l) => a + l.p.mins, 0);
  const mins = Math.round((zone === 'both' ? Math.max(th, tf) : th + tf) / 10) * 10;
  const [minRef, minFirst] = useTween(min);
  const [maxRef, maxFirst] = useTween(max);

  const toggle = (arr: string[], set: (v: string[]) => void, id: string) => set(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  const pickZone = (z: Zone) => {
    setZone(z);
    if (z === 'feet' && !['none', 'gel'].includes(cover)) setCover('gel');
  };

  // вкладки прайса: плавная смена высоты
  const panel = useRef<HTMLDivElement>(null);
  const lastH = useRef(0);
  const pickTab = (id: string) => { lastH.current = panel.current?.offsetHeight || 0; setTab(id); };
  useEffect(() => {
    const el = panel.current; if (!el || !lastH.current || reduced() || !animReady()) { lastH.current = 0; return; }
    const h = el.offsetHeight;
    gsap.fromTo(el, { height: lastH.current }, { height: h, duration: 0.45, ease: 'power2.inOut', clearProps: 'height' });
    gsap.fromTo(el.querySelectorAll('li'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.02 });
    lastH.current = 0;
  }, [tab]);
  const T = TABS.find((t) => t.id === tab)!;

  return (
    <section className={`${s.pricing} emboss`} id="prices" aria-labelledby="price-title">
      <div className="wrap">
        <h2 id="price-title" className={s.title}>Сколько стоит ваш визит</h2>
        <p className={s.lead}>Цена зависит от уровня мастера: юниор, топ или VIP. Поэтому в прайсе две цифры</p>

        <div className={s.calc}>
          <div className={s.steps}>
            <Step title="Что делаем">
              <Opt value="hands" cur={zone} set={pickZone}>Руки</Opt>
              <Opt value="feet" cur={zone} set={pickZone}>Ноги</Opt>
              <Opt value="both" cur={zone} set={pickZone}>В 4 руки</Opt>
            </Step>
            {zone === 'both' && <p className={s.note}>Два мастера одновременно: маникюр и педикюр за время одной процедуры</p>}
            <Step title="Снять старое покрытие">
              <Opt value="yes" cur={cover === 'correction' ? 'yes' : removal} set={setRemoval} disabled={cover === 'correction'}>Да</Opt>
              <Opt value="no" cur={cover === 'correction' ? 'yes' : removal} set={setRemoval} disabled={cover === 'correction'}>Нет</Opt>
            </Step>
            <Step title={zone === 'both' ? 'Покрытие на руках' : 'Покрытие'}>
              <Opt value="none" cur={cover} set={setCover}>Без покрытия</Opt>
              {zone !== 'feet' && <Opt value="baseTop" cur={cover} set={setCover}>База и топ</Opt>}
              <Opt value="gel" cur={cover} set={setCover}>Гель-лак</Opt>
              {zone !== 'feet' && <Opt value="ext" cur={cover} set={setCover}>Наращивание</Opt>}
              {zone !== 'feet' && <Opt value="correction" cur={cover} set={setCover}>Коррекция</Opt>}
            </Step>
            {hands && cover === 'ext' && (
              <Step title="Длина">
                <Opt value="short" cur={len} set={setLen}>до 5</Opt>
                <Opt value="mid" cur={len} set={setLen}>5–7</Opt>
                <Opt value="long" cur={len} set={setLen}>7–10</Opt>
              </Step>
            )}
            {feet && (
              <Step title="Педикюр" hint={pedi === 'footlogix' && fc === 'gel' ? 'С Footlogix готового комплекса с покрытием в прайсе нет, уточним при записи' : undefined}>
                <Opt value="full" cur={pedi} set={setPedi}>Полный</Opt>
                <Opt value="express" cur={pedi} set={setPedi}>Экспресс</Opt>
                <Opt value="footlogix" cur={pedi} set={setPedi}>На Footlogix</Opt>
              </Step>
            )}
            {zone === 'both' && (
              <Step title="Покрытие на ногах">
                <Opt value="none" cur={feetCover} set={setFeetCover}>Без покрытия</Opt>
                <Opt value="gel" cur={feetCover} set={setFeetCover} disabled={pedi === 'footlogix'}>Гель-лак</Opt>
              </Step>
            )}
            <div className={s.step}>
              <p className={s.stepT}>Дизайн <span>можно несколько</span></p>
              <div className={s.chips}>
                {DESIGNS.map((d) => (
                  <button key={d.id} type="button" aria-pressed={designs.includes(d.id)} className={s.chip} onClick={() => toggle(designs, setDesigns, d.id)}>{d.name}</button>
                ))}
              </div>
            </div>
            <div className={s.step}>
              <p className={s.stepT}>Уход</p>
              <div className={s.chips}>
                {CARE.map((c) => (
                  <button key={c.id} type="button" aria-pressed={care.includes(c.id)} className={s.chip} onClick={() => toggle(care, setCare, c.id)}>{c.name}</button>
                ))}
              </div>
            </div>
          </div>

          <aside className={`${s.receipt} on-light`} aria-label="Ваш визит" data-more={more || undefined}>
            <div className={s.paper}>
              <p className={s.rHead}><span className="serif">Ваш визит</span><span className={s.rTime}>{mins ? `примерно ${dur(mins)}` : ''}</span></p>
              <ul className={s.rLines}>
                {lines.map((l) => (
                  <li key={l.name}><span>{l.name}</span><span className={`num ${s.rP}`}>{range(l.p.min, l.p.max)}</span></li>
                ))}
              </ul>
              <p className={s.total}>
                <span className={s.tLabel}>Итого</span>
                <span className={`num ${s.tSum}`} aria-live="polite">
                  <span hidden={min === max}>от </span>
                  <span ref={minRef} dangerouslySetInnerHTML={{ __html: minFirst }} />
                  <span hidden={min === max}> до <span ref={maxRef} dangerouslySetInnerHTML={{ __html: maxFirst }} /></span> ₽
                </span>
              </p>
              <button type="button" className={s.moreBtn} onClick={() => setMore((v) => !v)} aria-expanded={more}>{more ? 'Скрыть состав' : 'Состав визита'}</button>
              <div className={s.branch} role="radiogroup" aria-label="Студия">
                {(Object.keys(BRANCHES) as BranchId[]).map((b) => (
                  <button key={b} type="button" role="radio" aria-checked={branch === b} onClick={() => setBranch(b)}>{BRANCHES[b].short}</button>
                ))}
              </div>
              <a className={`btn btn-rose ${s.go}`} href={bookBranch(branch)} target="_blank" rel="noopener">Записаться с этим набором</a>
              <p className={s.small}>Цены из онлайн-записи студии на Гагарина. Точную сумму назовёт мастер</p>
            </div>
          </aside>
        </div>

        <div className={s.list}>
          <div className={s.tabs} role="tablist" aria-label="Прайс">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="price-panel" className={s.tab} onClick={() => pickTab(t.id)}>{t.title}</button>
            ))}
          </div>
          <div ref={panel} id="price-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={s.panel}>
            {T.note && <p className={s.tNote}>{T.note}</p>}
            <ul className={s.rows}>
              {T.rows.map((r) => (
                <li key={r.name} className={s.row}>
                  <span className={s.rowName}>{r.name}{r.note && <small>{r.note}</small>}</span>
                  <span className={s.rowTime}>{dur(r.mins)}</span>
                  <span className={s.dots} aria-hidden />
                  <span className={`num ${s.rowP}`}>{range(r.min, r.max)}{r.per && <small> {r.per}</small>}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
