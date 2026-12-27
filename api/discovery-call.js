// POST /api/discovery-call  -  receives the Discovery Call request form on /scheduling,
// upserts the contact in HighLevel, saves Area of Interest, Preferred Call Time, and
// Areas of Concern, adds a contact note, and applies the "discovery-call" tag so the
// HighLevel workflow "Discovery Call Request" (Contact Tag Added) notifies the VA.
// Required Vercel env vars: HL_PRIVATE_TOKEN, HL_LOCATION_ID
// Optional: HL_API_BASE (defaults to https://services.leadconnectorhq.com)

const HL_BASE = process.env.HL_API_BASE || 'https://services.leadconnectorhq.com';
const ALLOWED_ORIGINS = ['https://idahoregenmed.com', 'https://www.idahoregenmed.com'];
const AREA_OF_INTEREST_FIELD_ID = 'NZGYPAvvHBPtnQzuANy9'; // CHECKBOX contact.more_info
const PREFERRED_CALL_TIME_FIELD_ID = 'NsPgtdve9iDUg8bDvUgn'; // TEXT contact.preferred_call_time
const AREAS_OF_CONCERN_FIELD_ID = 'a9ndZ9hAyhC9u7xJNIQ7'; // LARGE_TEXT contact.areas_of_concern
const ALLOWED_AREAS = ['Joint, Back & Sports Pain', 'Women\'s Health & Menopause', 'Men\'s Health & Testosterone', 'Medical Weight Loss & Metabolism', 'Autoimmune & Chronic Illness', 'Nervous System & Chronic Stress', 'Integrative Cancer Support', 'Longevity & Peak Performance', 'Regenerative Aesthetics & Fat Transfer'];
const DISCOVERY_TAG = 'discovery-call';
const hits = new Map();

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

