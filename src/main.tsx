import {createRoot} from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles.css';
import './release-fixes.css';
import './mobile.css';

window.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
  if (dialogs.length < 2) return;
  const topmost = dialogs[dialogs.length - 1];
  const close = topmost.querySelector<HTMLButtonElement>('button[aria-label="Close"]');
  if (!close) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  close.click();
}, true);

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('pointerdown', (event) => {
  if (reduceMotion() || event.button !== 0) return;
  const target = event.target instanceof Element ? event.target.closest('button, a, [role="button"], .btn, .icon-btn, .stat, .srow, .nav button, nav button') : null;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const size = Math.max(rect.width, rect.height) * 1.6;
  const ripple = document.createElement('span');
  ripple.className = 'click-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
  const host = target;
  const prev = getComputedStyle(host).position;
  if (prev === 'static') (host as HTMLElement).dataset.rippleStatic = '1';
  host.classList.add('ripple-host');
  host.appendChild(ripple);
  ripple.animate([
    {transform: 'scale(.25)', opacity: .42},
    {transform: 'scale(1)', opacity: 0},
  ], {duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'}).onfinish = () => {
    ripple.remove();
    if (!host.querySelector('.click-ripple')) {
      host.classList.remove('ripple-host');
      if ((host as HTMLElement).dataset.rippleStatic) { delete (host as HTMLElement).dataset.rippleStatic; }
    }
  };
}, {passive: true});

createRoot(document.getElementById('root')!).render(<App/>);
