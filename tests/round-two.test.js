import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlobPreconditionFailedError } from '@vercel/blob';
import { handle } from '../api/interest.js';
import { SITE_URL } from '../src/config/site.js';
import { GUIDES } from '../src/data/guides.js';
import { channelFor, safePageview, surfaceFor, validCount } from '../src/utils/metrics.js';
import { findGuides } from '../src/utils/guideSearch.js';

test('Hebrew queries, spelling, categories and empty states', () => {
  for (const [query, slug] of [
    ['איבדתי את השלט', 'lost-gate-remote'],
    ['שלט לא עובד', 'gate-remote-not-working'],
    ['דלת חנייה עקומה', 'broken-garage-door-spring'],
    ['שַׁעַר נפתח לבד?', 'gate-opens-by-itself'],
    ['לפני התקנת מחסום', 'parking-barrier-building-committee'],
    ['החלפת קפיץ', 'garage-spring-replacement-cost'],
    ['מחיר התקנת שער', 'electric-gate-installation-cost'],
  ]) assert.equal(findGuides(query)[0]?.slug, slug, query);
  assert.equal(findGuides('').length, GUIDES.length);
  assert.equal(findGuides('מעלית').length, 0);
  assert.equal(findGuides('איבדתי', 'תכנון והתקנה').length, 0);
  for (const g of GUIDES) assert(findGuides(g.title, g.category).includes(g));
});

test('only allowlisted pageviews, never free text, fragments or external URLs', () => {
  const url = SITE_URL + '/guides/';
  assert.deepEqual(safePageview({ type: 'pageview', url: url + '?q=secret#secret', other: 'secret' }), { type: 'pageview', url });
  for (const bad of [url+'secret/', 'https://example.org/']) assert.equal(safePageview({ type: 'pageview', url: bad }), null);
  assert.equal(channelFor('https://www.google.com/maps/place/any'), 'maps');
  assert.equal(channelFor('https://www.google.com/search?q=example'), 'google');
  assert.equal(channelFor('https://example.org/secret'), 'other');
  assert.equal(surfaceFor('area_hero_modiin'), 'area');
  assert.equal(surfaceFor('contact_form'), 'form');
});

const now = new Date('2026-12-23T23:00:00Z');
const sample = { method: 'phone', page: '/garage-doors/', surface: 'sticky', channel: 'direct' };
function request(data, origin = SITE_URL) {
  return new Request(SITE_URL + '/api/interest/', { method: 'POST',
    headers: { origin, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' },
    body: JSON.stringify(data) });
}

test('invalid requests cannot be stored or read', async () => {
  for (const data of [null, { ...sample, phone: '123' }, { ...sample, page: '/?secret' },
    { ...sample, method: 'message' }, { ...sample, surface: 'anything' }, { ...sample, channel: 'private' }]) {
    assert.equal(validCount(data), false);
    assert.equal((await handle(request(data), {}, now)).status, 400);
  }
  assert.equal((await handle(request(sample, 'https://example.org'), {}, now)).status, 403);
  assert.equal((await handle(new Request(SITE_URL), {}, now)).status, 405);
});

test('private daily counts by Israel time, conflict retry and zero-count deployment probe', async () => {
  let stored, rev = 0, retry = false;
  const db = {
    async get(path, opts) {
      assert.equal(opts.access, 'private');
      assert.equal(opts.useCache, false);
      return stored ? { stream: new Response(stored).body, blob: { etag: String(rev) } } : null;
    },
    async put(path, value, opts) {
      assert.equal(path, 'counts/2026-12.json');
      assert.equal(opts.access, 'private');
      assert.equal(opts.allowOverwrite, !!stored);
      if (stored) assert.equal(opts.ifMatch, String(rev));
      if (retry) { retry = false; rev++; throw new BlobPreconditionFailedError(); }
      stored = value;
      rev++;
    },
  };
  const record = async input => {
    const res = await handle(request(input), db, now);
    assert.equal(res.status, 204);
    assert.equal(await res.text(), '');
  };
  await record({ check: true });
  assert.deepEqual(JSON.parse(stored), {});
  await record(sample);
  retry = true;
  await record(sample);
  await record({ ...sample, method: 'whatsapp' });
  await record({ check: true });
  assert.deepEqual(JSON.parse(stored), {
    '2026-12-24|/garage-doors/|phone|sticky|direct': 2,
    '2026-12-24|/garage-doors/|whatsapp|sticky|direct': 1,
  });
});
