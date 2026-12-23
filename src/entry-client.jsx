import { inject } from '@vercel/analytics';
import { metricsEnabled, safePageview } from './utils/metrics.js';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/assistant/wght.css';
import '@fontsource-variable/heebo/wght.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App.jsx';

const rootEl = document.getElementById('root');
const initialPath = window.location.pathname;

if (rootEl.children.length > 0) {
  hydrateRoot(rootEl, <App initialPath={initialPath} />);
} else {
  createRoot(rootEl).render(<App initialPath={initialPath} />);
}

if (metricsEnabled()) inject({ mode: 'production', beforeSend: safePageview });
