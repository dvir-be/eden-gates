import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY_PAGES, CITIES, LOCAL_SERVICES, inCity } from '../src/data/cityServices.js';
import { GUIDES } from '../src/data/guides.js';
import { getAreaBySlug } from '../src/data/areas.js';
import { ALL_ROUTES, resolveRoute } from '../src/seo/routeMeta.js';
import { SITE, SITE_URL } from '../src/config/site.js';
import { findDestination } from '../src/utils/guideSearch.js';
import { validCount, safePageview } from '../src/utils/metrics.js';

test('each advertised city has five distinct services in an existing area', () => {
  assert.equal(CITIES.length, 10);
  assert.equal(new Set(CITY_PAGES.map(p => p.service.path)).size, 50);
  for (const city of CITIES) {
    assert(getAreaBySlug(city.region).cities.includes(city.name));
    assert.deepEqual(Object.keys(city.topics).sort(), Object.keys(LOCAL_SERVICES).sort());
  }
  for (const { service, city, base, topic } of CITY_PAGES) {
    const route = resolveRoute(service.path);
    assert.equal(inCity(base.path, city), service);
    assert.equal(route.service, service);
    assert.equal(route.canonical, SITE_URL + service.path);
    assert.equal(ALL_ROUTES.filter(p => p === service.path).length, 1);
    assert.equal(findDestination(service.title)?.path, service.path);
    const schema = route.schemas.find(s => s['@type'] === 'Service');
    assert.deepEqual(schema.areaServed, { '@type': 'City', name: city.name });
    assert.equal(schema.provider.address.addressLocality, SITE.location.cityHebrew);
    assert(GUIDES.some(g => g.slug === topic.guide));
    assert.equal(safePageview({ type: 'pageview', url: service.path + '?name=private' }).url, route.canonical);
    assert(validCount({ method: 'phone', page: service.path, channel: 'google', surface: 'inline' }));
  }
  for (const path of ['/areas/ramat-gan/fault-repairs-and-springs/', '/areas/unknown/garage-doors/']) {
    assert.equal(resolveRoute(path).type, 'not-found');
    assert.equal(safePageview({ type: 'pageview', url: path }), null);
  }
});

test('local answers, examples and checklist choices are distinct even without city names', () => {
  const normalized = value => CITIES.reduce((s, c) => s.replaceAll(c.name, ''), value)
    .replace(/[^א-ת]/g, '');
  for (const key of ['intro', 'q', 'a', 'option']) {
    const texts = CITY_PAGES.map(({ topic }) => normalized(topic[key] || topic.faq[key]));
    assert(texts.every(Boolean));
    assert.equal(new Set(texts).size, CITY_PAGES.length, key);
  }
});

test('Hebrew service searches understand common local names and variants', () => {
  for (const [query, path] of [
    ['שלט לשער בת"א', 'tel-aviv/motors-and-remotes'],
    ['תריס גלילה ביפו', 'tel-aviv/rolling-shutters'],
    ['תיקון שערים בראשל״צ', 'rishon-lezion/electric-gates'],
    ['מחסום בפ"ת', 'petah-tikva/arm-barriers'],
    ['מחסום בפתח תקוה', 'petah-tikva/arm-barriers'],
    ['פתיחת שער מהטלפון ברמת גן', 'ramat-gan/motors-and-remotes'],
    ['החלפת קפיץ לדלת מוסך בבית שמש', 'beit-shemesh/garage-doors'],
    ['תיקון מנוע לתריס בחולון', 'holon/rolling-shutters'],
    ['תיקון שער בנס-ציונה', 'ness-ziona/electric-gates'],
  ]) assert.equal(findDestination(query)?.path, '/areas/' + path + '/', query);
  assert.equal(findDestination('שער במודיעין עילית').path, '/areas/modiin/');
});
