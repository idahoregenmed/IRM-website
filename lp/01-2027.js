/* LP-01-2027 native lead form. Posts to /api/lp-01-2027 (not /api/lead). */
(function () {
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var form = document.getElementById('leadForm');
  if (!form) return;
  var t0 = Date.now();
  var err = document.getElementById('lf-error');
  var btn = document.getElementById('lf-submit');
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var qs = new URLSearchParams(window.location.search);
  var utm = {};
  keys.forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });

  function showErr(m) { err.textContent = m; err.hidden = false; }

  function fallback() {
    form.hidden = true;
    var tpl = document.getElementById('hl-fallback');
    if (!tpl) return;
    var node = tpl.content.firstElementChild.cloneNode(true);
    var iframe = node.querySelector && node.querySelector('iframe');
    var q = window.location.search;
    if (iframe && q && q.length > 1) iframe.src = iframe.src.split('?')[0] + q;
    var note = document.createElement('p');
    note.className = 'lp-error';
    note.textContent = 'Our quick form is unavailable right now. Please use the form below, or call 208-370-2380.';
    form.parentNode.insertBefore(note, form);
    form.parentNode.insertBefore(node, form);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var d = new FormData(form);
    var email = (d.get('email') || '').trim();
    var phone = (d.get('phone') || '').replace(/\D/g, '');
    if (phone.length === 11 && phone[0] === '1') phone = phone.slice(1);
    if (phone.length !== 10) return showErr('Please enter a valid 10-digit phone number.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showErr('Please enter a valid email address.');
    btn.disabled = true;
    btn.textContent = 'Sending\u2026';
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 15000);
    fetch('/api/lp-01-2027', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        firstName: d.get('firstName'),
        lastName: d.get('lastName'),
        email: email,
        phone: phone,
        message: d.get('message'),
        consent: !!d.get('consent'),
        website: d.get('website'),
        elapsed: Date.now() - t0,
        utm: utm,
        page: location.href,
        referrer: document.referrer,
        campaign: 'LP-01-2027'
      })
    })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        clearTimeout(to);
        if (x.j && x.j.ok) {
          form.hidden = true;
          var t = document.getElementById('lf-thanks');
          t.hidden = false;
          t.focus();
          if (window.gtag) window.gtag('event', 'generate_lead');
          if (window.fbq) window.fbq('track', 'Lead');
        } else if (x.s === 422) {
          btn.disabled = false;
          btn.textContent = 'Request your complimentary Get to Know You Consult';
          showErr('Please check your phone number and email and try again.');
        } else if (x.s === 429) {
          btn.disabled = false;
          btn.textContent = 'Request your complimentary Get to Know You Consult';
          showErr('Too many attempts. Please try again in a few minutes.');
        } else {
          fallback();
        }
      })
      .catch(function () { clearTimeout(to); fallback(); });
  });
})();

/* Header: translucent at top, firmer once scrolled, slides away on scroll down and back on scroll up */
(function () {
  var header = document.querySelector('.lp-header');
  if (!header) return;
  var lastY = window.scrollY, ticking = false;
  function update() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 12);
    if (y > 40 && y > lastY + 2) header.classList.add('is-hidden');
    else if (y < lastY - 2 || y <= 40) header.classList.remove('is-hidden');
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
