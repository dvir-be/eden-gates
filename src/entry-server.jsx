import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';
import { ALL_ROUTES, resolveRoute } from './seo/routeMeta.js';
import { INDEXNOW_KEY, SITE, SITE_URL } from './config/site.js';
import { SERVICES } from './data/services.js';
import { AREAS } from './data/areas.js';
import { GUIDES } from './data/guides.js';
import { HOME_FAQS } from './data/homeFaqs.js';

export function renderRoute(urlPath) {
  const meta = resolveRoute(urlPath);
  const html = renderToString(<App initialPath={meta.path} />);
  return { html, meta };
}

export { ALL_ROUTES, INDEXNOW_KEY, SITE, SITE_URL, SERVICES, AREAS, GUIDES, HOME_FAQS };
