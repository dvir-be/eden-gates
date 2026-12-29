import { ALL_ROUTES } from '../seo/routeMeta.js';
import { SITE_URL } from '../config/site.js';

export function safePageview(event) {
  const url = new URL(event.url, SITE_URL);
  if (event.type !== 'pageview' || url.origin !== SITE_URL || !ALL_ROUTES.includes(url.pathname)) return null;
  return { type: 'pageview', url: SITE_URL + url.pathname };
}

// Only finite, public labels can be stored. Never forward an analytics payload or query.
export function validCount(data) {
  return !!data && Object.keys(data).length === 4 &&
    ['phone', 'whatsapp'].includes(data.method) && ALL_ROUTES.includes(data.page) &&
    ['form', 'wizard', 'sticky', 'area', 'guide', 'header', 'footer', 'inline'].includes(data.surface) &&
    ['google', 'maps', 'bing', 'other', 'direct'].includes(data.channel);
}

export function channelFor(referrer, search = '') {
  const params = new URLSearchParams(search);
  if (params.get('utm_source') === 'google' && params.get('utm_medium') === 'organic' &&
      params.get('utm_campaign') === 'parking_committee') return 'maps';
  if (!referrer) return 'direct';
  try {
    const { hostname, pathname } = new URL(referrer);
    if (['maps.google.com', 'maps.app.goo.gl', 'maps.google.co.il'].includes(hostname)) return 'maps';
    if (['google.com', 'www.google.com', 'www.google.co.il', 'google.co.il'].includes(hostname))
      return pathname.startsWith('/maps') ? 'maps' : 'google';
    if (['www.bing.com', 'bing.com'].includes(hostname)) return 'bing';
  } catch { /* Unknown referrers are grouped together. */ }
  return 'other';
}

export function surfaceFor(source) {
  if (['contact_form', 'contact_retry'].includes(source)) return 'form';
  if (['hero_wizard', 'wizard_retry'].includes(source)) return 'wizard';
  if (source === 'mobile_sticky_bar') return 'sticky';
  if (['mobile_drawer', 'header'].includes(source)) return 'header';
  if (source?.startsWith('area_')) return 'area';
  if (['guide', 'footer'].includes(source)) return source;
  return 'inline';
}

let testing = false;
let entryChannel;
const testKey = 'eden.excludeVisits';

export function configureTestMode(hash, storage) {
  try {
    const settings = storage ?? window.localStorage;
    if (hash === '#eden-test') settings.setItem(testKey, '1');
    if (hash === '#eden-live') settings.removeItem(testKey);
    testing = settings.getItem(testKey) === '1';
  } catch {
    testing = hash === '#eden-test';
  }
  entryChannel = channelFor(document.referrer, location.search);
  return testing;
}

export function metricsEnabled() {
  return !testing && typeof window !== 'undefined' && location.origin === SITE_URL &&
    !navigator.globalPrivacyControl && navigator.doNotTrack !== '1' && !navigator.webdriver;
}

export function countIntent(method, source) {
  if (!metricsEnabled()) return;
  const data = { method, surface: surfaceFor(source), page: location.pathname, channel: entryChannel ?? channelFor(document.referrer) };
  if (!validCount(data)) return;
  fetch('/api/interest/', {
    method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' },
    credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
  }).catch(() => {});
}
