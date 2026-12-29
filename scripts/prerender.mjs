import { CITY_PAGES } from '../src/data/cityServices.js';
import { revisions, guideDates } from '../src/seo/content-revisions.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const BUILD_DIR = path.join(ROOT_DIR, 'build');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildHeadMarkup(meta, site) {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(meta.canonical);
  const safeOgImg = escapeHtmlAttr(meta.ogImage);
  const safeOgImgAlt = escapeHtmlAttr(meta.ogImageAlt || meta.title);
  const safeSiteName = escapeHtmlAttr(site.brandName);
  const robotsValue =
    meta.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemaScripts = (meta.schemas || [])
    .map(
      (schema) =>
        `    <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n');

  const lines = [
    `<title>${safeTitle}</title>`,
    `    <meta name="description" content="${safeDesc}" />`,
    `    <meta name="robots" content="${escapeHtmlAttr(robotsValue)}" />`,
    `    <meta name="geo.region" content="IL-M" />`,
    `    <meta name="geo.placename" content="Modiin-Maccabim-Reut" />`,
    `    <meta name="geo.position" content="${site.location.lat};${site.location.lng}" />`,
  ];
  if (meta.canonical) {
    lines.push(
      `    <link rel="canonical" href="${safeCanonical}" />`,
      `    <link rel="alternate" hreflang="he-IL" href="${safeCanonical}" />`,
      `    <link rel="alternate" hreflang="x-default" href="${safeCanonical}" />`
    );
  }
  lines.push(
    `    <meta property="og:locale" content="he_IL" />`,
    `    <meta property="og:type" content="${meta.type === 'guide' ? 'article' : 'website'}" />`,
    `    <meta property="og:site_name" content="${safeSiteName}" />`,
    `    <meta property="og:title" content="${safeTitle}" />`,
    `    <meta property="og:description" content="${safeDesc}" />`
  );
  if (meta.canonical) {
    lines.push(`    <meta property="og:url" content="${safeCanonical}" />`);
  }
  lines.push(
    `    <meta property="og:image" content="${safeOgImg}" />`,
    `    <meta property="og:image:width" content="${meta.ogImageWidth || 1440}" />`,
    `    <meta property="og:image:height" content="${meta.ogImageHeight || 810}" />`,
    `    <meta property="og:image:alt" content="${safeOgImgAlt}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${safeTitle}" />`,
    `    <meta name="twitter:description" content="${safeDesc}" />`,
    `    <meta name="twitter:image" content="${safeOgImg}" />`
  );
  if (schemaScripts) {
    lines.push(schemaScripts);
  }
  return lines.join('\n');
}

function buildSitemapXml({ routes, siteUrl, SERVICES, AREAS }) {
  const serviceByPath = new Map([...SERVICES, ...CITY_PAGES.map(p => p.service)].map(s => [s.path, s]));
  const areaByPath = new Map(AREAS.map((a) => [a.path, a]));

  const urls = routes
    .map((routePath) => {
      const priority =
        routePath === '/' ? '1.0' : routePath.startsWith('/areas/') ? '0.8' : '0.9';
      const images = [];

      if (routePath === '/') {
        images.push({
          loc: `${siteUrl}/images/hero-garage-door.jpg`,
          title: 'דלת חניה מתרוממת מפנלים חלקים בגוון אנתרציט בבית פרטי מודרני בישראל',
        });
        for (const s of SERVICES) {
          if (s.image !== '/images/hero-garage-door.jpg') {
            images.push({
              loc: `${siteUrl}${s.image}`,
              title: s.imageAlt,
            });
          }
        }
      } else if (serviceByPath.has(routePath)) {
        const s = serviceByPath.get(routePath);
        images.push({
          loc: `${siteUrl}${s.image}`,
          title: s.imageAlt,
        });
      } else if (areaByPath.has(routePath)) {
        const a = areaByPath.get(routePath);
        images.push({
          loc: `${siteUrl}/images/hero-garage-door.jpg`,
          title: `שירות דלתות חניה ושערים חשמליים ${a.inLabel}`,
        });
      }

      const imageXml = images
        .map(
          (img) =>
            [
              '    <image:image>',
              `      <image:loc>${escapeXml(img.loc)}</image:loc>`,
              '    </image:image>',
            ].join('\n')
        )
        .join('\n');

      return [
        '  <url>',
        `    <loc>${escapeXml(`${siteUrl}${routePath}`)}</loc>`,
        `    <lastmod>${revisions[routePath]}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        `    <priority>${priority}</priority>`,
        ...(imageXml ? [imageXml] : []),
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobotsTxt(siteUrl) {
  return [
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

function buildLlmsTxt({ SITE, SITE_URL, SERVICES, AREAS, GUIDES }) {
  const serviceLines = SERVICES.map(
    (s) => `- [${s.title}](${SITE_URL}${s.path}): ${s.directAnswer}`
  ).join('\n');

  const areaLines = AREAS.map(
    (a) => `- [${a.name}](${SITE_URL}${a.path}): ${a.cities.join(', ')}`
  ).join('\n');

  const guideLines = GUIDES.map(
    (g) => `- [${g.title}](${SITE_URL}${g.path}): ${g.directAnswer}`
  ).join('\n');

  return [
    `# ${SITE.brandName} (${SITE.brandEnglish})`,
    '',
    `> ${SITE.description}`,
    '',
    '## Business Details',
    `- Website: ${SITE_URL}/`,
    `- Contact and visiting details: ${SITE_URL}/#business-details`,
    `- ${SITE.serviceAreaHeadline}`,
    `- Full Knowledge File: ${SITE_URL}/llms-full.txt`,
    `- Business Name: ${SITE.brandName} (${SITE.brandEnglish})`,
    `- Owner / Lead Technician: ${SITE.ownerName}`,
    `- Phone: ${SITE.phoneDisplay} (${SITE.phoneE164})`,
    `- WhatsApp: ${SITE.whatsappBaseUrl}`,
    `- Headquarters Address: ${SITE.location.fullAddressHebrew} (${SITE.location.fullAddressEnglish})`,
    `- Coordinates: ${SITE.location.lat}, ${SITE.location.lng} (Plus Code: ${SITE.location.plusCode})`,
    `- Google Maps: ${SITE.location.googleMapsUrl}`,
    `- Waze: ${SITE.location.wazeUrl}`,
    `- Service Area: Nationwide across Israel (פריסה ארצית), anchored in Modiin-Maccabim-Reut`,
    `- Working Hours: ${SITE.hours.summarySegments.join(' | ')}`,
    '',
    '## Core and Secondary Services',
    serviceLines,
    '',
    '## Nationwide Regional Coverage',
    areaLines,
    '',
    '## Services by City',
    ...CITY_PAGES.map(({ service }) => `- [${service.title}](${SITE_URL}${service.path})`),
    '',
    '## Technical Guides and Common Faults',
    `- [All Technical Guides](${SITE_URL}/guides/): Troubleshooting, safety, quotes, access management and installation planning for gates, garage doors, barriers and shutters.`,
    guideLines,
    '',
    '## Canonical Sitemap',
    `- ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

function buildLlmsFullTxt({ SITE, SITE_URL, SERVICES, AREAS, GUIDES, HOME_FAQS }) {
  const sections = [
    `# ${SITE.brandName} (${SITE.brandEnglish}) - Complete Reference`,
    '',
    `> ${SITE.description}`,
    '',
    '## Contact and Location',
    `- Website: ${SITE_URL}/`,
    `- Contact and visiting details: ${SITE_URL}/#business-details`,
    `- ${SITE.serviceAreaHeadline}`,
    `- Phone / WhatsApp: ${SITE.phoneDisplay} (${SITE.phoneE164}) | ${SITE.whatsappBaseUrl}`,
    `- Address: ${SITE.location.fullAddressHebrew} (${SITE.location.fullAddressEnglish})`,
    `- Coordinates: ${SITE.location.lat}, ${SITE.location.lng}`,
    `- Hours: ${SITE.hours.summarySegments.join(' | ')}`,
    '',
    '## Services in Detail',
  ];

  for (const s of SERVICES) {
    sections.push(
      `### ${s.title}`,
      `- URL: ${SITE_URL}${s.path}`,
      `- Summary: ${s.directAnswer}`,
      '- Key capabilities:',
      ...s.highlights.map((h) => `  - ${h}`),
      '- Common faults solved:',
      ...s.faultsSolved.map((f) => `  - ${f.title}: ${f.detail}`),
      '- Safe checks before calling a technician:',
      ...s.troubleshootingSteps.map((step, i) => `  ${i + 1}. ${step}`),
      '- Service FAQs:',
      ...s.faqs.map((f) => `  - Q: ${f.q}\n    A: ${f.a}`),
      ''
    );
  }

  sections.push('## Regional Service Areas Across Israel');
  for (const a of AREAS) {
    sections.push(
      `### ${a.name}`,
      `- URL: ${SITE_URL}${a.path}`,
      `- Coverage: ${a.cities.join(', ')}`,
      `- Overview: ${a.directAnswer}`,
      `- Local notes: ${a.localContext}`,
      ...a.faqs.map((f) => `- Q: ${f.q}\n  A: ${f.a}`),
      ''
    );
  }

  sections.push('## Services by City');
  for (const { city, service, topic } of CITY_PAGES) {
    sections.push(`### ${service.title}`, SITE_URL + service.path, topic.intro, city.note,
      topic.faq.q, topic.faq.a, '');
  }

  sections.push('## Technical Guides');
  for (const g of GUIDES) {
    sections.push(
      `### ${g.title}`,
      `- URL: ${SITE_URL}${g.path}`,
      `- Direct Answer: ${g.directAnswer}`,
      ...g.rows.map(([label, detail]) => `- ${label}: ${detail}`),
      `- Service: ${SITE_URL}${g.relatedServicePath}`,
      ...[g.next, g.related].map(slug => `- Related guide: ${SITE_URL}/guides/${slug}/`),
      ...g.sources.map(([label, url]) => `- [${label}](${url})`),
      ...g.keyPoints.map((pt) => `- ${pt}`),
      ''
    );
  }

  sections.push('## General FAQs');
  for (const faq of HOME_FAQS) {
    sections.push(`- Q: ${faq.q}`, `  A: ${faq.a}`);
  }
  sections.push('');

  return sections.join('\n');
}

async function main() {
  const templatePath = path.join(BUILD_DIR, 'index.html');
  const template = await fs.readFile(templatePath, 'utf-8');

  const serverEntryUrl = pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href;
  const serverModule = await import(serverEntryUrl);
  const {
    renderRoute,
    ALL_ROUTES,
    SITE,
    SITE_URL,
    INDEXNOW_KEY,
    SERVICES,
    AREAS,
    GUIDES,
    HOME_FAQS,
  } = serverModule;

  for (const routePath of ALL_ROUTES) {
    const { html, meta } = renderRoute(routePath);
    const headMarkup = buildHeadMarkup(meta, SITE);
    const fullPage = template
      .replace('<!--app-head-->', () => headMarkup)
      .replace('<!--app-html-->', () => html);

    if (routePath === '/') {
      await fs.writeFile(path.join(BUILD_DIR, 'index.html'), fullPage, 'utf-8');
    } else {
      const cleanRel = routePath.replace(/^\/|\/$/g, '');
      const outDir = path.join(BUILD_DIR, cleanRel);
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), fullPage, 'utf-8');
    }
  }

  // Prerender true 404.html so unknown URLs get real HTTP 404 without hydration mismatch
  const notFound = renderRoute('/404/');
  const notFoundHead = buildHeadMarkup(notFound.meta, SITE);
  const notFoundHtml = template
    .replace('<!--app-head-->', () => notFoundHead)
    .replace('<!--app-html-->', () => notFound.html);
  await fs.writeFile(path.join(BUILD_DIR, '404.html'), notFoundHtml, 'utf-8');

  const sitemapXml = buildSitemapXml({
    routes: ALL_ROUTES,
    siteUrl: SITE_URL,
    SERVICES,
    AREAS,
  });
  const robotsTxt = buildRobotsTxt(SITE_URL);
  const llmsTxt = buildLlmsTxt({ SITE, SITE_URL, SERVICES, AREAS, GUIDES });
  const llmsFullTxt = buildLlmsFullTxt({
    SITE,
    SITE_URL,
    SERVICES,
    AREAS,
    GUIDES,
    HOME_FAQS,
  });

  const items = [...GUIDES].sort((a, b) => Date.parse(guideDates[b.path].published) - Date.parse(guideDates[a.path].published)).map(g => {
    const url = SITE_URL + g.path;
    return `<item><title>${escapeXml(g.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(guideDates[g.path].published).toUTCString()}</pubDate><description>${escapeXml(g.directAnswer)}</description></item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${escapeXml(SITE.brandName)}</title><link>${SITE_URL}/guides/</link><description>מדריכי שערים ודלתות חניה</description><language>he</language>
${items.join('\n')}
</channel></rss>`;
  await fs.writeFile(path.join(BUILD_DIR, 'feed.xml'), feed);
  await fs.writeFile(path.join(BUILD_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  await fs.writeFile(path.join(BUILD_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  await fs.writeFile(path.join(BUILD_DIR, 'llms.txt'), llmsTxt, 'utf-8');
  await fs.writeFile(path.join(BUILD_DIR, 'llms-full.txt'), llmsFullTxt, 'utf-8');

  // Keep public/ SEO, AI briefing, and IndexNow key files synced in source control
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt, 'utf-8');
  if (INDEXNOW_KEY) {
    await fs.writeFile(path.join(BUILD_DIR, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, 'utf-8');
    await fs.writeFile(path.join(PUBLIC_DIR, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, 'utf-8');
  }

  // Write live production build fingerprint so post-deploy IndexNow never races preview deploys
  const buildMeta = {
    sha: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || '',
    builtAt: new Date().toISOString(),
  };
  await fs.writeFile(
    path.join(BUILD_DIR, 'build-meta.json'),
    `${JSON.stringify(buildMeta, null, 2)}\n`,
    'utf-8'
  );

  await fs.rm(SSR_DIR, { recursive: true, force: true });

  console.log(
    `Prerendered ${ALL_ROUTES.length} static routes + image sitemap.xml + robots.txt + llms.txt + llms-full.txt + IndexNow key.`
  );
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
