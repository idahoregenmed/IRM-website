/* Book waitlist form on /book. Posts to /api/waitlist (GoHighLevel tag: book-waitlist). */
(function () {
  var form = document.getElementById('bookWaitlistForm');
  if (!form) return;
  var t0 = Date.now();
  var btn = form.querySelector('[data-bw-submit]');
  var btnLabel = btn.textContent;
  var err = form.querySelector('[data-bw-error]');
  var thanks = document.querySelector('[data-bw-thanks]');
  var fallback = document.querySelector('[data-bw-fallback]');
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var qs = new URLSearchParams(window.location.search);
  var utm = {};
  keys.forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });

  function showErr(m, el) { err.textContent = m; err.hidden = false; if (el) el.focus(); }
  function resetBtn() { btn.disabled = false; btn.textContent = btnLabel; }
  function showFallback() { form.hidden = true; fallback.hidden = false; fallback.focus(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var d = new FormData(form);
    var first = (d.get('firstName') || '').trim();
    var last = (d.get('lastName') || '').trim();
    var email = (d.get('email') || '').trim();
    var phone = (d.get('phone') || '').replace(/\D/g, '');
    if (phone.length === 11 && phone[0] === '1') phone = phone.slice(1);
    if (!first) return showErr('Please enter your first name.', form.elements.firstName);
    if (!last) return showErr('Please enter your last name.', form.elements.lastName);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showErr('Please enter a valid email address.', form.elements.email);
    if (phone && phone.length !== 10) return showErr('Please enter a valid 10-digit phone number, or leave it blank.', form.elements.phone);

    btn.disabled = true;
    btn.textContent = 'Joining\u2026';
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 15000);
    fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        firstName: first,
        lastName: last,
        email: email,
        phone: phone,
        smsConsent: !!d.get('consent'),
        website: d.get('website'),
        elapsedMs: Date.now() - t0,
        utm: utm,
        page: location.href,
        referrer: document.referrer
      })
    })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        clearTimeout(to);
        if (x.j && x.j.ok) {
          form.hidden = true;
          thanks.hidden = false;
          thanks.focus();
        } else if (x.s === 400 || x.s === 422) {
          resetBtn();
          showErr('Please check your details and try again.');
        } else if (x.s === 429) {
          resetBtn();
          showErr('Too many attempts. Please wait a few minutes and try again, or call or text 208-370-2380.');
        } else {
          showFallback();
        }
      })
      .catch(function () { clearTimeout(to); showFallback(); });
  });
})();
