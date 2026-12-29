// POST /api/quiz  -  receives the "What's Your Body Telling You?" quiz lead on /quiz and
// upserts the contact in HighLevel.
// Tags: "quiz-body-telling-you", "website", plus one result tag such as "quiz-result-womens-health"
// (and "quiz-secondary-<result>" when the quiz suggests a second path).
// Only first name, email, and the result path are received. Individual quiz answers are never sent.
// Deliberately does NOT add "contact-form" or "discovery-call", so quiz leads do not trigger those workflows.
// Required Vercel env vars: HL_PRIVATE_TOKEN, HL_LOCATION_ID
// Optional: HL_API_BASE (defaults to https://services.leadconnectorhq.com)

const HL_BASE = process.env.HL_API_BASE || 'https://services.leadconnectorhq.com';
const ALLOWED_ORIGINS = ['https://idahoregenmed.com', 'https://www.idahoregenmed.com'];
const hits = new Map(); // best-effort per-instance rate limit

const RESULTS = {
  pain: { name: 'Joint, Back & Sports Pain', path: '/persistent-pain-patterns', tag: 'quiz-result-joint-back-sports-pain', secondaryTag: 'quiz-secondary-joint-back-sports-pain' },
  womens: { name: "Women's Health & Menopause", path: '/womens-health', tag: 'quiz-result-womens-health', secondaryTag: 'quiz-secondary-womens-health' },
  mens: { name: "Men's Health & Testosterone", path: '/mens-health', tag: 'quiz-result-mens-health', secondaryTag: 'quiz-secondary-mens-health' },
  metabolic: { name: 'Medical Weight Loss & Metabolism', path: '/metabolic-health', tag: 'quiz-result-metabolic-health', secondaryTag: 'quiz-secondary-metabolic-health' },
  autoimmune: { name: 'Autoimmune & Chronic Illness', path: '/autoimmune-inflammatory-patterns', tag: 'quiz-result-autoimmune-chronic-illness', secondaryTag: 'quiz-secondary-autoimmune-chronic-illness' },
  nervous: { name: 'Nervous System & Chronic Stress', path: '/stress-nervous-system-dysregulation', tag: 'quiz-result-nervous-system', secondaryTag: 'quiz-secondary-nervous-system' },
  cancer: { name: 'Integrative Cancer Support', path: '/cancer-support', tag: 'quiz-result-cancer-support', secondaryTag: 'quiz-secondary-cancer-support' },
  longevity: { name: 'Longevity & Peak Performance', path: '/longevity-healthspan', tag: 'quiz-result-longevity', secondaryTag: 'quiz-secondary-longevity' },
  aesthetics: { name: 'Regenerative Aesthetics & Fat Transfer', path: '/regenerative-aesthetics', tag: 'quiz-result-regenerative-aesthetics', secondaryTag: 'quiz-secondary-regenerative-aesthetics' }
};

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const json = (res, code, body) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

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
  if (recent.length >= 8) return json(res, 429, { ok: false, error: 'rate' });
  hits.set(ip, recent.concat(now));

  const b = await readBody(req);
  // Spam trap: hidden honeypot filled. Pretend success.
  if (clean(b.website, 100)) return json(res, 200, { ok: true });

  const firstName = clean(b.firstName, 80);
  const email = clean(b.email, 200).toLowerCase();
  const resultKey = clean(b.result, 40);
  const secondaryKey = clean(b.secondary, 40);

  if (!firstName) return json(res, 400, { ok: false, error: 'firstName' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: 'email' });
  if (!Object.prototype.hasOwnProperty.call(RESULTS, resultKey)) return json(res, 400, { ok: false, error: 'result' });
  const secondary = secondaryKey && secondaryKey !== resultKey && Object.prototype.hasOwnProperty.call(RESULTS, secondaryKey) ? secondaryKey : '';

  // Spam trap: submitted faster than a person could finish the quiz. Pretend success.
  const elapsed = Number(b.elapsedMs !== undefined ? b.elapsedMs : b.elapsed) || 0;
  if (elapsed < 2500) return json(res, 200, { ok: true });

  const result = RESULTS[resultKey];
  const u = b.utm && typeof b.utm === 'object' ? b.utm : {};
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(k => {
    const v = clean(u[k], 150);
    if (v) utm[k] = v;
  });
  const consentText = "By continuing, you'll receive your result and related emails from Idaho Regenerative Medicine. You can unsubscribe anytime.";
  const note = [
    'Quiz: "What\'s Your Body Telling You?" on /quiz',
    'Submitted: ' + new Date().toISOString(),
    'Name: ' + firstName,
    'Email: ' + email,
    'Result path: ' + result.name + ' (https://idahoregenmed.com' + result.path + ')',
    'Secondary suggestion: ' + (secondary ? RESULTS[secondary].name + ' (https://idahoregenmed.com' + RESULTS[secondary].path + ')' : '(none)'),
    '',
    'Email consent text shown: "' + consentText + '"',
    'Page: ' + clean(b.page, 300),
    'Referrer: ' + clean(b.referrer, 300),
    'UTM: ' + (Object.keys(utm).length ? Object.entries(utm).map(([k, v]) => k + '=' + v).join(', ') : '(none)'),
    'IP: ' + ip
  ].join('\n');

  const tags = ['quiz-body-telling-you', 'website', result.tag];
  if (secondary) tags.push(RESULTS[secondary].secondaryTag);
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
    const body = { locationId, firstName, email, tags, source: 'Website quiz /quiz', country: 'US' };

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
    console.error('quiz error', e && e.message);
    return json(res, 502, { ok: false, error: 'upstream' });
  }
};
