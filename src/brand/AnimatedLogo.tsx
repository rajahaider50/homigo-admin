import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {assemble, heartbeat, flicker, cradle, roofBreathe, float, parallax, loader, LAYER_NAMES} from './logoAnimations';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export type LogoMode = 'static' | 'assemble' | 'live' | 'loader';

/**
 * The Homigo logo built from six cut-out layers.
 *  - `live`     assembles once the logo is on screen, then heartbeat + flame flicker + cradle + roof breathe + float forever.
 *               The loops pause while the logo is scrolled out of view (saves CPU / battery) and resume when it returns.
 *  - `assemble` plays the intro once (splash screens).
 *  - `loader`   looping build/unbuild while data loads.
 *  - `static`   no motion (also used automatically for prefers-reduced-motion).
 * Size: pass `size` (px) for a fixed logo, or leave it out and the logo fills its parent (width 100%, always square).
 * `area` = element whose mouse position drives the parallax (live mode only).
 */
export default function AnimatedLogo({mode = 'live', size, area, className = ''}: {mode?: LogoMode; size?: number; area?: React.RefObject<HTMLElement>; className?: string}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || calm() || mode === 'static') return;
    const loops: gsap.core.Animation[] = []; let visible = true; let stopParallax = () => {}; let io: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      if (mode === 'loader') { loops.push(loader(el)); return; }
      const intro = assemble(el, {paused: mode === 'live'});
      if (mode === 'live') {
        intro.eventCallback('onComplete', () => ctx.add(() => {
          loops.push(heartbeat(el), flicker(el), cradle(el), roofBreathe(el), float(el));
          if (!visible) loops.forEach(l => l.pause());
          stopParallax = parallax(el, area?.current || el);
        }));
        let started = false;
        io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !started) { started = true; intro.play(); }
          else loops.forEach(l => l.paused(!visible));
        }, {threshold: 0.15});
        io.observe(el);
      }
    }, el);
    return () => { io?.disconnect(); stopParallax(); ctx.revert(); };
  }, [mode, area]);
  return <div ref={ref} className={`hc-logo ${className}`} style={size ? {width: size, maxWidth: '100%'} : undefined} aria-hidden>
    {LAYER_NAMES.map(n => <span key={n} className="hc-slot" data-slot={n}><img data-layer={n} src={`/brand/layers/${n}.png`} alt="" draggable={false}/></span>)}</div>;
}
