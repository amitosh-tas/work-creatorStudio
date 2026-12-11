import { isIP } from 'node:net';
import { purchaseOffers } from '../src/utils/pricing.js';

const eventIdPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const cookiePattern = /^fb\.\d+\.\d{13}\.[\w-]{1,500}$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  const origin = URL.parse(req.headers.origin ?? '');
  if (!origin || !['http:', 'https:'].includes(origin.protocol) || origin.host !== req.headers.host) {
    return res.status(403).end();
  }

  const { eventId, path } = req.body ?? {};
  const userAgent = req.headers['user-agent'];
  if (typeof eventId !== 'string' || !eventIdPattern.test(eventId) ||
      typeof path !== 'string' || !Object.hasOwn(purchaseOffers, path) || !userAgent) {
    return res.status(400).end();
  }

  const datasetId = process.env.VITE_META_DATASET_ID?.trim();
  const accessToken = process.env.META_ACCESS_TOKEN?.trim();
  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();
  if (!/^\d+$/.test(datasetId ?? '') || !accessToken) return res.status(503).end();

  const userData = { client_user_agent: userAgent };
  const ip = req.headers['x-vercel-forwarded-for']?.split(',')[0].trim();
  if (ip && isIP(ip)) userData.client_ip_address = ip;
  const cookies = req.headers.cookie?.split(';').map(cookie => cookie.trim()) ?? [];
  for (const key of ['fbp', 'fbc']) {
    const prefix = `_${key}=`;
    const value = cookies.find(cookie => cookie.startsWith(prefix))?.slice(prefix.length);
    if (value && cookiePattern.test(value)) userData[key] = value;
  }

  const { amount, currency } = purchaseOffers[path];
  const payload = {
    data: [{
      event_name: 'Purchase',
      event_id: eventId,
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'website',
      event_source_url: new URL(path, origin).href,
      user_data: userData,
      custom_data: { value: amount, currency },
    }],
  };
  if (testEventCode) payload.test_event_code = testEventCode;

  try {
    const response = await fetch(`https://graph.facebook.com/v25.0/${datasetId}/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    const result = await response.json();
    if (response.ok && result.events_received === 1) return res.status(204).end();
    console.warn('Meta Purchase rejected', { status: response.status, code: result.error?.code });
  } catch {
    console.warn('Meta Purchase request failed');
  }

  return res.status(502).end();
}
