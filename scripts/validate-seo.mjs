import { strict as assert } from 'node:assert';
import { readFileSync, statSync } from 'node:fs';
import { parse } from 'parse5';
import { ALL_ROUTES, resolveRoute } from '../src/seo/routeMeta.js';
import { revisions } from '../src/seo/content-revisions.js';
import { SITE, SITE_URL, INDEXNOW_KEY } from '../src/config/site.js';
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
  if (route.guide) {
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
    assert(links.includes(route.guide.relatedServicePath) && links.includes('/guides/'+route.guide.next+'/'));
    assert(links.some(l => new URL(l,url).searchParams.get('text') === route.guide.message));
    for(const [,src] of route.guide.sources) assert(links.includes(src));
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
