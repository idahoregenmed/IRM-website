/* What's Your Body Telling You? quiz (/quiz)
   Scores answers in the browser and sends only first name, email, and the result
   path(s) to /api/quiz, which saves the contact in GoHighLevel. Individual answers
   are never sent. */
(function () {
  'use strict';
  var root = document.querySelector('[data-quiz]');
  if (!root) return;

  var RESULTS = {
    pain: { name: 'Joint, Back & Sports Pain', url: '/persistent-pain-patterns', tag: 'quiz-result-joint-back-sports-pain',
      text: 'Pain that lingers or keeps coming back often means the tissue needs more support to heal. Regenerative care looks at the joint, tendon, or ligament itself and at the bigger picture around it.' },
    womens: { name: "Women's Health & Menopause", url: '/womens-health', tag: 'quiz-result-womens-health',
      text: "Shifting hormones can affect your sleep, mood, energy, and weight all at once. A closer look at your hormones can show what's changing and what may help." },
    mens: { name: "Men's Health & Testosterone", url: '/mens-health', tag: 'quiz-result-mens-health',
      text: 'Low energy, weaker workouts, and low drive can be signs that your hormones are shifting. Looking at the whole picture helps find what\'s holding you back.' },
    metabolic: { name: 'Medical Weight Loss & Metabolism', url: '/metabolic-health', tag: 'quiz-result-metabolic-health',
      text: "When weight won't move, metabolism, insulin, and hormones are often part of the story. Care that addresses those roots can help your body respond again." },
    autoimmune: { name: 'Autoimmune & Chronic Illness', url: '/autoimmune-inflammatory-patterns', tag: 'quiz-result-autoimmune-chronic-illness',
      text: "When symptoms cross several systems and no one has answers, it's worth looking deeper for the root causes that may be driving them." },
    nervous: { name: 'Nervous System & Chronic Stress', url: '/stress-nervous-system-dysregulation', tag: 'quiz-result-nervous-system',
      text: 'A nervous system stuck on high alert can affect sleep, digestion, pain, and mood. Helping it settle can give your body room to repair.' },
    cancer: { name: 'Integrative Cancer Support', url: '/cancer-support', tag: 'quiz-result-cancer-support',
      text: 'During and after treatment, your body needs extra support for energy, sleep, appetite, and strength. Adjunctive care is built around your diagnosis, treatment plan, and labs.' },
    longevity: { name: 'Longevity & Peak Performance', url: '/longevity-healthspan', tag: 'quiz-result-longevity',
      text: "You don't have to wait for something to go wrong. Proactive care helps you measure where you are and keep building strength and resilience." },
    aesthetics: { name: 'Regenerative Aesthetics & Fat Transfer', url: '/regenerative-aesthetics', tag: 'quiz-result-regenerative-aesthetics',
      text: "Changes in skin, hair, and body can be supported with your body's own regenerative potential for natural-looking results." }
  };

  var QUESTIONS = [
    { id: 'q1', type: 'single', text: "What's bothering you most right now?", options: [
      ['pain', "Joint, back, or muscle pain, or an injury that won't heal"],
      ['hormones', 'Hormone changes, hot flashes, or low libido'],
      ['energy', 'Low energy, fatigue, or brain fog'],
      ['weight', "Weight that won't budge, or blood sugar swings"],
      ['autoimmune', 'Autoimmune symptoms, or an illness no one can explain'],
      ['stress', 'Stress, anxiety, or feeling stuck in fight-or-flight'],
      ['cancer', 'Getting through cancer treatment or recovering afterward'],
      ['longevity', 'I feel okay, but I want to stay strong and perform at my best'],
      ['aesthetics', 'Changes in my skin, hair, or body']
    ] },
    { id: 'q2', type: 'multi', text: 'Which of these also sound familiar?', hint: 'Choose all that apply.', options: [
      ['sleep', 'Poor sleep'],
      ['digestion', 'Digestive trouble'],
      ['mood', 'Mood changes or irritability'],
      ['recovery', 'Slow recovery after activity'],
      ['inflammation', 'Inflammation or swelling'],
      ['hairskin', 'Hair thinning or skin changes'],
      ['none', 'None of these']
    ], exclusive: 'none' },
    { id: 'q3', type: 'single', text: 'How long has this been going on?', options: [
      ['lt6', 'Less than 6 months'],
      ['6to24', '6 months to 2 years'],
      ['gt24', 'More than 2 years']
    ] },
    { id: 'q4', type: 'multi', text: 'What have you tried so far?', hint: 'Choose all that apply.', options: [
      ['doctors', 'Conventional doctors or specialists'],
      ['meds', 'Medications'],
      ['pt', 'Physical therapy'],
      ['supplements', 'Supplements or diet changes'],
      ['holistic', 'Other holistic care'],
      ['nothing', "I haven't started yet"]
    ], exclusive: 'nothing' },
    { id: 'q5', type: 'single', text: "Have you been told your labs look normal even though you don't feel well?", options: [
      ['often', 'Yes, more than once'],
      ['sometimes', 'Sometimes'],
      ['no', 'No'],
      ['nolabs', "I haven't had labs done"]
    ] },
    { id: 'q6', type: 'single', text: 'What would feeling better mean most to you?', options: [
      ['nopain', 'Moving without pain'],
      ['energy', 'Having steady energy'],
      ['myself', 'Feeling like myself again'],
      ['sport', 'Getting back to my sport or favorite activities'],
      ['look', 'Looking as good as I feel'],
      ['longrun', 'Staying healthy for the long run']
    ] },
    { id: 'q7', type: 'single', text: 'Are you looking for care as a woman or a man?', options: [
      ['woman', 'Woman'],
      ['man', 'Man'],
      ['na', 'Prefer not to say']
    ] }
  ];

  var answers = {};
  var index = 0; // 0..6 questions, 7 contact
  var t0 = Date.now();
  var startedAt = 0;

  var stepsWrap = root.querySelector('[data-quiz-steps]');
  var progress = root.querySelector('[data-quiz-progress]');
  var progressLabel = root.querySelector('[data-quiz-progress-label]');
  var progressBar = root.querySelector('[data-quiz-progress-bar]');
  var contactStep = root.querySelector('[data-quiz-contact]');
  var resultStep = root.querySelector('[data-quiz-result]');
  var form = root.querySelector('[data-quiz-form]');
  var errBox = form.querySelector('[data-quiz-error]');
  var submitBtn = form.querySelector('[data-quiz-submit]');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function renderQuestions() {
    var html = '';
    QUESTIONS.forEach(function (q, i) {
      var multi = q.type === 'multi';
      html += '<div class="quiz-step" data-quiz-step="' + i + '"' + (i ? ' hidden' : '') + '>';
      html += '<h2 class="quiz-q" tabindex="-1" id="quiz-q-' + q.id + '">' + esc(q.text) + '</h2>';
      if (q.hint) html += '<p class="quiz-step__hint">' + esc(q.hint) + '</p>';
      html += '<div class="quiz-options" role="' + (multi ? 'group' : 'radiogroup') + '" aria-labelledby="quiz-q-' + q.id + '">';
      q.options.forEach(function (o) {
        var saved = answers[q.id];
        var checked = multi ? (saved && saved.indexOf(o[0]) > -1) : saved === o[0];
        html += '<label class="quiz-option' + (multi ? ' quiz-option--multi' : '') + '">' +
          '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + q.id + '" value="' + o[0] + '"' + (checked ? ' checked' : '') + ' />' +
          '<span class="quiz-option__box"><span class="quiz-option__mark" aria-hidden="true"></span><span>' + esc(o[1]) + '</span></span></label>';
      });
      html += '</div>';
      html += '<p class="quiz-error" data-quiz-step-error role="alert" hidden></p>';
      html += '<div class="quiz-nav"><button type="button" class="quiz-back" data-quiz-back' + (i === 0 ? ' hidden' : '') + '>&larr; Back</button>' +
        '<button type="button" class="btn btn--primary" data-quiz-next>' + (i === QUESTIONS.length - 1 ? 'Continue' : 'Next') + '</button></div>';
      html += '</div>';
    });
    stepsWrap.innerHTML = html;
  }

  function setProgress(step) {
    var total = QUESTIONS.length + 1;
    var n = Math.min(step + 1, total);
    progressLabel.textContent = step < QUESTIONS.length ? 'Question ' + (step + 1) + ' of ' + QUESTIONS.length : 'Last step';
    progressBar.style.width = Math.round((n / total) * 100) + '%';
    progress.setAttribute('aria-valuenow', String(n));
    progress.setAttribute('aria-valuemax', String(total));
  }

  function showStep(step, focus) {
    index = step;
    var qSteps = stepsWrap.querySelectorAll('[data-quiz-step]');
    for (var i = 0; i < qSteps.length; i++) qSteps[i].hidden = i !== step;
    contactStep.hidden = step !== QUESTIONS.length;
    resultStep.hidden = true;
    progress.hidden = false;
    setProgress(step);
    if (focus) {
      var h = step < QUESTIONS.length ? qSteps[step].querySelector('.quiz-q') : contactStep.querySelector('.quiz-q');
      if (h) h.focus({ preventScroll: true });
      var card = root.querySelector('.quiz-card');
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function readStep(i) {
    var q = QUESTIONS[i];
    var inputs = stepsWrap.querySelectorAll('[data-quiz-step="' + i + '"] input:checked');
    if (q.type === 'multi') {
      var vals = [];
      for (var k = 0; k < inputs.length; k++) vals.push(inputs[k].value);
      return vals;
    }
    return inputs.length ? inputs[0].value : '';
  }

  stepsWrap.addEventListener('change', function (e) {
    if (!startedAt) startedAt = Date.now();
    var input = e.target;
    if (!input || input.tagName !== 'INPUT') return;
    var stepEl = input.closest('[data-quiz-step]');
    var i = Number(stepEl.getAttribute('data-quiz-step'));
    var q = QUESTIONS[i];
    if (q.type === 'multi' && q.exclusive) {
      var boxes = stepEl.querySelectorAll('input');
      if (input.value === q.exclusive && input.checked) {
        for (var k = 0; k < boxes.length; k++) if (boxes[k] !== input) boxes[k].checked = false;
      } else if (input.checked) {
        for (var j = 0; j < boxes.length; j++) if (boxes[j].value === q.exclusive) boxes[j].checked = false;
      }
    }
    var err = stepEl.querySelector('[data-quiz-step-error]');
    if (err) err.hidden = true;
    answers[q.id] = readStep(i);
  });

  stepsWrap.addEventListener('click', function (e) {
    var next = e.target.closest('[data-quiz-next]');
    var back = e.target.closest('[data-quiz-back]');
    if (next) {
      var stepEl = next.closest('[data-quiz-step]');
      var i = Number(stepEl.getAttribute('data-quiz-step'));
      var val = readStep(i);
      var empty = Array.isArray(val) ? !val.length : !val;
      if (empty) {
        var err = stepEl.querySelector('[data-quiz-step-error]');
        err.textContent = QUESTIONS[i].type === 'multi' ? 'Please choose at least one answer to continue.' : 'Please choose an answer to continue.';
        err.hidden = false;
        return;
      }
      answers[QUESTIONS[i].id] = val;
      showStep(i + 1, true);
    } else if (back) {
      var bEl = back.closest('[data-quiz-step]');
      var bi = Number(bEl.getAttribute('data-quiz-step'));
      answers[QUESTIONS[bi].id] = readStep(bi);
      if (bi > 0) showStep(bi - 1, true);
    }
  });

  contactStep.querySelector('[data-quiz-back]').addEventListener('click', function () {
    showStep(QUESTIONS.length - 1, true);
  });

  function hormonePath(gender) {
    if (gender === 'woman') return 'womens';
    if (gender === 'man') return 'mens';
    return '';
  }

  function score() {
    var q1 = answers.q1, q2 = answers.q2 || [], q6 = answers.q6, gender = answers.q7;
    var hormone = hormonePath(gender);
    var main;
    switch (q1) {
      case 'pain': main = 'pain'; break;
      case 'hormones': main = hormone || 'womens'; break;
      case 'energy':
        // Low energy points to the hormone path for that person. If weight or blood sugar
        // is also a main concern, or the person prefers not to say, use metabolism.
        main = hormone || 'metabolic';
        break;
      case 'weight': main = 'metabolic'; break;
      case 'autoimmune': main = 'autoimmune'; break;
      case 'stress': main = 'nervous'; break;
      case 'cancer': main = 'cancer'; break;
      case 'longevity': main = 'longevity'; break;
      case 'aesthetics': main = 'aesthetics'; break;
      default: main = 'longevity';
    }

    // Secondary suggestion from questions 2 and 6. Question 6 carries more weight.
    var votes = {};
    function vote(key, w) { if (key) votes[key] = (votes[key] || 0) + w; }
    var q2map = { sleep: 'nervous', digestion: 'autoimmune', mood: 'nervous', recovery: 'pain', inflammation: 'autoimmune', hairskin: 'aesthetics' };
    q2.forEach(function (v) { vote(q2map[v], 1); });
    var q6map = { nopain: 'pain', energy: hormone || 'metabolic', myself: hormone, sport: 'pain', look: 'aesthetics', longrun: 'longevity' };
    vote(q6map[q6], 2);

    var secondary = '';
    var best = 0;
    Object.keys(votes).forEach(function (k) {
      if (k === main) return;
      if (votes[k] > best) { best = votes[k]; secondary = k; }
    });
    // Prefer the question 6 signal on a tie.
    var q6key = q6map[q6];
    if (secondary && q6key && q6key !== main && votes[q6key] === best) secondary = q6key;
    return { main: main, secondary: secondary };
  }

  function renderResult(res, firstName, sent) {
    var m = RESULTS[res.main];
    resultStep.querySelector('[data-quiz-result-title]').textContent = m.name;
    resultStep.querySelector('[data-quiz-result-text]').textContent = m.text;
    var link = resultStep.querySelector('[data-quiz-result-link]');
    link.href = m.url;
    link.textContent = 'Explore ' + m.name + ' \u2192';
    var sec = resultStep.querySelector('[data-quiz-secondary]');
    if (res.secondary && RESULTS[res.secondary]) {
      var s = RESULTS[res.secondary];
      var sl = sec.querySelector('a');
      sl.href = s.url;
      sl.textContent = s.name + ' \u2192';
      sec.hidden = false;
    } else {
      sec.hidden = true;
    }
    var sentEl = resultStep.querySelector('[data-quiz-sent]');
    sentEl.textContent = sent ? 'Thanks' + (firstName ? ', ' + firstName : '') + '. Here is your result.' : '';
    sentEl.hidden = !sent;
    stepsWrap.querySelectorAll('[data-quiz-step]').forEach(function (el) { el.hidden = true; });
    contactStep.hidden = true;
    progress.hidden = true;
    resultStep.hidden = false;
    resultStep.querySelector('[data-quiz-result-title]').focus({ preventScroll: true });
    var card = root.querySelector('.quiz-card');
    if (card && card.getBoundingClientRect().top < 80) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  resultStep.querySelector('[data-quiz-retake]').addEventListener('click', function () {
    answers = {};
    renderQuestions();
    form.reset();
    showStep(0, true);
  });

  function showErr(msg, field) {
    errBox.textContent = msg;
    errBox.hidden = false;
    if (field) field.focus();
  }

  function utmParams() {
    var out = {};
    try {
      var p = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) {
        var v = p.get(k);
        if (v) out[k] = v;
      });
    } catch (e) {}
    return out;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.hidden = true;
    var d = new FormData(form);
    var first = String(d.get('firstName') || '').trim();
    var email = String(d.get('email') || '').trim();
    if (!first) return showErr('Please enter your first name.', form.elements.firstName);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showErr('Please enter a valid email address.', form.elements.email);

    var res = score();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Preparing your result\u2026';
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 15000);
    fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        firstName: first,
        email: email,
        result: res.main,
        secondary: res.secondary || '',
        website: d.get('website'),
        elapsedMs: Date.now() - t0,
        utm: utmParams(),
        page: location.href,
        referrer: document.referrer
      })
    })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: null }; }); })
      .then(function (x) {
        clearTimeout(to);
        submitBtn.disabled = false;
        submitBtn.textContent = 'See My Result';
        if (x.j && x.j.ok) return renderResult(res, first, true);
        if (x.s === 400 || x.s === 422) return showErr('Please check your details and try again.');
        if (x.s === 429) return showErr('Too many attempts. Please wait a few minutes and try again.');
        showErr("Sorry, we couldn't save your details right now. Please try again, or call or text 208-370-2380.");
      })
      .catch(function () {
        clearTimeout(to);
        submitBtn.disabled = false;
        submitBtn.textContent = 'See My Result';
        showErr("Sorry, we couldn't save your details right now. Please try again, or call or text 208-370-2380.");
      });
  });

  renderQuestions();
  showStep(0, false);
})();
