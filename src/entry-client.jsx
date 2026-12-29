import { inject } from '@vercel/analytics';
import { configureTestMode, metricsEnabled, safePageview } from './utils/metrics.js';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/assistant/wght.css';
import '@fontsource-variable/heebo/wght.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App.jsx';

const modeLink = () => ['#eden-test', '#eden-live'].includes(location.hash);
const testMode = configureTestMode(location.hash);
if (modeLink()) history.replaceState(history.state, '', location.pathname + location.search);

const rootEl = document.getElementById('root');
const initialPath = window.location.pathname;

if (rootEl.children.length > 0) {
  hydrateRoot(rootEl, <App initialPath={initialPath} />);
} else {
  createRoot(rootEl).render(<App initialPath={initialPath} />);
}

if (testMode) {
  const notice = document.createElement('aside');
  notice.className = 'test-notice';
  notice.textContent = 'מצב בדיקה פעיל בדפדפן הזה. ביקורים ולחיצות אינם נספרים. ';
  const exit = document.createElement('a');
  exit.href = '#eden-live';
  exit.textContent = 'חזרה למדידה רגילה';
  notice.append(exit);
  document.body.prepend(notice);
}
window.addEventListener('hashchange', () => {
  if (modeLink()) location.reload();
});
if (metricsEnabled()) inject({ mode: 'production', beforeSend: safePageview });
