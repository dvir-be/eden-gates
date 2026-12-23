import { ALL_ROUTES } from '../src/seo/routeMeta.js';
import { INDEXNOW_KEY, SITE_URL } from '../src/config/site.js';

const WAIT_FOR_VERCEL = Boolean(process.env.GITHUB_ACTIONS) || process.argv.includes('--wait-for-vercel');
const DRY_RUN = process.argv.includes('--dry-run');
const FETCH_TIMEOUT_MS = 15_000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, options = {}) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
}

async function waitForLiveProductionSha(origin) {
  const targetSha = (process.env.GITHUB_SHA || '').trim();
  if (!targetSha) {
    console.log('Skipping live production SHA wait (no GITHUB_SHA env var).');
    return;
  }

  const metaUrl = `${origin}/build-meta.json`;
  const deadline = Date.now() + 4 * 60 * 1000;
  let attempt = 0;

  while (Date.now() < deadline) {
    attempt += 1;
    try {
      const res = await fetchWithTimeout(`${metaUrl}?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.sha === targetSha) {
          console.log(
            `Confirmed live production build ${targetSha.slice(0, 7)} at ${metaUrl} (attempt ${attempt}).`
          );
          return;
        }
        console.log(
          `Waiting for live production SHA ${targetSha.slice(0, 7)} (attempt ${attempt}, live: ${(data?.sha || 'none').slice(0, 7)})...`
        );
      } else {
        console.log(`Live build-meta HTTP ${res.status} on attempt ${attempt}, retrying...`);
      }
    } catch (err) {
      console.warn(`Live build-meta network error on attempt ${attempt}: ${err.message}`);
    }

    if (Date.now() + 10_000 < deadline) {
      await sleep(10_000);
    } else {
      break;
    }
  }

  throw new Error(
    `Timed out waiting for live production ${metaUrl} to serve commit ${targetSha.slice(0, 7)}`
  );
}

async function verifyLiveKey(keyUrl) {
  const maxAttempts = 6;
  for (let i = 1; i <= maxAttempts; i += 1) {
    try {
      const res = await fetchWithTimeout(`${keyUrl}?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const text = (await res.text()).trim();
        if (text === INDEXNOW_KEY) {
          console.log(`Verified live IndexNow key file at ${keyUrl}`);
          return;
        }
        console.warn(
          `Live key mismatch on attempt ${i}/${maxAttempts} at ${keyUrl} (got "${text.slice(0, 40)}").`
        );
      } else {
        console.log(`Key file HTTP ${res.status} on attempt ${i}/${maxAttempts}.`);
      }
    } catch (err) {
      console.warn(`Key file network error on attempt ${i}/${maxAttempts}: ${err.message}`);
    }

    if (i < maxAttempts) {
      await sleep(8_000);
    }
  }
  throw new Error(`IndexNow key file unreachable or invalid at ${keyUrl}`);
}

async function fetchSitemapUrls(sitemapUrl, expectedOrigin) {
  const res = await fetchWithTimeout(`${sitemapUrl}?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${sitemapUrl}: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const matches = Array.from(xml.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g), (m) => m[1].trim());
  const urls = Array.from(
    new Set(matches.filter((url) => url.startsWith(`${expectedOrigin}/`)))
  );
  if (urls.length === 0) {
    throw new Error(`No canonical URLs found in ${sitemapUrl} matching ${expectedOrigin}/`);
  }
  if (urls.length !== ALL_ROUTES.length || ALL_ROUTES.some(path => !urls.includes(expectedOrigin + path))) {
    throw new Error('Production sitemap differs from the release routes. Skipping notification.');
  }
  return urls;
}

async function main() {
  if (!INDEXNOW_KEY) {
    throw new Error('INDEXNOW_KEY is not configured in src/config/site.js');
  }

  const origin = SITE_URL.replace(/\/+$/, '');
  const host = new URL(origin).host;
  const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
  const sitemapUrl = `${origin}/sitemap.xml`;

  if (WAIT_FOR_VERCEL) {
    await waitForLiveProductionSha(origin);
  }

  await verifyLiveKey(keyLocation);
  const urlList = await fetchSitemapUrls(sitemapUrl, origin);

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList,
  };

  if (DRY_RUN) {
    console.log('DRY RUN payload:', JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetchWithTimeout('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const bodyText = await res.text().catch(() => '');
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow rejected request (HTTP ${res.status}): ${bodyText}`);
  }

  console.log(`IndexNow accepted ${urlList.length} URLs for ${host} (HTTP ${res.status}).`);
  urlList.forEach((u) => console.log(`  - ${u}`));
}

main().catch((err) => {
  console.error('IndexNow notification failed:', err.message);
  process.exit(1);
});
