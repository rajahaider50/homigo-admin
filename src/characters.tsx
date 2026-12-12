import {ReactNode, useLayoutEffect, useRef} from 'react';
import gsap from 'gsap';
import {reduced} from './cinema';
import './characters.css';

export type Person = 'boy' | 'girl' | 'father' | 'mother' | 'grandfather' | 'grandmother';
export type CharKey = 'doctor' | 'nurse' | 'physio' | 'midwife' | 'homecare' | 'pending' | 'approved' | 'rejected' | 'suspended' | 'empty'
  | Person | 'family' | 'mother-pause' | 'father-app' | 'grandfather-secure';
const BASE = '/brand/characters';
export const charSrc = (k: CharKey, x: 1 | 2 = 2) => `${BASE}/web/${k}@${x}x.webp`;

/** Profession text (as stored in the database) -> character. "Other" and anything unknown uses the home-care assistant. */
export function proChar(profession: string): CharKey {
  const p = (profession || '').toLowerCase();
  if (p.includes('doctor') || p.includes('physician')) return 'doctor';
  if (p.includes('nurse')) return 'nurse';
  if (p.includes('physio')) return 'physio';
  if (p.includes('midwife')) return 'midwife';
  return 'homecare';
}
/** Round head-shot used as the placeholder when a professional has no photo. */
export const proAvatar = (profession: string) => `${BASE}/avatar/${proChar(profession)}.webp`;

/**
 * Patient family characters (cut-outs from the Patient app art).
 * Relation text wins (Father, Dada, Daughter ...); otherwise gender + age decide: under 14 child, 14-59 parent, 60+ grandparent.
 * Returns null when there is not enough information, so the caller can fall back to initials.
 */
export function familyChar(relation?: string, gender?: string, age?: number): Person | null {
  const r = (relation || '').toLowerCase(), g = (gender || '').toUpperCase();
  if (/grand ?f|dada|nana|baba/.test(r)) return 'grandfather';
  if (/grand ?m|dadi|nani|\bbibi\b/.test(r)) return 'grandmother';
  if (/father|dad|papa|abu|husband/.test(r)) return 'father';
  if (/mother|mom|mum|mama|ammi|wife/.test(r)) return 'mother';
  if (/\bson\b|brother|nephew/.test(r) && !(age && age >= 18)) return 'boy';
  if (/daughter|sister|niece/.test(r) && !(age && age >= 18)) return 'girl';
  const male = g === 'MALE' || /\b(son|brother|nephew|uncle)\b/.test(r), female = g === 'FEMALE' || /\b(daughter|sister|niece|aunt)\b/.test(r);
  if (!male && !female) return null;
  const a = typeof age === 'number' && age > 0 ? age : 30;
  return a < 14 ? (male ? 'boy' : 'girl') : a >= 60 ? (male ? 'grandfather' : 'grandmother') : (male ? 'father' : 'mother');
}
/** Round head-shot placeholder for a patient or family member without a photo (undefined = show initials). */
export const familyAvatar = (relation?: string, gender?: string, age?: number) => { const p = familyChar(relation, gender, age); return p ? `${BASE}/avatar/${p}.webp` : undefined; };
export const STATUS_CHAR: Record<string, CharKey> = {ALL: 'doctor', PENDING: 'pending', APPROVED: 'approved', REJECTED: 'rejected', SUSPENDED: 'suspended'};

const GLOW: Record<string, string> = {pending: 'g-gold', rejected: 'g-orange', suspended: 'g-orange', empty: 'g-teal', 'mother-pause': 'g-orange', 'father-app': 'g-teal', 'grandfather-secure': 'g-teal', family: 'g-gold'};
const FX = [{l: '14%', d: 5.2, dl: 0, s: '/brand/sprites/plus-96.png'}, {l: '52%', d: 6.4, dl: 1.8, s: '/brand/sprites/heart-48.png'}, {l: '82%', d: 5.8, dl: 3.1, s: '/brand/sprites/sparkle-128.png'}];

/**
 * An animated character: pops in, breathes, sways, floats on a soft shadow, hops when hovered.
 * Height is in px; width follows the picture. With prefers-reduced-motion it is a still image.
 */
export function Character({k, height = 320, ambient = true, className = ''}: {k: CharKey; height?: number; ambient?: boolean; className?: string}) {
  const root = useRef<HTMLDivElement>(null); const wrap = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current; if (reduced() || !el) return;
    const c = gsap.context(() => {
      const img = el.querySelector('.cimg'), sh = el.querySelector('.cshadow');
      gsap.fromTo(wrap.current, {y: 44, scale: 0.86, opacity: 0}, {y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'back.out(1.7)'});
      gsap.to(img, {scaleY: 1.014, scaleX: 0.993, duration: 1.9, ease: 'sine.inOut', repeat: -1, yoyo: true});
      gsap.to(img, {rotate: 0.9, duration: 3.3, ease: 'sine.inOut', repeat: -1, yoyo: true});
      gsap.to(sh, {scaleX: 0.9, opacity: 0.7, duration: 1.9, ease: 'sine.inOut', repeat: -1, yoyo: true});
    }, el);
    return () => c.revert();
  }, [k]);
  const hop = () => { if (reduced() || !wrap.current) return; gsap.killTweensOf(wrap.current); gsap.timeline().to(wrap.current, {y: -18, rotate: -2.5, duration: 0.22, ease: 'power2.out'}).to(wrap.current, {y: 0, rotate: 0, duration: 0.95, ease: 'elastic.out(1,.35)'}); };
  return <div ref={root} className={`char ${GLOW[k] || ''} ${className}`} style={{height}} aria-hidden>
    <div className="cglow"/>
    {ambient && FX.map((f, i) => <img key={i} className="cfx" src={f.s} alt="" style={{left: f.l, ['--d' as string]: `${f.d}s`, ['--dl' as string]: `${f.dl}s`}}/>)}
    <div className="cshadow"/>
    <div className="cwrap" ref={wrap} onMouseEnter={hop} onClick={hop}><img className="cimg" src={charSrc(k, height > 300 ? 2 : 1)} srcSet={`${charSrc(k, 1)} 1x, ${charSrc(k, 2)} 2x`} alt="" draggable={false} decoding="async"/></div>
  </div>;
}

