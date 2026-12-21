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

function buildHeadMarkup(meta, site) {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(meta.canonical);
  const safeOgImg = escapeHtmlAttr(meta.ogImage);
  const safeSiteName = escapeHtmlAttr(site.brandName);

  const schemaScripts = (meta.schemas || [])
    .map(
      (schema) =>
        `    <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n');

  const lines = [
    `<title>${safeTitle}</title>`,
    `    <meta name="description" content="${safeDesc}" />`,
  ];
  if (meta.robots) {
    lines.push(`    <meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`);
  }
  if (meta.canonical) {
    lines.push(`    <link rel="canonical" href="${safeCanonical}" />`);
  }
  lines.push(
    `    <meta property="og:locale" content="he_IL" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${safeSiteName}" />`,
    `    <meta property="og:title" content="${safeTitle}" />`,
    `    <meta property="og:description" content="${safeDesc}" />`
  );
  if (meta.canonical) {
    lines.push(`    <meta property="og:url" content="${safeCanonical}" />`);
  }
  lines.push(
    `    <meta property="og:image" content="${safeOgImg}" />`,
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

function buildSitemapXml(routes, siteUrl, todayIso) {
  const urls = routes
    .map((routePath) => {
      const priority =
        routePath === '/' ? '1.0' : routePath.startsWith('/areas/') ? '0.8' : '0.9';
      return [
        '  <url>',
        `    <loc>${siteUrl}${routePath}</loc>`,
        `    <lastmod>${todayIso}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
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
    (g) => `- [${g.title}](${SITE_URL}/guides/#${g.slug}): ${g.directAnswer}`
  ).join('\n');

  return [
    `# ${SITE.brandName} (${SITE.brandEnglish})`,
    '',
    `> ${SITE.tagline}. Owner and lead technician: ${SITE.ownerName}.`,
    '',
    '## Business Details',
    `- Website: ${SITE_URL}/`,
    `- Business Name: ${SITE.brandName} (${SITE.brandEnglish})`,
    `- Owner / Lead Technician: ${SITE.ownerName}`,
    `- Phone: ${SITE.phoneDisplay} (${SITE.phoneE164})`,
    `- WhatsApp: ${SITE.whatsappBaseUrl}`,
    `- Headquarters Address: ${SITE.location.fullAddressHebrew} (${SITE.location.fullAddressEnglish})`,
    `- Coordinates: ${SITE.location.lat}, ${SITE.location.lng} (Plus Code: ${SITE.location.plusCode})`,
    `- Google Maps: ${SITE.location.googleMapsUrl}`,
    `- Waze: ${SITE.location.wazeUrl}`,
    `- Service Area: Nationwide across Israel (פריסה ארצית), anchored in Modiin-Maccabim-Reut`,
    `- Working Hours: Sun-Thu 07:00-20:00, Fri 07:00-14:00, Closed Saturday (Shabbat observant / עסק שומר שבת)`,
    '',
    '## Core and Secondary Services',
    serviceLines,
    '',
    '## Nationwide Regional Coverage',
    areaLines,
    '',
    '## Technical Guides and Common Faults',
    `- [All Technical Guides](${SITE_URL}/guides/): Answer-first troubleshooting and selection guides for garage doors, electric gate motors, and safety photocells.`,
    guideLines,
    '',
    '## Canonical Sitemap',
    `- ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

async function main() {
  const templatePath = path.join(BUILD_DIR, 'index.html');
  const template = await fs.readFile(templatePath, 'utf-8');

  const serverEntryUrl = pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href;
  const serverModule = await import(serverEntryUrl);
  const { renderRoute, ALL_ROUTES, SITE, SITE_URL, SERVICES, AREAS, GUIDES } = serverModule;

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

  const todayIso = new Date().toISOString().slice(0, 10);
  const sitemapXml = buildSitemapXml(ALL_ROUTES, SITE_URL, todayIso);
  const robotsTxt = buildRobotsTxt(SITE_URL);
  const llmsTxt = buildLlmsTxt({ SITE, SITE_URL, SERVICES, AREAS, GUIDES });

  await fs.writeFile(path.join(BUILD_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  await fs.writeFile(path.join(BUILD_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  await fs.writeFile(path.join(BUILD_DIR, 'llms.txt'), llmsTxt, 'utf-8');

  // Keep public/robots.txt and public/llms.txt synced in source control as well
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8');

  await fs.rm(SSR_DIR, { recursive: true, force: true });

  console.log(`Prerendered ${ALL_ROUTES.length} static routes + sitemap.xml + robots.txt + llms.txt.`);
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
