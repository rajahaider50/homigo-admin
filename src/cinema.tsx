import {useEffect, useLayoutEffect, useRef, useState, Fragment} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import AnimatedLogo from './brand/AnimatedLogo';
gsap.registerPlugin(ScrollTrigger);
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth inertial scrolling wired into GSAP ScrollTrigger. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const l = new Lenis({lerp: 0.09}); l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);
}
/** Magnetic buttons + cursor spotlight on cards. */
export function useCursorFx() {
  useEffect(() => {
    if (reduced()) return; let cur: HTMLElement | null = null;
    const mv = (e: MouseEvent) => {
      const t = e.target as HTMLElement; const b = t.closest?.('.btn:not(:disabled)') as HTMLElement | null;
      if (cur && cur !== b) { gsap.to(cur, {x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)'}); cur = null; }
      if (b) { const r = b.getBoundingClientRect(); gsap.to(b, {x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.3}); cur = b; }
      const c = t.closest?.('.card') as HTMLElement | null; if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }
    };
    document.addEventListener('mousemove', mv); return () => document.removeEventListener('mousemove', mv);
  }, []);
}
/** Scroll-triggered staggered reveal for every card and header in the current page. */
export function useReveal(dep: unknown) {
  useLayoutEffect(() => {
    if (reduced()) return;
    const c = gsap.context(() => {
      const sel = '.view .card, .view .phead'; gsap.set(sel, {opacity: 0, y: 38});
      ScrollTrigger.batch(sel, {start: 'top 94%', once: true, onEnter: els => gsap.to(els, {opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform'})});
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 700); return () => { clearTimeout(t); c.revert(); };
  }, [dep]);
}
/** Word-by-word masked text reveal. */
export function Split({text, delay = 0}: {text: string; delay?: number}) {
  const r = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { if (reduced() || !r.current) return; const c = gsap.context(() => { gsap.from('.w>i', {yPercent: 115, rotate: 5, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.07, delay}); }, r); return () => c.revert(); }, [text, delay]);
  return <span ref={r} aria-label={text}>{text.split(' ').map((w, i) => <Fragment key={i}><span className="w" aria-hidden><i>{w}</i></span>{' '}</Fragment>)}</span>;
}
/** Rolling-digit number. */
export function Odometer({value, on = true}: {value: number; on?: boolean}) {
  const [v, setV] = useState(0); useEffect(() => { const t = setTimeout(() => setV(on ? value : 0), 60); return () => clearTimeout(t); }, [value, on]);
  const s = String(on ? Math.max(value, 0) : 0).padStart(String(Math.max(value, 0)).length, '0').split('');
  const cur = String(v).padStart(s.length, '0').split('');
  return <span className="odo" aria-label={String(value)}>{cur.map((d, i) => <span key={i} className="odc"><span className="odr" style={{transform: `translateY(-${Number(d) * 10}%)`}}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <b key={n}>{n}</b>)}</span></span>)}</span>;
}

export function Hero({name, pending, go}: {name: string; pending: number; go: () => void}) {
  const r = useRef<HTMLElement>(null); const h = new Date().getHours(); const g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  useLayoutEffect(() => { if (reduced() || !r.current) return; const c = gsap.context(() => {
    const st = {trigger: r.current, start: 'top top+=70', end: 'bottom top', scrub: true};
    gsap.to('.g1', {xPercent: -22, ease: 'none', scrollTrigger: st}); gsap.to('.heartimg', {yPercent: 12, rotate: 5, scale: 1.06, ease: 'none', scrollTrigger: st}); gsap.to('.hcontent', {yPercent: -8, ease: 'none', scrollTrigger: st});
  }, r); return () => c.revert(); }, []);
  return <section className="hero2" ref={r}><div className="ghosttxt g1" aria-hidden>HOMIGO CARE</div>
    <div className="hcontent"><small className="eyebrow">{new Date().toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})}</small>
      <h1 className="big"><Split text={`${g}, ${name}.`}/></h1><p>Your care network at a glance. Every number below is live from the database.</p>
      <div className="hrow"><button className="btn acc" onClick={go}>{pending > 0 ? `Review ${pending} pending` : 'Open professionals'}</button><span className="scrollhint">Scroll to explore</span></div></div>
    <div className="heartimg logo-stage"><i className="lglow"/><AnimatedLogo mode="live" area={r as React.RefObject<HTMLElement>}/></div></section>;
}

export type StoryItem = {n: number; label: string; line: string; color: string};
/** Scroll story. Uses CSS position:sticky (no pin spacers) so it can never leave blank space or clip at the sides. */
export function Story({items}: {items: StoryItem[]}) {
  const wrap = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null); const [i, setI] = useState(0); const calm = reduced();
  useLayoutEffect(() => { if (calm || !wrap.current) return; const c = gsap.context(() => {
    const st = {trigger: wrap.current, start: 'top top+=84', end: 'bottom bottom', scrub: 0.6};
    ScrollTrigger.create({trigger: wrap.current, start: 'top top+=84', end: 'bottom bottom', onUpdate: s => setI(Math.min(items.length - 1, Math.floor(s.progress * items.length)))});
    gsap.to('.sprog i', {scaleX: 1, ease: 'none', scrollTrigger: st}); gsap.to('.sghost', {xPercent: -38, ease: 'none', scrollTrigger: st});
    gsap.fromTo('.sheart', {rotateY: -18, y: 24}, {rotateY: 18, y: -24, ease: 'none', scrollTrigger: st});
  }, wrap); return () => c.revert(); }, [items.length, calm]);
  if (calm) return <section className="storystatic">{items.map(x => <div key={x.label} className="card"><b>{x.n}</b><span>{x.label}</span></div>)}</section>;
  const cur = items[i];
  return <section className="storywrap" ref={wrap} style={{['--n' as string]: items.length}}><div className="story" ref={stage} style={{['--glow' as string]: cur.color}}><div className="sglow"/><div className="sghost" aria-hidden>CARE · CARE · CARE</div>
    <div className="spanels">{items.map((x, k) => <div key={x.label} className={`spanel ${k === i ? 'on' : k < i ? 'past' : ''}`}><div className="snum"><Odometer value={x.n} on={k === i}/></div><div className="stext"><h2>{x.label}</h2><p>{x.line}</p></div></div>)}</div>
    <div className="sheart logo-stage"><i className="lglow"/><AnimatedLogo mode="live" area={stage}/></div><div className="sprog"><i/></div><div className="sdots">{items.map((x, k) => <span key={x.label} className={k === i ? 'on' : ''}/>)}</div></div></section>;
}

/** Scales the whole UI on very large viewports (browser zoomed out, 4K/ultrawide) so it keeps laptop proportions. */
export function useScale() {
  useLayoutEffect(() => {
    const set = () => { const z = Math.max(1, window.innerWidth / 1920), d = document.documentElement; (d.style as CSSStyleDeclaration & {zoom: string}).zoom = z === 1 ? '' : String(z); d.style.setProperty('--vh', `${window.innerHeight / z}px`); ScrollTrigger.refresh(); };
    set(); let t = 0; const h = () => { clearTimeout(t); t = window.setTimeout(set, 120); }; window.addEventListener('resize', h); return () => window.removeEventListener('resize', h);
  }, []);
}
