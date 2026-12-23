import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { SITE_URL } from '../src/config/site.js';
import { validCount } from '../src/utils/metrics.js';

const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jerusalem' });
const response = (status) => new Response(null, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
});

async function increment(data, db, now) {
  const day = dayFormat.format(now);
  const file = 'counts/' + day.slice(0, 7) + '.json';
  for (let attempt = 0; attempt < 3; attempt++) {
    const existing = await db.get(file, { access: 'private', useCache: false });
    const totals = existing ? await new Response(existing.stream).json() : {};
    // The deployment check initializes an empty month without creating a conversion.
    if (!data && existing) return;
    if (data) {
      const key = [day, data.page, data.method, data.surface, data.channel].join('|');
      totals[key] = (totals[key] || 0) + 1;
    }
    try {
      await db.put(file, JSON.stringify(totals, null, 2), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false,
        allowOverwrite: !!existing, ...(existing ? { ifMatch: existing.blob.etag } : {}),
      });
      return;
    } catch (err) {
      if (attempt === 2 || (existing && !(err instanceof BlobPreconditionFailedError))) throw err;
    }
  }
}

export async function handle(request, db, now) {
  if (request.method !== 'POST') return response(405);
  const h = request.headers;
  if (h.get('origin') !== SITE_URL || h.get('sec-fetch-site') !== 'same-origin') return response(403);
  if (h.get('content-type') !== 'application/json' || Number(h.get('content-length')) > 300) return response(400);
  const data = await request.json().catch(() => null);
  const check = data?.check === true && Object.keys(data).length === 1;
  if (!check && !validCount(data)) return response(400);
  try {
    await increment(check ? null : data, db, now);
    return response(204);
  } catch {
    console.error('Contact counter unavailable');
    return response(503);
  }
}

export default {
  fetch(request) {
    if (process.env.VERCEL_ENV !== 'production') return response(404);
    return handle(request, { get, put }, new Date());
  },
};
