// POST /api/contact  -  receives the /contact form, upserts the contact in HighLevel,
// saves the message to the "Areas of Concern" custom field, and adds a contact note.
// The email notification to the VA (va@idahoregenmed.com) is sent by a HighLevel workflow
// triggered when the "contact-form" tag is added (configured in HighLevel, not here).
// Required Vercel env vars: HL_PRIVATE_TOKEN, HL_LOCATION_ID
// Optional: HL_API_BASE (defaults to https://services.leadconnectorhq.com)

const HL_BASE = process.env.HL_API_BASE || 'https://services.leadconnectorhq.com';
const ALLOWED_ORIGINS = ['https://idahoregenmed.com', 'https://www.idahoregenmed.com'];
const AREAS_OF_CONCERN_FIELD_ID = 'a9ndZ9hAyhC9u7xJNIQ7'; // HighLevel custom field "Areas of Concern" (LARGE_TEXT)
const hits = new Map(); // best-effort per-instance rate limit

const TOPICS = {
  'General Question': 'topic:general-question',
  'Pain, Injury & Joints': 'topic:pain-injury-joints',
  'Hormones, Energy & Metabolism': 'topic:hormones-energy-metabolism',
  'Complex Chronic Illness': 'topic:complex-chronic-illness',
  'Cancer Support': 'topic:cancer-support',
  'Longevity & Performance': 'topic:longevity-performance',
  'Aesthetics & Body Restoration': 'topic:aesthetics-body-restoration'
};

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
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method' });
  if (!originAllowed(req.headers.origin || '')) return json(res, 403, { ok: false, error: 'origin' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return json(res, 429, { ok: false, error: 'rate' });
  hits.set(ip, recent.concat(now));

  const b = await readBody(req);
  const elapsed = Number(b.elapsedMs !== undefined ? b.elapsedMs : b.elapsed) || 0;
  // Spam traps: hidden honeypot filled, or submitted faster than a human could. Pretend success.
  if (clean(b.website, 100) || elapsed < 2500) return json(res, 200, { ok: true });

  const firstName = clean(b.firstName, 80);
  const lastName = clean(b.lastName, 80);
  const email = clean(b.email, 200).toLowerCase();
  const phoneRaw = clean(b.phone, 40);
  const phone = toE164(phoneRaw);
  const message = clean(b.message, 3000);
  const topicIn = clean(b.topic, 80);
  const topic = TOPICS[topicIn] ? topicIn : '';

  if (!firstName) return json(res, 422, { ok: false, error: 'firstName' });
  if (!lastName) return json(res, 422, { ok: false, error: 'lastName' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 422, { ok: false, error: 'email' });
  if (phoneRaw && !phone) return json(res, 422, { ok: false, error: 'phone' });
  if (!message) return json(res, 422, { ok: false, error: 'message' });

  const consentRaw = b.smsConsent !== undefined ? b.smsConsent : b.consent;
  const consent = consentRaw === true || consentRaw === 'true' || consentRaw === 'on';

  const u = b.utm && typeof b.utm === 'object' ? b.utm : {};
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(k => {
    const v = clean(u[k], 150);
    if (v) utm[k] = v;
  });
  const page = clean(b.page, 300);
  const when = new Date().toISOString();
  const consentText = 'By submitting, you agree to be contacted by Idaho Regenerative Medicine by text or email about your request. Message and data rates may apply. Reply STOP to opt out.';
  const note = [
    'Source: idahoregenmed.com/contact (website contact form)',
    'Submitted: ' + when,
    'Name: ' + firstName + ' ' + lastName,
    'Email: ' + email,
    'Phone: ' + (phone || '(not provided)'),
    'Topic: ' + (topic || '(not selected)'),
    'Message:',
    message,
    '',
    'Text/email consent box checked: ' + (consent ? 'YES' : 'NO'),
    'Consent text shown: "' + consentText + '"',
    'Page: ' + page,
    'Referrer: ' + clean(b.referrer, 300),
    'UTM: ' + (Object.keys(utm).length ? Object.entries(utm).map(([k, v]) => k + '=' + v).join(', ') : '(none)'),
    'IP: ' + ip
  ].join('\n');

  const tags = ['contact-form', 'website'];
  if (topic) tags.push(TOPICS[topic]);
  if (utm.utm_source) tags.push('src:' + utm.utm_source);
  if (utm.utm_medium) tags.push('medium:' + utm.utm_medium);
  if (utm.utm_campaign) tags.push('campaign:' + utm.utm_campaign);
  tags.push(consent ? 'sms-consent' : 'no-sms-consent');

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
    const body = {
      locationId, firstName, lastName, email, tags,
      source: 'Website contact form',
      country: 'US',
      customFields: [{ id: AREAS_OF_CONCERN_FIELD_ID, key: 'contact.areas_of_concern', field_value: (topic ? '[' + topic + '] ' : '') + message }]
    };
    if (phone) body.phone = phone;
    if (!consent && phone) body.dndSettings = { SMS: { status: 'active', message: 'No text consent given on web form', code: 'web_form_no_consent' } };

    let r = await fetch(HL_BASE + '/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) });
    let data = await r.json().catch(() => ({}));
    if (!r.ok && r.status >= 400 && r.status < 500) {
      // Custom field rejected? Retry without it so the message is not lost (it is still saved in the note).
      console.error('HL upsert with custom field failed', r.status, JSON.stringify(data).slice(0, 300));
      delete body.customFields;
      r = await fetch(HL_BASE + '/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) });
      data = await r.json().catch(() => ({}));
    }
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
    console.error('contact error', e && e.message);
    return json(res, 502, { ok: false, error: 'upstream' });
  }
};
