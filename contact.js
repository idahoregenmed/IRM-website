/* Contact forms. Posts to /api/contact. Handles the /contact page form (#contactForm)
   and the contact form embedded in the site footer ([data-footer-contact]). */
(function () {
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var qs = new URLSearchParams(window.location.search);
  var utm = {};
  keys.forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });

  function bind(form, ui) {
    if (!form || form.getAttribute('data-contact-bound')) return;
    form.setAttribute('data-contact-bound', '1');
    var t0 = Date.now();
    var btn = ui.submit;
    var btnLabel = btn.textContent;
    function showErr(m, focusEl) { ui.error.textContent = m; ui.error.hidden = false; if (focusEl) focusEl.focus(); }
    function resetBtn() { btn.disabled = false; btn.textContent = btnLabel; }
    function fallback() { form.hidden = true; ui.fallback.hidden = false; ui.fallback.focus(); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ui.error.hidden = true;
      var d = new FormData(form);
      var first = (d.get('firstName') || '').trim();
      var last = (d.get('lastName') || '').trim();
      var email = (d.get('email') || '').trim();
      var phone = (d.get('phone') || '').replace(/\D/g, '');
      if (phone.length === 11 && phone[0] === '1') phone = phone.slice(1);
      var message = (d.get('message') || '').trim();
      if (!first) return showErr('Please enter your first name.', form.elements.firstName);
      if (!last) return showErr('Please enter your last name.', form.elements.lastName);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showErr('Please enter a valid email address.', form.elements.email);
      if (phone && phone.length !== 10) return showErr('Please enter a valid 10-digit phone number, or leave it blank.', form.elements.phone);
      if (!message) return showErr('Please tell us how we can help.', form.elements.message);

      btn.disabled = true;
      btn.textContent = 'Sending\u2026';
      var ctl = new AbortController();
      var to = setTimeout(function () { ctl.abort(); }, 15000);
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctl.signal,
        body: JSON.stringify({
          firstName: first,
          lastName: last,
          email: email,
          phone: phone,
          topic: d.get('topic') || '',
          message: message,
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
            ui.thanks.hidden = false;
            ui.thanks.focus();
          } else if (x.s === 422) {
            resetBtn();
            showErr('Please check your details and try again.');
          } else if (x.s === 429) {
            resetBtn();
            showErr('Too many attempts. Please wait a few minutes and try again, or call 208-370-2380.');
          } else {
            fallback();
          }
        })
        .catch(function () { clearTimeout(to); fallback(); });
    });
  }

  var pageForm = document.getElementById('contactForm');
  if (pageForm) {
    bind(pageForm, {
      submit: document.getElementById('cf-submit'),
      error: document.getElementById('cf-error'),
      thanks: document.getElementById('cf-thanks'),
      fallback: document.getElementById('cf-fallback')
    });
  }

  var footerForms = document.querySelectorAll('form[data-footer-contact]');
  for (var i = 0; i < footerForms.length; i++) {
    var ff = footerForms[i];
    var wrap = ff.parentNode;
    bind(ff, {
      submit: ff.querySelector('[data-fc-submit]'),
      error: ff.querySelector('[data-fc-error]'),
      thanks: wrap.querySelector('[data-fc-thanks]'),
      fallback: wrap.querySelector('[data-fc-fallback]')
    });
  }
})();

/* Floating menu button on /contact only: appears once the (unpinned) header scrolls out of view, so the menu stays reachable. */
(function () {
  if (!document.body.classList.contains('contact-page')) return;
  var nav = document.getElementById('nav'), btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  if (!nav || !btn || !menu) return;
  var fab = document.createElement('div');
  fab.className = 'fab';
  fab.innerHTML = '<a class="fab__book" href="./scheduling.html">Book</a><button class="fab__menu" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu"><span></span><span></span></button>';
  document.body.appendChild(fab);
  var fb = fab.querySelector('.fab__menu');
  function sync() {
    var o = btn.getAttribute('aria-expanded') === 'true';
    if (!o) document.body.classList.remove('fab-open');
    fb.setAttribute('aria-expanded', String(o && document.body.classList.contains('fab-open')));
    fb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  fb.addEventListener('click', function () {
    var o = btn.getAttribute('aria-expanded') === 'true';
    if (!o) document.body.classList.add('fab-open');
    btn.click();
    sync();
  });
  new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ['aria-expanded'] });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') btn.click(); });
  function set(off) { fab.classList.toggle('is-on', off); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { set(!es[0].isIntersecting); }, { threshold: 0 }).observe(nav);
  } else {
    var f = function () { set(nav.getBoundingClientRect().bottom <= 0); };
    addEventListener('scroll', f, { passive: true });
    f();
  }
})();

/* "Book Your Discovery Call" and "Send Us a Message" toggles at the bottom of the dark CTA.
   Both start collapsed. Opening one closes the other. Pages without these toggles are unaffected. */
(function () {
  var dBtn = document.getElementById('discovery-toggle-btn');
  var dPanel = document.getElementById('discovery-toggle-panel');
  var cBtn = document.getElementById('contact-toggle-btn');
  var cPanel = document.getElementById('contact-toggle-panel');
  var toggles = [];
  if (dBtn && dPanel) toggles.push({ btn: dBtn, panel: dPanel, openClassOn: dPanel });
  if (cBtn && cPanel) toggles.push({ btn: cBtn, panel: cPanel, openClassOn: cBtn.closest('.contact-toggle') || cPanel });
  if (!toggles.length) return;
  function setOpen(t, open) {
    t.btn.setAttribute('aria-expanded', String(open));
    t.openClassOn.classList.toggle('is-open', open);
    if (open) { t.panel.removeAttribute('inert'); }
    else { t.panel.setAttribute('inert', ''); }
  }
  toggles.forEach(function (t) {
    setOpen(t, false);
    t.btn.addEventListener('click', function () {
      var open = t.btn.getAttribute('aria-expanded') !== 'true';
      if (open) { toggles.forEach(function (o) { if (o !== t) setOpen(o, false); }); }
      setOpen(t, open);
    });
  });
})();
