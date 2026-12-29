import { strict as assert } from 'node:assert';
import { readFileSync, statSync } from 'node:fs';
import { parse } from 'parse5';
import { ALL_ROUTES, resolveRoute } from '../src/seo/routeMeta.js';
import { revisions } from '../src/seo/content-revisions.js';
import { SITE, SITE_URL, INDEXNOW_KEY } from '../src/config/site.js';
import { inCity, LOCAL_SERVICES } from '../src/data/cityServices.js';
import { GUIDES } from '../src/data/guides.js';

const read = path => readFileSync('build' + path, 'utf8');
const sitemap = read('/sitemap.xml');
const feed = read('/feed.xml');
const docs = ['/llms.txt', '/llms-full.txt'].map(read);
const titles = new Set(), descriptions = new Set(), pages = new Map();
const files = new Set();
const asset = path => {
  assert(path.startsWith('/') && statSync('build' + path).size > 0, path);
  files.add(path);
};
function flatten(node) {
  return [node, ...(node.childNodes || []).flatMap(flatten)];
}
function content(node) {
  return flatten(node).map(n => n.value || '').join('').replace(/\s+/g, ' ').trim();
}
function attr(node, name) {
  return node.attrs?.find(a => a.name === name)?.value;
}
const routes = ALL_ROUTES.slice().sort();
const reviewedHosts = new Set([
  'www.sii.org.il', 'www.gov.il', 'www.hse.gov.uk', 'www.niceforyou.com',
  'www.clopaydoor.com', 'www.geniecompany.com', 'store.geniecompany.com',
]);
const normalize = value => value.normalize('NFKD').replace(/[^א-תa-z0-9]/gi, '').toLowerCase();
for (const key of ['title', 'slug', 'shortTitle', 'directAnswer']) {
  const values = GUIDES.map(g => normalize(g[key]));
  assert(values.every(Boolean) && new Set(values).size === values.length, 'Missing or duplicate guide '+key);
}
for (const doc of docs) {
  for (const fact of [SITE.description, SITE.phoneDisplay, SITE.phoneE164, SITE.location.fullAddressHebrew,
    SITE.serviceAreaHeadline, SITE_URL + '/#business-details']) assert(doc.includes(fact), 'Missing business detail '+fact);
}
assert.deepEqual(Object.keys(revisions).sort(), routes);
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]).sort(), routes.map(p => SITE_URL+p));
assert.equal(read('/'+INDEXNOW_KEY+'.txt').trim(), INDEXNOW_KEY);
assert.match(read('/404.html'), /name="robots" content="noindex/);
assert(read('/robots.txt').includes('Sitemap: '+SITE_URL+'/sitemap.xml'));
for (const [, url] of sitemap.matchAll(/<image:loc>(.*?)<\/image:loc>/g)) asset(new URL(url).pathname);
assert.equal(feed.match(/<item>/g)?.length, GUIDES.length);
let total = 0;
for (const path of routes) {
  const html = read(path+'index.html');
  const dom = flatten(parse(html));
  const nodes = tag => dom.filter(n => n.tagName === tag);
  const route = resolveRoute(path);
  const url = SITE_URL + path;
  const text = content(nodes('main')[0]);
  const meta = key => attr(nodes('meta').find(n => [attr(n,'property'),attr(n,'name')].includes(key)), 'content');
  const links = nodes('a').map(n => attr(n,'href'));
  const ids = dom.map(n => attr(n,'id')).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length, path+' duplicate id');
  assert.equal(nodes('h1').length, 1, path);
  assert(content(nodes('h1')[0]) && text.length > 180, path);
  const title = content(nodes('title')[0]), description = meta('description');
  assert(title && description && !titles.has(title) && !descriptions.has(description), path);
  titles.add(title);
  descriptions.add(description);
  assert.equal(title, route.title);
  assert.equal(meta('og:title'), title);
  assert.equal(meta('og:description'), description);
  assert.equal(meta('og:url'), url);
  assert.equal(meta('og:type'), route.guide ? 'article' : 'website');
  asset(new URL(meta('og:image')).pathname);
  assert.equal(attr(nodes('link').find(n => attr(n,'rel') === 'canonical'),'href'), url);
  assert.match(meta('robots'), /^index,/);
  const date = revisions[path];
  assert.equal(new Date(date).toISOString().slice(0,10), date);
  assert(date <= new Date().toISOString().slice(0,10));
  assert(sitemap.includes('<loc>'+url+'</loc>\n    <lastmod>'+date+'</lastmod>'));
  for (const doc of docs) assert(doc.includes(url), path+' missing in knowledge file');
  for (const img of nodes('img')) {
    asset(attr(img,'src'));
    assert(attr(img,'alt') && +attr(img,'width') && +attr(img,'height'));
    for (const f of attr(img,'srcset').split(', ')) asset(f.split(' ')[0]);
  }
  for (const n of nodes('link').filter(n=>['preload','stylesheet','icon'].includes(attr(n,'rel')))) asset(attr(n,'href'));
  const schemas = nodes('script').filter(s => attr(s,'type') === 'application/ld+json').map(s => JSON.parse(content(s)));
  assert.deepEqual(schemas,route.schemas,path);
  for(const schema of schemas) {
    if (schema['@type'] === 'CollectionPage' && route.type === 'guides') {
      const listed = schema.mainEntity.itemListElement;
      assert.deepEqual(listed.map(item => item.url), GUIDES.map(g => SITE_URL + g.path));
      assert(listed.every(item => links.includes(new URL(item.url).pathname) && text.includes(item.name)));
    }
    if (schema['@type'] === 'FAQPage') for (const q of schema.mainEntity) {
      assert(text.includes(q.name) && text.includes(q.acceptedAnswer.text), path+' hidden FAQ');
    }
    if (schema['@type'] === 'BreadcrumbList') assert.equal(schema.itemListElement.at(-1).item,url);
  }
  assert(ids.includes('business-details') && content(nodes('footer').at(-1)).includes(SITE.description), path);
  for (const link of nodes('a').filter(n => attr(n, 'class') === 'city-tag' && attr(n, 'aria-label'))) {
    assert(attr(link, 'aria-label').startsWith(content(link)), path + ' city link label');
  }
  const contact = content(dom.find(n => attr(n, 'id') === 'business-details'));
  const serviceLabel = route.local ? 'שירות ב' + route.local.city.name
    : route.area ? 'שירות ' + route.area.inLabel : SITE.serviceAreaHeadline;
  assert(contact.includes(serviceLabel), path + ' missing coverage in contact panel');
  assert(nodes('details').some(n => content(n).includes(SITE.location.fullAddressHebrew)),
    path + ' missing business address in directions');
  assert(!/יוצא(?:ים)? מ(?:מודיעין|רחוב הסתת|ישפרו)|שירות ממודיעין|הגעה ממודיעין/.test(html),
    path + ' unexpected departure point in service copy');
  if (route.local) {
    const { city, topic, base } = route.local;
    assert.equal(content(nodes('h1')[0]), route.service.title);
    for (const part of [topic.intro, topic.option, city.note, topic.faq.q, topic.faq.a]) {
      assert(text.includes(part), path + ' missing local content');
    }
    for (const slug of Object.keys(LOCAL_SERVICES)) {
      const destination = inCity('/' + slug + '/', city);
      assert(links.includes(destination.path), path + ' missing city navigation');
    }
    assert(links.includes(base.path) && links.includes('/guides/' + topic.guide + '/'));
    const cityInput = nodes('input').find(n => attr(n, 'id') === 'contact-city');
    assert.equal(attr(cityInput, 'value'), city.name);
    for (const href of links.filter(h => h.startsWith(SITE.whatsappBaseUrl))) {
      const message = new URL(href).searchParams.get('text');
      assert(message.includes(route.service.shortTitle), path + ' missing service in contact link');
      assert.equal(message.split(city.name).length, 2, path + ' missing or repeated city');
    }
  }
  if (route.type === 'home') {
    const business = schemas.find(s => s['@id'] === SITE_URL + '/#business');
    assert.equal(business.name, SITE.brandName);
    assert.equal(business.description, SITE.description);
    assert.equal(business.telephone, SITE.phoneE164);
  }
  if (route.guide) {
    const g = route.guide;
    const body = flatten(nodes('article')[0]);
    const paragraphs = body.filter(node => node.tagName === 'p');
    assert.equal(content(paragraphs[0]), g.directAnswer, path+' opening');
    assert(g.directAnswer.length <= 220 && g.rows.length >= 2, path+' summary and comparison rows');
    const bodyLinks = body.filter(node => node.tagName === 'a').map(node => attr(node,'href'));
    const destinations = [g.relatedServicePath, '/guides/'+g.next+'/', '/guides/'+g.related+'/'];
    assert.equal(new Set(destinations).size, 3, path+' repeated links');
    for (const target of destinations) {
      assert(target !== path && bodyLinks.includes(target), path+' missing contextual link '+target);
    }
    assert(g.sources.length && new Set(g.sources.map(([,src])=>src)).size === g.sources.length, path+' sources');
    for (const [label,src] of g.sources) {
      const source = new URL(src);
      assert(source.protocol === 'https:' && reviewedHosts.has(source.hostname), path+' unreviewed source '+src);
      assert(label.trim() && source.pathname !== '/' && bodyLinks.includes(src) && docs[1].includes(src), path+' missing citation '+src);
    }
    const article = schemas.find(s => s['@type'] === 'Article');
    for (const stamp of [article.dateModified, article.datePublished]) {
      assert.match(stamp, /T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
      assert(Number.isFinite(Date.parse(stamp)));
    }
    assert.equal(article.dateModified.slice(0,10),date);
    assert(Date.parse(article.datePublished) <= Date.parse(article.dateModified));
    const published = new Date(article.datePublished).toUTCString();
    assert(feed.includes('<guid>'+url+'</guid><pubDate>'+published+'</pubDate>'));
    for (const org of [article.author,article.publisher]) assert.equal(org.image,SITE.ogImage);
    assert.equal(article.about.url, SITE_URL + g.relatedServicePath);
    assert.equal(article.isPartOf.url, SITE_URL + '/guides/');
    assert.deepEqual(article.citation, g.sources.map(([,src])=>src));
    assert(links.some(l => new URL(l,url).searchParams.get('text') === route.guide.message));
  }
  assert(links.includes(SITE.phoneHref) && links.some(l=>l.startsWith(SITE.whatsappBaseUrl)));
  assert(links.includes(SITE.location.googleMapsUrl) && links.includes(SITE.location.wazeUrl));
  assert(!/העבירו יד מול|משכו בחבל השחרור האדום רק|שחררו ידנית עם|צלמו סרטון קצר של 5|עדן בניטה/.test(text));
  const internal = [];
  for (const link of links) {
    const target = new URL(link,url);
    if(target.protocol === 'tel:') assert.equal(link,SITE.phoneHref);
    if(target.hostname === 'wa.me') assert.equal(target.origin+target.pathname,SITE.whatsappBaseUrl);
    if(target.origin === SITE_URL) internal.push(target);
  }
  pages.set(path,{ internal, ids });
}
const connected = new Set(['/']);
for (const path of connected) {
  for (const {pathname,hash} of pages.get(path).internal) {
    total++;
    assert(pages.has(pathname), path+' links to '+pathname);
    if(hash) assert(pages.get(pathname).ids.includes(decodeURIComponent(hash.slice(1))), path+' '+hash);
    connected.add(pathname);
  }
}
assert.equal(connected.size,routes.length);
for(const g of GUIDES) {
  assert(pages.get('/guides/').ids.includes(g.slug));
  assert(pages.get(g.relatedServicePath).internal.some(u => u.pathname===g.path));
}
console.log(`Verified ${pages.size} pages, ${total} internal links, ${files.size} assets, ${GUIDES.length} articles and feed entries.`);