function normalizeAreas(raw) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (typeof raw === 'string' && raw.trim()) list = raw.split(',');
  const out = [];
  for (const item of list) {
    const v = clean(item, 80);
    if (!v) continue;
    if (!ALLOWED_AREAS.includes(v)) return null;
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

async function applyDiscoveryTag(id, H) {
  // Upsert does not send discovery-call, so a tag found now was already on the contact.
  // Remove it first, then add it again, so Contact Tag Added fires on repeat requests too.
  let hadTag = false;
  try {
    const g = await fetch(HL_BASE + '/contacts/' + id, { headers: H });
    const data = await g.json().catch(() => ({}));
    const tags = (data.contact && Array.isArray(data.contact.tags)) ? data.contact.tags : [];
    hadTag = tags.some(t => String(t).toLowerCase() === DISCOVERY_TAG);
  } catch (e) {
    console.error('discovery tag lookup failed');
  }
  if (hadTag) {
    try {
      const del = await fetch(HL_BASE + '/contacts/' + id + '/tags', {
        method: 'DELETE',
        headers: H,
        body: JSON.stringify({ tags: [DISCOVERY_TAG] })
      });
      if (!del.ok) console.error('discovery tag remove failed', del.status);
    } catch (e) {
      console.error('discovery tag remove failed');
    }
  }
  try {
    const add = await fetch(HL_BASE + '/contacts/' + id + '/tags', {
      method: 'POST',
      headers: H,
      body: JSON.stringify({ tags: [DISCOVERY_TAG] })
    });
    if (!add.ok) console.error('discovery tag add failed', add.status);
  } catch (e) {
    console.error('discovery tag add failed');
  }
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method', message: 'Please send a POST request.' });
  if (!originAllowed(req.headers.origin || '')) return json(res, 403, { ok: false, error: 'origin', message: 'This request is not allowed from that site.' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return json(res, 429, { ok: false, error: 'rate', message: 'Too many attempts. Please wait a few minutes, or call or text 208-370-2380.' });
  hits.set(ip, recent.concat(now));

  const b = await readBody(req);
  // Spam trap: hidden honeypot filled. Pretend success. Do not treat a missing timer as spam,
  // so an empty POST returns a validation error instead of a fake success.
  if (clean(b.website, 100)) return json(res, 200, { ok: true });
  const elapsedRaw = b.elapsedMs !== undefined ? b.elapsedMs : b.elapsed;
  if (elapsedRaw !== undefined && elapsedRaw !== null && elapsedRaw !== '') {
    const elapsed = Number(elapsedRaw) || 0;
    if (elapsed < 2500) return json(res, 200, { ok: true });
  }

  const firstName = clean(b.firstName, 80);
  const lastName = clean(b.lastName, 80);
  const email = clean(b.email, 200).toLowerCase();
  const phoneRaw = clean(b.phone, 40);
  const phone = toE164(phoneRaw);
  const preferredCallTime = clean(b.preferredCallTime, 200);
  const areasOfConcern = clean(b.areasOfConcern, 3000);
  const areasOfInterest = normalizeAreas(b.areasOfInterest);

  if (!firstName) return json(res, 400, { ok: false, error: 'firstName', message: 'Please enter your first name.' });
  if (!lastName) return json(res, 400, { ok: false, error: 'lastName', message: 'Please enter your last name.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: 'email', message: 'Please enter a valid email address.' });
  if (!phoneRaw || !phone) return json(res, 400, { ok: false, error: 'phone', message: 'Please enter a valid 10-digit phone number.' });
  if (areasOfInterest === null) return json(res, 400, { ok: false, error: 'areasOfInterest', message: 'Please choose an area of interest from the list.' });

  const consentRaw = b.smsConsent !== undefined ? b.smsConsent : b.consent;
  const consent = consentRaw === true || consentRaw === 'true' || consentRaw === 'on';

  const when = new Date().toISOString();
  const note = [
    'Source: idahoregenmed.com/scheduling (Discovery Call request form)',
    'Submitted: ' + when,
    'Name: ' + firstName + ' ' + lastName,
    'Email: ' + email,
    'Phone: ' + phone,
    'Area of Interest: ' + (areasOfInterest.length ? areasOfInterest.join(', ') : '(not selected)'),
    'Preferred Call Time: ' + (preferredCallTime || '(not provided)'),
    'Areas of Concern: ' + (areasOfConcern || '(not provided)'),
    'SMS consent: ' + (consent ? 'YES' : 'NO'),
    'Page: ' + clean(b.page, 300),
    'IP: ' + ip
  ].join('\n');

  const tags = ['website'];
  if (consent) tags.push('sms-consent');

  try {
    const token = process.env.HL_PRIVATE_TOKEN;
    const locationId = process.env.HL_LOCATION_ID;
    if (!token || !locationId) return json(res, 503, { ok: false, error: 'not_configured', message: 'The form is not available right now. Please call or text 208-370-2380.' });
    const H = {
      Authorization: 'Bearer ' + token,
      Version: '2021-07-28',
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
    const customFields = [];
    if (areasOfInterest.length) customFields.push({ id: AREA_OF_INTEREST_FIELD_ID, field_value: areasOfInterest });
    if (preferredCallTime) customFields.push({ id: PREFERRED_CALL_TIME_FIELD_ID, field_value: preferredCallTime });
    if (areasOfConcern) customFields.push({ id: AREAS_OF_CONCERN_FIELD_ID, field_value: areasOfConcern });

    const body = {
      locationId,
      firstName,
      lastName,
      email,
      phone,
      tags,
      source: 'Website - Discovery Call',
      country: 'US'
    };
    if (customFields.length) body.customFields = customFields;
    if (!consent) body.dndSettings = { SMS: { status: 'active', message: 'No text consent given on Discovery Call form', code: 'web_form_no_consent' } };

    let r = await fetch(HL_BASE + '/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) });
    let data = await r.json().catch(() => ({}));
    if (!r.ok && r.status >= 400 && r.status < 500 && body.customFields) {
      console.error('HL upsert with custom fields failed', r.status, JSON.stringify(data).slice(0, 300));
      delete body.customFields;
      r = await fetch(HL_BASE + '/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) });
      data = await r.json().catch(() => ({}));
    }
    if (!r.ok) {
      console.error('HL upsert failed', r.status, JSON.stringify(data).slice(0, 300));
      return json(res, 502, { ok: false, error: 'upstream', message: 'We could not send your request. Please call or text 208-370-2380 or email info@idahoregenmed.com.' });
    }
    const id = data.contact && data.contact.id;
    if (id) {
      try {
        await fetch(HL_BASE + '/contacts/' + id + '/notes', { method: 'POST', headers: H, body: JSON.stringify({ body: note }) });
      } catch (e) {
        console.error('note failed');
      }
      await applyDiscoveryTag(id, H);
    }
    return json(res, 200, { ok: true });
  } catch (e) {
    console.error('discovery-call error', e && e.message);
    return json(res, 502, { ok: false, error: 'upstream', message: 'We could not send your request. Please call or text 208-370-2380 or email info@idahoregenmed.com.' });
  }
};
