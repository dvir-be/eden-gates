import test from 'node:test';
import assert from 'node:assert/strict';
import { findGuides, findDestination } from '../src/utils/guideSearch.js';
import { channelFor, metricsEnabled, configureTestMode, countIntent } from '../src/utils/metrics.js';
import { SITE_URL } from '../src/config/site.js';

test('common service searches find a relevant guide and a direct service link', () => {
  for (const [term, slug, topic] of [
    ['דלתות חנייה', 'garage-doors', 'broken-garage-door-spring'],
    ['מחסומי זרוע', 'arm-barriers', 'parking-barrier-building-committee'],
    ['מחסום זרוע חשמלי', 'arm-barriers', 'parking-barrier-building-committee'],
    ['שערי הזזה', 'electric-gates', 'sliding-gate-vs-cantilever-gate'],
    ['חייגן לשער חשמלי', 'motors-and-remotes', 'cellular-gate-opener-guide'],
    ['התקנת מנוע לשער חשמלי', 'motors-and-remotes', 'choosing-electric-gate-motor'],
  ]) {
    assert.equal(findDestination(term)?.path, '/' + slug + '/', term);
    assert.equal(findGuides(term)[0]?.slug, topic, term);
  }
  assert.equal(findDestination('לוחות פיקוד למנועים')?.path, '/motors-and-remotes/');
  assert.equal(findDestination('תיקון שערים חשמליים בירושלים')?.path, '/areas/jerusalem/electric-gates/');
  assert.equal(findDestination('מחסומים חשמליים בדרום')?.path, '/areas/south/');
  assert.equal(findDestination('מעלית'), undefined);
  assert.equal(findDestination(''), undefined);
  assert.equal(findGuides('נפתח לבד')[0].slug, 'gate-opens-by-itself');
});

test('a tagged Maps post is counted without persisting any query values', () => {
  assert.equal(channelFor('', '?utm_source=google&utm_medium=organic&utm_campaign=parking_committee'), 'maps');
  assert.equal(channelFor('', '?utm_source=google&utm_campaign=private'), 'direct');
});

test('test mode excludes contact counts across reloads and can be removed', t => {
  const data = new Map();
  const store = { getItem: key => data.get(key), setItem: (key,v) => data.set(key,v), removeItem: key => data.delete(key) };
  const old = Object.getOwnPropertyDescriptors(globalThis);
  for (const [key,value] of Object.entries({window: {}, location:{origin:SITE_URL,pathname:'/'},navigator:{},document:{referrer:''},fetch: t.mock.fn(async()=>{})})) {
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>{if(old[key])Object.defineProperty(globalThis,key,old[key]);else delete globalThis[key];});
  }
  assert.equal(configureTestMode('#eden-test',store),true);
  assert.equal(configureTestMode('',store),true);
  assert.equal(metricsEnabled(),false);
  countIntent('whatsapp','hero');
  assert.equal(fetch.mock.callCount(),0);
  assert.equal(configureTestMode('#eden-live',store),false);
  assert.equal(data.size,0);
  assert.equal(metricsEnabled(),true);
  countIntent('phone','hero');
  assert.equal(fetch.mock.callCount(),1);
  navigator.doNotTrack='1';
  assert.equal(metricsEnabled(),false);
});
