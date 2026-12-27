// POST /api/waitlist  -  receives the book waitlist form on /book and upserts the contact in HighLevel.
// Tags: "book-waitlist", "website" (+ "sms-consent" when the consent box is checked).
// Deliberately does NOT add the "contact-form" tag, so waitlist signups do not trigger the
// VA patient-inquiry workflow that the contact form uses.
// Required Vercel env vars: HL_PRIVATE_TOKEN, HL_LOCATION_ID
// Optional: HL_API_BASE (defaults to https://services.leadconnectorhq.com)

const HL_BASE = process.env.HL_API_BASE || 'https://services.leadconnectorhq.com';
const ALLOWED_ORIGINS = ['https://idahoregenmed.com', 'https://www.idahoregenmed.com'];
const hits = new Map(); // best-effort per-instance rate limit

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const json = (res, code, body) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

function toE164(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d[0] === '1') return '+' + d;
  return null;
}

function originAllowed(origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  try {
    const host = new URL(origin).hostname;
    return /\.vercel\.app$/.test(host) || host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let s = '';
  for await (const c of req) { s += c; if (s.length > 20000) break; }
  try { return JSON.parse(s || '{}'); } catch { return {}; }
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method' });
  if (!originAllowed(req.headers.origin || '')) return json(res, 403, { ok: false, error: 'origin' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return json(res, 429, { ok: false, error: 'rate' });
  hits.set(ip, recent.concat(now));

  const b = await readBody(req);
  // Spam trap: hidden honeypot filled. Pretend success.
  if (clean(b.website, 100)) return json(res, 200, { ok: true });

  const firstName = clean(b.firstName, 80);
  const lastName = clean(b.lastName, 80);
  const email = clean(b.email, 200).toLowerCase();
  const phoneRaw = clean(b.phone, 40);
  const phone = toE164(phoneRaw);

  if (!firstName) return json(res, 400, { ok: false, error: 'firstName' });
  if (!lastName) return json(res, 400, { ok: false, error: 'lastName' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: 'email' });
  if (phoneRaw && !phone) return json(res, 400, { ok: false, error: 'phone' });

  // Spam trap: submitted faster than a human could. Pretend success.
  const elapsed = Number(b.elapsedMs !== undefined ? b.elapsedMs : b.elapsed) || 0;
  if (elapsed < 2500) return json(res, 200, { ok: true });

  const consentRaw = b.smsConsent !== undefined ? b.smsConsent : b.consent;
  const consent = consentRaw === true || consentRaw === 'true' || consentRaw === 'on';

  const u = b.utm && typeof b.utm === 'object' ? b.utm : {};
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(k => {
    const v = clean(u[k], 150);
    if (v) utm[k] = v;
  });
  const when = new Date().toISOString();
  const consentText = 'I agree to receive text messages and emails from Idaho Regenerative Medicine about the book waitlist. Message and data rates may apply. Reply STOP to opt out.';
  const note = [
    'Book waitlist signup from /book',
    'Submitted: ' + when,
    'Name: ' + firstName + ' ' + lastName,
    'Email: ' + email,
    'Phone: ' + (phone || '(not provided)'),
    '',
    'Text/email consent box checked: ' + (consent ? 'YES' : 'NO'),
    'Consent text shown: "' + consentText + '"',
    'Page: ' + clean(b.page, 300),
    'Referrer: ' + clean(b.referrer, 300),
    'UTM: ' + (Object.keys(utm).length ? Object.entries(utm).map(([k, v]) => k + '=' + v).join(', ') : '(none)'),
    'IP: ' + ip
  ].join('\n');

  const tags = ['book-waitlist', 'website'];
  if (consent) tags.push('sms-consent');
  if (utm.utm_source) tags.push('src:' + utm.utm_source);
  if (utm.utm_medium) tags.push('medium:' + utm.utm_medium);
  if (utm.utm_campaign) tags.push('campaign:' + utm.utm_campaign);

  try {
    const token = process.env.HL_PRIVATE_TOKEN;
    const locationId = process.env.HL_LOCATION_ID;
    if (!token || !locationId) return json(res, 503, { ok: false, error: 'not_configured' });
    const H = {
      Authorization: 'Bearer ' + token,
      Version: '2021-07-28',
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
    const body = { locationId, firstName, lastName, email, tags, source: 'Book waitlist /book', country: 'US' };
    if (phone) body.phone = phone;
    if (!consent && phone) body.dndSettings = { SMS: { status: 'active', message: 'No text consent given on book waitlist form', code: 'web_form_no_consent' } };

    const r = await fetch(HL_BASE + '/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('HL upsert failed', r.status, JSON.stringify(data).slice(0, 300));
      return json(res, 502, { ok: false, error: 'upstream' });
    }
    const id = data.contact && data.contact.id;
    if (id) {
      try {
        await fetch(HL_BASE + '/contacts/' + id + '/notes', { method: 'POST', headers: H, body: JSON.stringify({ body: note }) });
      } catch (e) {
        console.error('note failed');
      }
    }
    return json(res, 200, { ok: true });
  } catch (e) {
    console.error('waitlist error', e && e.message);
    return json(res, 502, { ok: false, error: 'upstream' });
  }
};
