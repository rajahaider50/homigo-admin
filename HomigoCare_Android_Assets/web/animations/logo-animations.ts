/**
 * HOMIGO CARE - logo animation logic (GSAP).
 * Works with the cut-out layers in ../layers (all 1024x1024, transparent, perfectly stackable).
 * Markup contract: a root element containing <img data-layer="roof_left|roof_right|hands_left|hands_right|heart|flame">.
 * Every function returns a gsap.core.Timeline so you can pause(), reverse(), kill() or chain it.
 */
import gsap from 'gsap';

export type LayerName = 'roof_left' | 'roof_right' | 'hands_left' | 'hands_right' | 'heart' | 'flame';
const q = (root: HTMLElement, n: LayerName) => root.querySelector<HTMLElement>(`[data-layer="${n}"]`)!;
const all = (root: HTMLElement) => (['roof_left', 'roof_right', 'hands_left', 'hands_right', 'heart', 'flame'] as LayerName[]).map(n => q(root, n));

/** 1. ASSEMBLE - pieces fly in from outside and lock together (use on splash / login). */
export function assemble(root: HTMLElement, opts: {delay?: number; speed?: number} = {}) {
  const [rl, rr, hl, hr, h, f] = all(root); const tl = gsap.timeline({delay: opts.delay ?? 0, defaults: {ease: 'power4.out'}, timeScale: opts.speed ?? 1});
  tl.set(all(root), {transformOrigin: '50% 50%'})
    .from(rl, {x: -260, y: -60, rotate: -10, opacity: 0, duration: 1.1})
    .from(rr, {x: 260, y: -90, rotate: 10, opacity: 0, duration: 1.1}, '<0.08')
    .from(hl, {x: -120, y: 220, rotate: -14, opacity: 0, duration: 1}, '<0.25')
    .from(hr, {x: 120, y: 220, rotate: 14, opacity: 0, duration: 1}, '<')
    .from(h, {scale: 0, rotate: -25, opacity: 0, duration: 1, ease: 'back.out(2.2)', transformOrigin: '50% 60%'}, '-=0.55')
    .from(f, {scaleY: 0, opacity: 0, duration: 0.7, transformOrigin: '50% 100%', ease: 'elastic.out(1,.5)'}, '-=0.35');
  return tl;
}
/** 2. HEARTBEAT - double beat, loops. */
export function heartbeat(root: HTMLElement) {
  const h = q(root, 'heart'); const tl = gsap.timeline({repeat: -1, repeatDelay: 0.55});
  tl.to(h, {scale: 1.09, duration: 0.16, ease: 'power2.out', transformOrigin: '50% 60%'}).to(h, {scale: 1, duration: 0.2})
    .to(h, {scale: 1.06, duration: 0.14}).to(h, {scale: 1, duration: 0.3, ease: 'power2.inOut'});
  return tl;
}
/** 3. FLAME FLICKER - organic, never the same twice. */
export function flicker(root: HTMLElement) {
  const f = q(root, 'flame'); gsap.set(f, {transformOrigin: '50% 100%'});
  const tl = gsap.timeline({repeat: -1, yoyo: true});
  for (let i = 0; i < 6; i++) tl.to(f, {scaleY: gsap.utils.random(0.94, 1.08), scaleX: gsap.utils.random(0.96, 1.05), skewX: gsap.utils.random(-3, 3), duration: gsap.utils.random(0.12, 0.3), ease: 'sine.inOut'});
  return tl;
}
/** 4. HANDS CRADLE - hands gently lift towards the heart and relax. */
export function cradle(root: HTMLElement) {
  const [hl, hr] = [q(root, 'hands_left'), q(root, 'hands_right')];
  return gsap.timeline({repeat: -1, yoyo: true, defaults: {duration: 1.6, ease: 'sine.inOut'}}).to(hl, {y: -14, x: 8, rotate: 2, transformOrigin: '50% 100%'}).to(hr, {y: -14, x: -8, rotate: -2, transformOrigin: '50% 100%'}, '<');
}
/** 5. ROOF BREATHE - roof halves float apart by a few pixels. */
export function roofBreathe(root: HTMLElement) {
  return gsap.timeline({repeat: -1, yoyo: true, defaults: {duration: 2.4, ease: 'sine.inOut'}}).to(q(root, 'roof_left'), {x: -6, y: -4}).to(q(root, 'roof_right'), {x: 6, y: -6}, '<');
}
/** 6. FLOAT - whole logo hovers. */
export const float = (root: HTMLElement) => gsap.to(root, {y: -14, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut'});
/** 7. MOUSE PARALLAX - each layer moves by a different depth. Returns a cleanup function. */
export function parallax(root: HTMLElement, area: HTMLElement = root) {
  const depth: Record<LayerName, number> = {roof_left: 10, roof_right: 14, hands_left: 22, hands_right: 22, heart: 34, flame: 44};
  const fns = (Object.keys(depth) as LayerName[]).map(n => ({n, x: gsap.quickTo(q(root, n), 'x', {duration: 0.8}), y: gsap.quickTo(q(root, n), 'y', {duration: 0.8})}));
  const mv = (e: MouseEvent) => { const r = area.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; fns.forEach(f => { f.x(nx * depth[f.n]); f.y(ny * depth[f.n]); }); };
  area.addEventListener('mousemove', mv); return () => area.removeEventListener('mousemove', mv);
}
/** 8. LOADER - looping build / unbuild, use while data is loading. */
export function loader(root: HTMLElement) {
  const [rl, rr, hl, hr, h, f] = all(root); gsap.set(all(root), {opacity: 0.12});
  return gsap.timeline({repeat: -1, defaults: {duration: 0.5, ease: 'power2.out'}}).to(rl, {opacity: 1}).to(rr, {opacity: 1}).to(hl, {opacity: 1}).to(hr, {opacity: 1}, '<').to(h, {opacity: 1, scale: 1.08, yoyo: true, repeat: 1}).to(f, {opacity: 1}, '<').to(all(root), {opacity: 0.12, duration: 0.6, delay: 0.5});
}
/** 9. EXIT - reverse of assemble, used on logout. */
export function exit(root: HTMLElement) {
  const tl = gsap.timeline({defaults: {ease: 'power3.in', duration: 0.6}}); const [rl, rr, hl, hr, h, f] = all(root);
  tl.to(f, {scaleY: 0, opacity: 0}).to(h, {scale: 0, rotate: 20, opacity: 0}, '<0.05').to([hl, hr], {y: 200, opacity: 0, stagger: 0.04}, '<').to(rl, {x: -240, opacity: 0}, '<').to(rr, {x: 240, opacity: 0}, '<'); return tl;
}
/** 10. BURST - success moment (booking confirmed, approved): heart pops and sparkles fly out. */
export function burst(root: HTMLElement, sparkSrc = '/brand/sprites/sparkle-128.png') {
  const h = q(root, 'heart'); const tl = gsap.timeline();
  tl.to(h, {scale: 1.25, duration: 0.18, ease: 'power2.out'}).to(h, {scale: 1, duration: 0.6, ease: 'elastic.out(1,.4)'});
  for (let i = 0; i < 10; i++) { const s = document.createElement('img'); s.src = sparkSrc; s.alt = ''; Object.assign(s.style, {position: 'absolute', left: '50%', top: '50%', width: '22px', pointerEvents: 'none'}); root.appendChild(s);
    const a = (i / 10) * Math.PI * 2; tl.fromTo(s, {x: 0, y: 0, scale: 0, opacity: 1}, {x: Math.cos(a) * 170, y: Math.sin(a) * 170, scale: gsap.utils.random(0.6, 1.3), opacity: 0, duration: 0.9, ease: 'power3.out', onComplete: () => s.remove()}, 0.05); }
  return tl;
}
/** 11. WORDMARK LETTERS - letter-by-letter rise. Pass the <img data-letter> elements in reading order. */
export const letters = (els: HTMLElement[]) => gsap.from(els, {yPercent: 120, rotateX: -80, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.07, transformOrigin: '50% 100%'});
/** 12. SCROLL SCRUB - drive any timeline from scroll with ScrollTrigger (see ANIMATION_GUIDE.md). */
