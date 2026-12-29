// POST /api/vitalism-lead  -  receives The Vitalism Club "Personalized Membership Finder" lead
// from idahoregenmed.com/the-vitalism-club and from the standalone site https://the-vitalism-club.vercel.app,
// and upserts the contact in HighLevel (same HighLevel connection as api/quiz.js).
// Saves first name, email, and state on the contact. Full finder details go in a contact note:
// first name, email, state, primary goal, age confirmation, readiness confirmation, result shown, source page.
// Tags: "vitalism-club-lead", one goal tag (vitalism-goal-vip | vitalism-goal-hormones | vitalism-goal-glp1 |
// vitalism-goal-combo), and one path tag (vitalism-path-vip | vitalism-path-hormones | vitalism-path-glp1 |
// vitalism-path-combo | vitalism-path-out-of-state-priority).
// Anyone who selects under 18 is not saved. Honeypot submissions are ignored.
// Deliberately does NOT add "quiz-body-telling-you", "discovery-call", or "contact-form", and does not
// create or enable any workflow or email.
// CORS: only https://the-vitalism-club.vercel.app, https://idahoregenmed.com, https://www.idahoregenmed.com.
// Required Vercel env vars: HL_PRIVATE_TOKEN, HL_LOCATION_ID
// Optional: HL_API_BASE (defaults to https://services.leadconnectorhq.com)

const HL_BASE = process.env.HL_API_BASE || 'https://services.leadconnectorhq.com';
const ALLOWED_ORIGINS = ['https://the-vitalism-club.vercel.app', 'https://idahoregenmed.com', 'https://www.idahoregenmed.com'];
const hits = new Map(); // best-effort per-instance rate limit

const GOALS = {
  vip: { label: 'VIP Membership Only', tag: 'vitalism-goal-vip' },
  hormones: { label: 'Hormone Optimization', tag: 'vitalism-goal-hormones' },
  glp1: { label: 'GLP-1 Metabolic Support', tag: 'vitalism-goal-glp1' },
  both: { label: 'Both (Hormone Optimization plus GLP-1 support)', tag: 'vitalism-goal-combo' }
};
const CLINICAL_STATES = ['ID', 'WA'];
const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska',
  NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina',
  ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', OTHER: 'Outside the United States'
};
const OUTCOMES = {
  vip: { tag: 'vitalism-path-vip', shown: 'The VIP Membership is your ideal path' },
  hormones: { tag: 'vitalism-path-hormones', shown: 'Clinical Add-On options with Hormone Optimization highlighted' },
  glp1: { tag: 'vitalism-path-glp1', shown: 'Clinical Add-On options with GLP-1 Semaglutide and GLP-1 Tirzepatide highlighted' },
  combo: { tag: 'vitalism-path-combo', shown: 'Clinical Add-On options with the Hormone + GLP-1 combinations highlighted' },
  'out-of-state-priority': { tag: 'vitalism-path-out-of-state-priority', shown: 'Begin with the VIP Membership (priority notification as clinical licensure expands)' }
};

// Same outcome logic as the finder script.
function expectedOutcome(goal, state) {
  if (goal === 'vip') return 'vip';
  if (!CLINICAL_STATES.includes(state)) return 'out-of-state-priority';
  if (goal === 'hormones') return 'hormones';
  if (goal === 'glp1') return 'glp1';
  return 'combo';
}

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function cors(req, res) {
  const origin = req.headers.origin || '';
  res.setHeader('Vary', 'Origin');
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
}

const json = (res, code, body) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body || '{}'); } catch { return {}; } }
  let s = '';
  for await (const c of req) { s += c; if (s.length > 20000) break; }
  try { return JSON.parse(s || '{}'); } catch { return {}; }
}

module.exports = async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method' });
  const origin = req.headers.origin || '';
  if (origin && !ALLOWED_ORIGINS.includes(origin)) return json(res, 403, { ok: false, error: 'origin' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 8) return json(res, 429, { ok: false, error: 'rate' });
  hits.set(ip, recent.concat(now));

  const b = await readBody(req);
  // Spam trap: hidden honeypot filled. Pretend success, save nothing.
  if (clean(b.website, 100)) return json(res, 200, { ok: true, saved: false });

  // Adults only. Anyone who selected under 18 (or did not confirm 18+) is not saved.
  const age = clean(b.age, 10);
  if (age !== 'yes') return json(res, 200, { ok: true, saved: false });

  const firstName = clean(b.firstName, 80);
  const email = clean(b.email, 200).toLowerCase();
  const state = clean(b.state, 10).toUpperCase();
  const goal = clean(b.goal, 20);
  const readiness = b.readiness === true || b.readiness === 'yes' || b.readiness === 'true';

  if (!firstName) return json(res, 400, { ok: false, error: 'firstName' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: 'email' });
  if (!Object.prototype.hasOwnProperty.call(STATE_NAMES, state)) return json(res, 400, { ok: false, error: 'state' });
  if (!Object.prototype.hasOwnProperty.call(GOALS, goal)) return json(res, 400, { ok: false, error: 'goal' });

  // Spam trap: submitted faster than a person could finish the finder. Pretend success.
  const elapsed = Number(b.elapsedMs) || 0;
  if (elapsed && elapsed < 2500) return json(res, 200, { ok: true, saved: false });

  const outcome = expectedOutcome(goal, state);
  const stateName = STATE_NAMES[state];
  const page = clean(b.page, 300);
  const sourceSite = /the-vitalism-club\.vercel\.app/.test(page) ? 'Standalone site (the-vitalism-club.vercel.app)'
    : /idahoregenmed\.com/.test(page) ? 'Idaho Regenerative Medicine (idahoregenmed.com/the-vitalism-club)'
    : (origin === 'https://the-vitalism-club.vercel.app' ? 'Standalone site (the-vitalism-club.vercel.app)' : 'Idaho Regenerative Medicine');

  const note = [
    'The Vitalism Club: Personalized Membership Finder',
    'Submitted: ' + new Date().toISOString(),
    'First name: ' + firstName,
    'Email: ' + email,
    'State: ' + stateName + (state !== 'OTHER' ? ' (' + state + ')' : ''),
    'Primary goal: ' + GOALS[goal].label,
    'Age confirmation: I am 18 or older',
    'Readiness confirmation: ' + (readiness ? 'Checked: understands any Clinical Add-On begins with lab work and a review by Dr. Walton, and prescriptions are provided only when clinically appropriate.' : 'Not checked'),
    'Result shown: ' + OUTCOMES[outcome].shown,
    'Came from: ' + sourceSite,
    'Page: ' + (page || '(not provided)'),
    'Referrer: ' + (clean(b.referrer, 300) || '(none)'),
    'IP: ' + ip
  ].join('\n');

  const tags = ['vitalism-club-lead', GOALS[goal].tag, OUTCOMES[outcome].tag];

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
      locationId, firstName, email, tags,
      state: state === 'OTHER' ? stateName : state,
      source: 'Vitalism Club Membership Finder',
      country: state === 'OTHER' ? undefined : 'US'
    };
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
    return json(res, 200, { ok: true, saved: true });
  } catch (e) {
    console.error('vitalism lead error', e && e.message);
    return json(res, 502, { ok: false, error: 'upstream' });
  }
};
