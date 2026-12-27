/* Discovery Call request form on /scheduling. Posts to /api/discovery-call. */
(function () {
  var form = document.getElementById('discoveryCallForm');
  if (!form || form.getAttribute('data-discovery-bound')) return;
  form.setAttribute('data-discovery-bound', '1');
  var t0 = Date.now();
  var btn = document.getElementById('dc-submit');
  var btnLabel = btn.textContent;
  var errorEl = document.getElementById('dc-error');
  var thanks = document.getElementById('dc-thanks');
  var fallback = document.getElementById('dc-fallback');

  function showErr(m, focusEl) {
    errorEl.textContent = m;
    errorEl.hidden = false;
    if (focusEl) focusEl.focus();
  }
  function resetBtn() {
    btn.disabled = false;
    btn.textContent = btnLabel;
  }
  function showFallback() {
    form.hidden = true;
    fallback.hidden = false;
    fallback.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    var d = new FormData(form);
    var first = (d.get('firstName') || '').trim();
    var last = (d.get('lastName') || '').trim();
    var email = (d.get('email') || '').trim();
    var phone = (d.get('phone') || '').replace(/\D/g, '');
    if (phone.length === 11 && phone[0] === '1') phone = phone.slice(1);
    var areas = d.getAll('areasOfInterest').map(function (v) { return String(v).trim(); }).filter(Boolean);
    if (!first) return showErr('Please enter your first name.', form.elements.firstName);
    if (!last) return showErr('Please enter your last name.', form.elements.lastName);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showErr('Please enter a valid email address.', form.elements.email);
    if (!phone || phone.length !== 10) return showErr('Please enter a valid 10-digit phone number.', form.elements.phone);

    btn.disabled = true;
    btn.textContent = 'Sending\u2026';
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 15000);
    fetch('/api/discovery-call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        firstName: first,
        lastName: last,
        email: email,
        phone: phone,
        areasOfInterest: areas,
        preferredCallTime: (d.get('preferredCallTime') || '').trim(),
        areasOfConcern: (d.get('areasOfConcern') || '').trim(),
        smsConsent: !!d.get('consent'),
        website: d.get('website'),
        elapsedMs: Date.now() - t0,
        page: location.href
      })
    })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        clearTimeout(to);
        if (x.j && x.j.ok) {
          form.hidden = true;
          var intro = form.parentNode.querySelector('.contact-card__intro');
          if (intro) intro.hidden = true;
          thanks.hidden = false;
          thanks.focus();
        } else if (x.s === 400 || x.s === 422) {
          resetBtn();
          showErr((x.j && x.j.message) || 'Please check your details and try again.');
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
