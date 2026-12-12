import {createRoot} from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles.css';
import './release-fixes.css';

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

createRoot(document.getElementById('root')!).render(<App/>);
