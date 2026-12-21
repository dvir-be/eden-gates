import { createRoot, hydrateRoot } from 'react-dom/client';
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