const COPY: Record<string, (n: number, t: {all: number; live: number}) => {e: string; h: string; p: ReactNode}> = {
  ALL: (_n, t) => ({e: 'Care team', h: `${t.all} professional${t.all === 1 ? '' : 's'} on Homigo Care`, p: `${t.live} approved and visible to patients. Pick a tab to focus on one status.`}),
  PENDING: n => n > 0 ? {e: 'Needs your review', h: `${n} application${n === 1 ? ' is' : 's are'} waiting`, p: 'Open a row, check the documents, then approve or send it back with a reason.'} : {e: 'All caught up', h: 'Nothing waiting for review', p: 'New registrations from the Professional app appear here the moment they arrive.'},
  APPROVED: n => ({e: 'Live', h: `${n} professional${n === 1 ? ' is' : 's are'} live`, p: 'Approved professionals are visible to patients and can receive bookings.'}),
  REJECTED: n => ({e: 'Sent back', h: n > 0 ? `${n} application${n === 1 ? ' was' : 's were'} sent back` : 'No rejected applications', p: 'Rejected professionals can fix their details in the app and apply again.'}),
  SUSPENDED: n => ({e: 'Paused', h: n > 0 ? `${n} account${n === 1 ? ' is' : 's are'} paused` : 'No suspended accounts', p: 'Suspended professionals are hidden from patients. Unsuspend them any time.'}),
};
/** Page banner: message and character change with the selected status tab. */
export function ProBanner({tab, count, total, live}: {tab: string; count: number; total: number; live: number}) {
  const t = (COPY[tab] || COPY.ALL)(count, {all: total, live});
  return <div className={`card probanner s-${tab}`}><div className="bt" key={tab}><span className="eyebrow">{t.e}</span><h2>{t.h}</h2><p>{t.p}</p></div>
    <div className="bchar"><Character k={STATUS_CHAR[tab] || 'doctor'} height={310}/></div></div>;
}

const PCOPY: Record<string, (n: number, total: number) => {e: string; h: string; p: ReactNode; k: CharKey}> = {
  ALL: (_n, t) => ({k: 'family', e: 'Families we look after', h: `${t} patient${t === 1 ? '' : 's'} in the Homigo Care family`, p: 'Open a row to see family members, medical notes and booking history. Use the status filter to focus on paused accounts.'}),
  ACTIVE: n => ({k: 'father-app', e: 'Using the app', h: `${n} active patient${n === 1 ? '' : 's'}`, p: 'Active patients can sign in and book home visits.'}),
  SUSPENDED: n => ({k: 'mother-pause', e: 'Paused', h: n > 0 ? `${n} account${n === 1 ? ' is' : 's are'} paused` : 'No suspended patients', p: 'Suspended patients cannot sign in. Unsuspend them any time from their profile.'}),
};
/** Patients page banner: message and character follow the selected status filter. */
export function PatBanner({tab, count, total}: {tab: string; count: number; total: number}) {
  const t = (PCOPY[tab] || PCOPY.ALL)(tab ? count : total, total);
  return <div className={`card probanner s-${tab || 'ALL'}`}><div className="bt" key={tab}><span className="eyebrow">{t.e}</span><h2>{t.h}</h2><p>{t.p}</p></div>
    <div className="bchar"><Character k={t.k} height={300}/></div></div>;
}

/** Toast shown after an approval: the approved doctor pops in with a burst of sparkles and hearts. */
export function Celebrate({name, onDone}: {name: string; onDone: () => void}) {
  const r = useRef<HTMLDivElement>(null); const done = useRef(onDone); done.current = onDone;
  useLayoutEffect(() => {
    const el = r.current; if (!el) return;
    if (reduced()) { const t = setTimeout(() => done.current(), 2800); return () => clearTimeout(t); }
    const c = gsap.context(() => {
      const box = el.querySelector('.cburst') as HTMLElement; const tl = gsap.timeline({onComplete: () => done.current()});
      tl.from(el, {y: 90, opacity: 0, scale: 0.92, duration: 0.55, ease: 'back.out(1.8)'});
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('img'); s.src = i % 3 === 0 ? '/brand/sprites/heart-48.png' : '/brand/sprites/sparkle-128.png'; s.alt = ''; box.appendChild(s);
        const a = (i / 16) * Math.PI * 2, d = gsap.utils.random(55, 95);
        tl.fromTo(s, {x: 0, y: 0, scale: 0, opacity: 1}, {x: Math.cos(a) * d * 1.3, y: Math.sin(a) * d * 0.9, scale: gsap.utils.random(0.7, 1.5), opacity: 0, rotate: gsap.utils.random(-90, 90), duration: 1.05, ease: 'power2.out'}, 0.4);
      }
      tl.to(el, {y: 40, opacity: 0, duration: 0.45, ease: 'power2.in'}, '+=1.7');
    }, el);
    return () => c.revert();
  }, []);
  return <div className="cele" ref={r} role="status"><div className="cclip"><div className="cburst"/><Character k="approved" height={290} ambient={false}/></div><div><b>{name}</b><span>is approved and now visible to patients.</span></div></div>;
}
