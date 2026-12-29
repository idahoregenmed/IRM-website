/* Idaho Regenerative Medicine ✦ interactions */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* make the virtual appointments micro-label route to the relevant scheduling option */
  $$('.brand__virtual').forEach(label => {
    label.setAttribute('role', 'link');
    label.setAttribute('tabindex', '0');
    label.setAttribute('aria-label', 'View virtual appointment scheduling options');

    const goToVirtualScheduling = event => {
      event.preventDefault();
      event.stopPropagation();
      window.location.href = '/scheduling#telehealth';
    };

    label.addEventListener('click', goToVirtualScheduling);
    label.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') goToVirtualScheduling(event);
    });
  });


  /* clean URLs: ./page.html -> /page (keeps query strings and anchors) */
  const cleanHref = url => {
    if (typeof url !== 'string') return url;
    const m = url.match(/^\.\/([A-Za-z0-9_\-/]*)\.html([?#].*)?$/);
    if (!m) return url;
    const tail = m[2] || '';
    if (m[1] === 'index' || m[1] === '') return tail ? '/' + tail : '/';
    return '/' + m[1] + tail;
  };

  const conditionMenuItems = [
    { title: "Women's Health & Menopause", url: './womens-health.html' },
    { title: "Men's Health & Testosterone", url: './mens-health.html' },
    { title: 'Joint, Back & Sports Pain', url: './persistent-pain-patterns.html' },
    { title: 'Medical Weight Loss & Metabolism', url: './metabolic-health.html' },
    { title: 'Autoimmune & Chronic Illness', url: './autoimmune-inflammatory-patterns.html' },
    { title: 'Nervous System & Chronic Stress', url: './stress-nervous-system-dysregulation.html' },
    { title: 'Integrative Cancer Support', url: './cancer-support.html' },
    { title: 'Longevity & Peak Performance', url: './longevity-healthspan.html' },
    { title: 'Regenerative Aesthetics & Fat Transfer', url: './regenerative-aesthetics.html' }
  ];

  let currentFile = window.location.pathname.split('/').pop() || 'index.html';
  if (currentFile && !currentFile.includes('.')) currentFile += '.html';
  const conditionFiles = conditionMenuItems.map(item => item.url.replace('./', '')).concat(['conditions.html']);

  const buildConditionLink = item => {
    const link = document.createElement('a');
    link.href = cleanHref(item.url);
    link.textContent = item.title;
    if (item.url.replace('./', '') === currentFile) link.classList.add('is-active');
    return link;
  };

  const enhanceConditionMenus = () => {
    const desktopConditionLink = $('.nav__links > a[href="/conditions"]');
    if (desktopConditionLink && !desktopConditionLink.closest('.nav__item')) {
      const item = document.createElement('div');
      item.className = 'nav__item nav__item--conditions';

      const trigger = document.createElement('a');
      trigger.className = 'nav__trigger';
      if (conditionFiles.includes(currentFile)) trigger.classList.add('is-active');
      trigger.href = '/conditions';
      trigger.textContent = 'What We Help With';

      const dropdown = document.createElement('div');
      dropdown.className = 'nav__dropdown nav__dropdown--conditions';
      dropdown.setAttribute('aria-label', 'What we help with submenu');
      conditionMenuItems.forEach(menuItem => dropdown.append(buildConditionLink(menuItem)));

      item.append(trigger, dropdown);
      desktopConditionLink.replaceWith(item);
    }

    const mobileConditionLink = $('.mobile > a[href="/conditions"]');
    if (mobileConditionLink && !document.getElementById('mobileConditions')) {
      const accordion = document.createElement('div');
      accordion.className = 'mobile__accordion';
      accordion.innerHTML = `
        <button class="mobile__toggle" type="button" aria-expanded="false" aria-controls="mobileConditions" data-mobile-toggle>What We Help With<span aria-hidden="true"></span></button>
        <div class="mobile__panel mobile__panel--conditions" id="mobileConditions" hidden></div>
      `;
      const panel = accordion.querySelector('#mobileConditions');
      conditionMenuItems.forEach(menuItem => panel.append(buildConditionLink(menuItem)));
      mobileConditionLink.replaceWith(accordion);
    }
  };
  enhanceConditionMenus();

  const assessmentMenuItems = [
    { title: 'Assessment Overview', url: './assessment.html' },
    { title: 'Autonomic Response Testing', url: './autonomic-response-testing.html' },
    { title: 'IMAET', url: './imaet.html' },
    { title: 'Live Blood Analysis', url: './live-blood-analysis.html' },
    { title: 'Functional Lab Testing', url: './functional-lab-testing.html' },
    { title: 'Genetic Testing', url: './genetic-testing.html' },
    { title: 'RGCC Testing', url: './rgcc-testing.html' },
    { title: 'InBody 970 Body Composition Scan', url: './inbody-970.html' },
    { title: 'Ultrasound Imaging', url: './ultrasound-imaging.html' }
  ];
  const resourcesMenuItems = [
    { title: 'Resources Overview', url: './resources.html' },
    { title: 'Discovery Call', url: './get-to-know-you-consult.html' },
    { title: 'New Patients', url: './new-patients.html' },
    { title: 'Before Your Visit', url: './before-your-visit.html' },
    { title: 'Virtual Appointments', url: './virtual-appointments.html' },
    { title: 'Connect with the Experts', url: './connect-with-the-experts.html' },
    { title: 'The Story Behind IRM', url: './story-behind-irm.html' },
    { title: 'Medicine is Broken. You\u2019re Not!\u2122', url: './book.html' },
    { title: 'The Vitalism Club', url: './the-vitalism-club.html' }
  ];
  const resourcesFiles = resourcesMenuItems.map(item => item.url.replace('./', '')).concat(['scheduling.html']);

  const assessmentFiles = assessmentMenuItems.map(item => item.url.replace('./', ''));

  const buildNavLink = item => {
    const link = document.createElement('a');
    link.href = cleanHref(item.url);
    link.textContent = item.title;
    if (item.url.replace('./', '') === currentFile) link.classList.add('is-active');
    return link;
  };

  const enhanceAssessmentMenus = () => {
    const desktopDropdown = $('.nav__dropdown[aria-label="Assessment submenu"]') || $('.nav__item .nav__trigger[href="/assessment"] + .nav__dropdown');
    if (desktopDropdown) {
      desktopDropdown.setAttribute('aria-label', 'Assessment submenu');
      desktopDropdown.innerHTML = '';
      assessmentMenuItems.forEach(item => desktopDropdown.append(buildNavLink(item)));
    }

    const desktopResources = $('.nav__dropdown[aria-label="Resources submenu"]') || $('.nav__item .nav__trigger[href="/resources"] + .nav__dropdown');
    if (desktopResources) {
      desktopResources.setAttribute('aria-label', 'Resources submenu');
      desktopResources.innerHTML = '';
      resourcesMenuItems.forEach(item => desktopResources.append(buildNavLink(item)));
    }
    const mobileResources = document.getElementById('mobileResources');
    if (mobileResources) {
      mobileResources.innerHTML = '';
      resourcesMenuItems.forEach(item => mobileResources.append(buildNavLink(item)));
    }
    const resourcesTrigger = $('.nav__item .nav__trigger[href="/resources"]');
    if (resourcesTrigger && resourcesFiles.includes(currentFile)) {
      resourcesTrigger.classList.add('is-active');
    }

    const desktopTrigger = $('.nav__item .nav__trigger[href="/assessment"]');
    if (desktopTrigger && assessmentFiles.includes(currentFile)) {
      desktopTrigger.classList.add('is-active');
    }

    const mobileAssessmentLink = $('.mobile > a[href="/assessment"]');
    if (mobileAssessmentLink && !document.getElementById('mobileAssessment')) {
      const accordion = document.createElement('div');
      accordion.className = 'mobile__accordion';
      accordion.innerHTML = `
        <button class="mobile__toggle" type="button" aria-expanded="false" aria-controls="mobileAssessment" data-mobile-toggle>Assessment<span aria-hidden="true"></span></button>
        <div class="mobile__panel mobile__panel--assessment" id="mobileAssessment" hidden></div>
      `;
      const panel = accordion.querySelector('#mobileAssessment');
      assessmentMenuItems.forEach(item => panel.append(buildNavLink(item)));
      mobileAssessmentLink.replaceWith(accordion);
    }
  };
  enhanceAssessmentMenus();

  const therapySubMenuItems = [
    { title: 'Stem Cell Therapies', url: './stem-cell-therapies.html' },
    { title: 'Platelet-Rich Plasma', url: './platelet-rich-plasma.html' },
    { title: 'Prolotherapy', url: './prolotherapy.html' },
    { title: 'Prolozone', url: './prolozone.html' },
    { title: 'Exosomes', url: './exosomes.html' },
    { title: 'Neural Therapy', url: './neural-therapy.html' },
    { title: 'Shockwave Therapy', url: './shockwave-therapy.html' }
  ];

  const enhanceTherapiesMenus = () => {
    const therapiesGrid = $('.nav__dropdown[aria-label="Therapies submenu"] .nav__dropdown-grid');
    if (therapiesGrid && !therapiesGrid.querySelector('[href="/stem-cell-therapies"]')) {
      const biologicsLink = therapiesGrid.querySelector('[href="/biologics"]');
      therapySubMenuItems.forEach(item => {
        const link = buildNavLink(item);
        link.classList.add('nav__dropdown-sub');
        if (biologicsLink && item.url.includes('stem-cell')) {
          biologicsLink.insertAdjacentElement('afterend', link);
        } else {
          therapiesGrid.append(link);
        }
      });
      const indexLink = document.createElement('a');
      indexLink.href = '/therapies#therapy-index';
      indexLink.textContent = 'Browse all therapies →';
      indexLink.className = 'nav__dropdown-more';
      therapiesGrid.append(indexLink);
    }

    const mobileTherapiesPanel = document.getElementById('mobileTherapies');
    if (mobileTherapiesPanel && !mobileTherapiesPanel.querySelector('[href="/stem-cell-therapies"]')) {
      therapySubMenuItems.forEach(item => mobileTherapiesPanel.append(buildNavLink(item)));
      const indexLink = document.createElement('a');
      indexLink.href = '/therapies#therapy-index';
      indexLink.textContent = 'Browse all therapies';
      mobileTherapiesPanel.append(indexLink);
    }
  };
  enhanceTherapiesMenus();

  /* Therapies dropdown: nested category accordions (desktop dropdown and mobile panel) */
  const setTherapyGroupState = (toggle, open) => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.setAttribute('aria-expanded', String(open));
    if (panel) {
      if (open) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    }
    const label = toggle.getAttribute('aria-label');
    if (label) toggle.setAttribute('aria-label', label.replace(open ? /^Show/ : /^Hide/, open ? 'Hide' : 'Show'));
  };

  $$('[data-therapy-toggle]').forEach(toggle => {
    toggle.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const container = toggle.closest('.nav__dropdown--accordion, #mobileTherapies');
      const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      if (container) {
        $$('[data-therapy-toggle]', container).forEach(other => {
          if (other !== toggle) setTherapyGroupState(other, false);
        });
      }
      setTherapyGroupState(toggle, willOpen);
    });
  });

  const enhanceFooterStartHere = () => {
    $$('.footer__grid').forEach(grid => {
      if (grid.querySelector('.footer__start-here')) return;
      const exploreCol = grid.querySelector('.footer__links');
      if (!exploreCol || !exploreCol.closest('div')?.querySelector('h4')) return;

      const startHere = document.createElement('div');
      startHere.className = 'footer__start-here';
      startHere.innerHTML = `
        <h4>Start here</h4>
        <ul class="footer__links">
          <li><a href="/new-patients">New Patients</a></li>
          <li><a href="/before-your-visit">Before Your Visit</a></li>
          <li><a href="/regenerative-medicine-boise">Boise &amp; Treasure Valley</a></li>
          <li><a href="/virtual-appointments">Virtual Appointments</a></li>
        </ul>
      `;
      const exploreDiv = exploreCol.closest('div');
      if (exploreDiv) exploreDiv.before(startHere);
    });
  };
  enhanceFooterStartHere();

  const breadcrumbMap = {
    'index.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }],
    'new-patients.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'New Patients', url: 'https://idahoregenmed.com/new-patients' }],
    'before-your-visit.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Before Your Visit', url: 'https://idahoregenmed.com/before-your-visit' }],
    'get-to-know-you-consult.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Resources', url: 'https://idahoregenmed.com/resources' }, { name: 'Discovery Call', url: 'https://idahoregenmed.com/get-to-know-you-consult' }],
    'virtual-appointments.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Virtual Appointments', url: 'https://idahoregenmed.com/virtual-appointments' }],
    'regenerative-medicine-boise.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Regenerative Medicine in Boise', url: 'https://idahoregenmed.com/regenerative-medicine-boise' }],
    'stem-cell-therapies.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Stem Cell Therapies', url: 'https://idahoregenmed.com/stem-cell-therapies' }],
    'platelet-rich-plasma.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Platelet-Rich Plasma', url: 'https://idahoregenmed.com/platelet-rich-plasma' }],
    'prolotherapy.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Prolotherapy', url: 'https://idahoregenmed.com/prolotherapy' }],
    'prolozone.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Prolozone', url: 'https://idahoregenmed.com/prolozone' }],
    'exosomes.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Exosomes', url: 'https://idahoregenmed.com/exosomes' }],
    'neural-therapy.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Neural Therapy', url: 'https://idahoregenmed.com/neural-therapy' }],
    'shockwave-therapy.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }, { name: 'Shockwave Therapy', url: 'https://idahoregenmed.com/shockwave-therapy' }],
    'therapies.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Therapies', url: 'https://idahoregenmed.com/therapies' }],
    'assessment.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Assessment', url: 'https://idahoregenmed.com/assessment' }],
    'scheduling.html': [{ name: 'Home', url: 'https://idahoregenmed.com/' }, { name: 'Scheduling', url: 'https://idahoregenmed.com/scheduling' }]
  };

  const injectBreadcrumbSchema = () => {
    const crumbs = breadcrumbMap[currentFile];
    if (!crumbs) return;
    if (document.querySelector('script[data-breadcrumb-schema]')) return;
    const hasStaticBreadcrumbs = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
      .some((node) => {
        try {
          const data = JSON.parse(node.textContent || '');
          const nodes = Array.isArray(data) ? data : (Array.isArray(data['@graph']) ? data['@graph'] : [data]);
          return nodes.some(node => node && node['@type'] === 'BreadcrumbList');
        } catch {
          return false;
        }
      });
    if (hasStaticBreadcrumbs) return;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.breadcrumbSchema = 'auto';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.name,
        item: crumb.url
      }))
    });
    document.head.append(script);
  };
  injectBreadcrumbSchema();

  const conditionTherapyConnections = {
    'persistent-pain-patterns.html': [
      { title: 'Regenerative Orthopedics', url: './regenerative-orthopedics.html', note: 'For pain patterns involving joints, tendons, ligaments, fascia, nerves, or old injuries.' },
      { title: 'Total Nervous System Reset™', url: './total-nervous-system-reset.html', note: 'When pain is amplified by guarding, stress physiology, scars, or nervous system overdrive.' },
      { title: 'Perineural Therapy', url: './perineural-therapy.html', note: 'For burning, radiating, sharp, electric, tingling, or recurring nerve-like pain.' },
      { title: 'Shockwave Therapy', url: './shockwave-therapy.html', note: 'For stubborn tendon, fascia, circulation, and slow-healing musculoskeletal patterns.' }
    ],
    'joint-degeneration.html': [
      { title: 'Regenerative Orthopedics', url: './regenerative-orthopedics.html', note: 'The parent pathway for joint instability, arthritis patterns, tissue damage, and ultrasound-guided care.' },
      { title: 'Prolotherapy', url: './prolotherapy.html', note: 'A stability-focused injection approach for ligament laxity and joint support.' },
      { title: 'Platelet Rich Plasma', url: './platelet-rich-plasma.html', note: 'A biologic repair-signaling option often discussed for joint and soft tissue concerns.' },
      { title: 'Intra-articular Injections', url: './intra-articular-injections.html', note: 'When the joint space itself is part of the pain or repair conversation.' }
    ],
    'tendon-ligament-injuries.html': [
      { title: 'Prolotherapy', url: './prolotherapy.html', note: 'The grandfather of regenerative injection therapy for stability and ligament support.' },
      { title: 'Prolozone', url: './prolozone.html', note: 'Adds ozone to the prolotherapy concept when oxygen-focused tissue signaling may fit.' },
      { title: 'Platelet Rich Plasma', url: './platelet-rich-plasma.html', note: 'Uses concentrated platelet signaling for tendon, ligament, and soft tissue repair conversations.' },
      { title: 'Rehabilitation', url: './rehabilitation.html', note: 'Supports the fascia, neuromuscular system, strength, and movement pattern around the injury.' }
    ],
    'autoimmune-inflammatory-patterns.html': [
      { title: 'Assessment', url: './assessment.html', note: 'Helps clarify terrain drivers such as gut health, toxins, nutrients, immune patterns, Lyme, or co-infections.' },
      { title: 'IV Therapy', url: './iv-nutrient-therapy.html', note: 'May support nutrient repletion, antioxidants, hydration, and cellular recovery capacity.' },
      { title: 'Ozone Therapy', url: './ozone-therapy.html', note: 'An oxygen-focused therapy family considered when redox balance, circulation, or inflammatory load are part of the picture.' },
      { title: 'Peptide Therapy', url: './peptide-therapy.html', note: 'May be discussed for repair signaling, immune modulation, recovery, and resilience when appropriate.' }
    ],
    'hormone-energy-shifts.html': [
      { title: 'Hormone Optimization', url: './hormone-optimization.html', note: 'For men’s and women’s hormones, thyroid context, energy, mood, sleep, recovery, and vitality.' },
      { title: 'Metabolic Optimization', url: './metabolic-health.html', note: 'When energy, weight resistance, insulin signaling, body composition, and hormones overlap.' },
      { title: 'Peptide Therapy', url: './peptide-therapy.html', note: 'May support hormone rhythm, recovery, performance, metabolism, and tissue repair in the right context.' }
    ],
    'metabolic-dysfunction-weight-resistance.html': [
      { title: 'Metabolic Optimization', url: './metabolic-health.html', note: 'The primary pathway for weight resistance, insulin signaling, body composition, and long-term metabolic resilience.' },
      { title: 'Hormone Optimization', url: './hormone-optimization.html', note: 'Because thyroid, sex hormones, stress physiology, and sleep can shape metabolic response.' },
      { title: 'Peptide Therapy', url: './peptide-therapy.html', note: 'May support metabolic signaling, recovery, muscle preservation, and long-term momentum.' },
      { title: 'Rehabilitation', url: './rehabilitation.html', note: 'Supports muscle, movement, nutrition, and holding metabolic gains over time.' }
    ],
    'stress-nervous-system-dysregulation.html': [
      { title: 'Total Nervous System Reset™', url: './total-nervous-system-reset.html', note: 'The parent pathway for overdrive, interference fields, autonomic tone, and regulation support.' },
      { title: 'Neural Therapy', url: './neural-therapy.html', note: 'For scars, old injuries, interference fields, and recurring patterns that may keep the body guarded.' },
      { title: 'Autonomic Response Testing', url: './autonomic-response-testing.html', note: 'Helps prioritize where to begin when the system feels overloaded or pulled in too many directions.' },
      { title: 'Perineural Therapy', url: './perineural-therapy.html', note: 'For nerve-like pain patterns that may be part of a larger nervous system story.' }
    ],
    'recovery-performance.html': [
      { title: 'Rehabilitation', url: './rehabilitation.html', note: 'Connects fascia, neuromuscular control, movement, nutrition, and strength for durable recovery.' },
      { title: 'Peptide Therapy', url: './peptide-therapy.html', note: 'May support repair, performance, recovery, sleep, tissue quality, and resilience.' },
      { title: 'IV Therapy', url: './iv-nutrient-therapy.html', note: 'May support nutrient status, hydration, cellular energy, antioxidants, and procedure recovery.' },
      { title: 'Shockwave Therapy', url: './shockwave-therapy.html', note: 'A mechanical signal for stubborn tendon, fascia, and slow-repair patterns.' }
    ],
    'longevity-healthspan.html': [
      { title: 'Assessment', url: './assessment.html', note: 'Creates a map for metabolic health, hormones, nutrients, inflammation, cardiovascular risk, and cellular resilience.' },
      { title: 'Peptide Therapy', url: './peptide-therapy.html', note: 'May support repair signaling, resilience, healthy aging, recovery, skin, hair, and performance goals.' },
      { title: 'Hormone Optimization', url: './hormone-optimization.html', note: 'Supports vitality, cognition, muscle, bone, recovery, mood, and long-term capacity.' }
    ]
  };

  const therapyPatternConnections = {
    'regenerative-orthopedics.html': ['persistent-pain-patterns.html', 'longevity-healthspan.html', 'mens-health.html', 'womens-health.html'],
    'prolotherapy.html': ['persistent-pain-patterns.html', 'womens-health.html', 'mens-health.html', 'longevity-healthspan.html'],
    'prolozone.html': ['persistent-pain-patterns.html', 'autoimmune-inflammatory-patterns.html', 'longevity-healthspan.html', 'stress-nervous-system-dysregulation.html'],
    'platelet-rich-plasma.html': ['persistent-pain-patterns.html', 'longevity-healthspan.html', 'mens-health.html', 'regenerative-aesthetics.html'],
    'biologics.html': ['joint-degeneration.html', 'tendon-ligament-injuries.html', 'recovery-performance.html', 'longevity-healthspan.html'],
    'stem-cell-therapies.html': ['persistent-pain-patterns.html', 'longevity-healthspan.html', 'regenerative-aesthetics.html', 'autoimmune-inflammatory-patterns.html'],
    'exosomes.html': ['persistent-pain-patterns.html', 'autoimmune-inflammatory-patterns.html', 'longevity-healthspan.html', 'regenerative-aesthetics.html'],
    'intra-articular-injections.html': ['joint-degeneration.html', 'persistent-pain-patterns.html'],
    'intra-osseous-injections.html': ['joint-degeneration.html', 'persistent-pain-patterns.html'],
    'shockwave-therapy.html': ['tendon-ligament-injuries.html', 'persistent-pain-patterns.html', 'recovery-performance.html'],
    'emsculpt-neo-rehabilitation.html': ['recovery-performance.html', 'metabolic-dysfunction-weight-resistance.html', 'joint-degeneration.html'],
    'rehabilitation.html': ['recovery-performance.html', 'tendon-ligament-injuries.html', 'metabolic-dysfunction-weight-resistance.html', 'joint-degeneration.html'],
    'hormone-optimization.html': ['hormone-energy-shifts.html', 'metabolic-dysfunction-weight-resistance.html', 'longevity-healthspan.html', 'recovery-performance.html'],
    'metabolic-health.html': ['womens-health.html', 'mens-health.html', 'longevity-healthspan.html', 'autoimmune-inflammatory-patterns.html'],
    'iv-nutrient-therapy.html': ['autoimmune-inflammatory-patterns.html', 'recovery-performance.html', 'longevity-healthspan.html', 'hormone-energy-shifts.html'],
    'ozone-therapy.html': ['autoimmune-inflammatory-patterns.html', 'persistent-pain-patterns.html', 'recovery-performance.html'],
    'eboo.html': ['autoimmune-inflammatory-patterns.html', 'recovery-performance.html', 'longevity-healthspan.html'],
    'total-nervous-system-reset.html': ['stress-nervous-system-dysregulation.html', 'persistent-pain-patterns.html', 'hormone-energy-shifts.html'],
    'neural-therapy.html': ['stress-nervous-system-dysregulation.html', 'persistent-pain-patterns.html'],
    'autonomic-response-testing.html': ['stress-nervous-system-dysregulation.html', 'autoimmune-inflammatory-patterns.html', 'hormone-energy-shifts.html'],
    'perineural-therapy.html': ['persistent-pain-patterns.html', 'stress-nervous-system-dysregulation.html'],
    'nerve-hydrodissection.html': ['persistent-pain-patterns.html', 'tendon-ligament-injuries.html'],
    'peptide-therapy.html': ['recovery-performance.html', 'metabolic-dysfunction-weight-resistance.html', 'hormone-energy-shifts.html', 'longevity-healthspan.html'],
    'regenerative-aesthetics.html': ['longevity-healthspan.html', 'womens-health.html', 'mens-health.html', 'metabolic-health.html']
  };

  const conditionByFile = new Map(conditionMenuItems.map(item => [item.url.replace('./', ''), item]));

  const makeCrosslinkSection = ({ eyebrow, heading, lead, items, mode = 'cards' }) => {
    const section = document.createElement('section');
    section.className = 'page-section page-section--crosslinks';
    const cards = items.map(item => {
      const note = item.note ? `<p>${item.note}</p>` : '';
      return `<a class="crosslink-card" href="${cleanHref(item.url)}"><span class="crosslink-card__label">${item.label || 'Connected path'}</span><h3>${item.title}</h3>${note}<span class="crosslink-card__cta">Explore</span></a>`;
    }).join('');
    section.innerHTML = `
      <div class="container">
        <header class="section__head section__head--center">
          <p class="eyebrow">${eyebrow}</p>
          <h2 class="h2">${heading}</h2>
          <p class="prose section__lead">${lead}</p>
        </header>
        <div class="crosslink-grid crosslink-grid--${mode}">${cards}</div>
      </div>
    `;
    return section;
  };

  const insertBeforeCta = section => {
    const main = $('main');
    const cta = $('.section--cta', main);
    if (main && cta) main.insertBefore(section, cta);
  };

  if (conditionTherapyConnections[currentFile] && !$('[data-condition-crosslinks]') && !$('.page-section--crosslinks')) {
    const section = makeCrosslinkSection({
      eyebrow: 'Commonly connected therapies',
      heading: 'From the pattern to the possible care paths.',
      lead: 'These connections help you understand how IRM may think through the pattern. They are educational starting points, not a promise that every therapy is right for every person.',
      items: conditionTherapyConnections[currentFile].map(item => ({ ...item, label: 'Therapy path' }))
    });
    section.dataset.conditionCrosslinks = 'true';
    insertBeforeCta(section);
  }

  if (therapyPatternConnections[currentFile] && !$('[data-therapy-crosslinks]') && !$('.page-section--crosslinks')) {
    const patterns = therapyPatternConnections[currentFile]
      .map(file => conditionByFile.get(file))
      .filter(Boolean)
      .map(item => ({ ...item, label: 'Pattern' }));
    const section = makeCrosslinkSection({
      eyebrow: 'Common patterns this may support',
      heading: 'Where this therapy may fit in the larger story.',
      lead: 'Therapies at IRM are not isolated menu items. They are considered in context with symptoms, assessment, tissue health, terrain, goals, and the sequence that makes sense for the person.',
      items: patterns,
      mode: 'patterns'
    });
    section.dataset.therapyCrosslinks = 'true';
    insertBeforeCta(section);
  }

  /* site search */
  const searchPages = [
    { title: 'Home', url: './index.html', keywords: 'home idaho regenerative medicine IRM Boise Garden City virtual appointments' },
    { title: 'Approach & Philosophy', url: './approach.html', keywords: 'listen map restore terrain regenerate tissue optimize longevity philosophy' },
    { title: 'What We Help With', url: './conditions.html', keywords: 'pain fatigue inflammation hormones weight recovery symptoms normal labs' },
    { title: 'Persistent Pain Patterns', url: './persistent-pain-patterns.html', keywords: 'persistent pain patterns pain pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Joint Degeneration', url: './joint-degeneration.html', keywords: 'joint degeneration joints pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Tendon and Ligament Injuries', url: './tendon-ligament-injuries.html', keywords: 'tendon & ligament injuries movement pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Autoimmune and Inflammatory Patterns', url: './autoimmune-inflammatory-patterns.html', keywords: 'autoimmune & inflammatory patterns immune pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Hormone and Energy Shifts', url: './hormone-energy-shifts.html', keywords: 'hormone & energy shifts hormones pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Metabolic Dysfunction and Weight Resistance', url: './metabolic-dysfunction-weight-resistance.html', keywords: 'metabolic dysfunction & weight resistance metabolic pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Stress and Nervous System Dysregulation', url: './stress-nervous-system-dysregulation.html', keywords: 'stress & nervous system dysregulation nervous system pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Recovery and Performance', url: './recovery-performance.html', keywords: 'recovery & performance performance pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Longevity and Healthspan', url: './longevity-healthspan.html', keywords: 'longevity & healthspan healthspan pain inflammation fatigue weight resistance hormones nervous system recovery longevity joints tendons ligaments healthspan what we treat' },
    { title: 'Integrative Cancer Support', url: './cancer-support.html', keywords: 'cancer support integrative cancer oncology oncologist chemotherapy radiation treatment recovery fatigue appetite sleep strength Boise Treasure Valley' },
    { title: 'Assessment', url: './assessment.html', keywords: 'assessment testing live blood analysis ultrasound labs imaging environmental toxins lyme gut genetics' },
    { title: 'Discovery Call', url: './get-to-know-you-consult.html', keywords: 'consult consultation discovery call new patient story goals first step' },
    { title: 'Scheduling', url: './scheduling.html', keywords: 'book now schedule appointment new patient established telehealth IV assessment lab review' },
    { title: 'Therapies Overview', url: './therapies.html', keywords: 'therapies regenerative medicine biologics hormones metabolic IV ozone nervous system rehabilitation peptides aesthetics' },
    { title: 'Regenerative Orthopedics', url: './regenerative-orthopedics.html', keywords: 'orthopedics pain joint instability ligament laxity prolotherapy PRP shockwave knee back hip shoulder ultrasound guided injections' },
    { title: 'Biologics', url: './biologics.html', keywords: 'biologics stem cells bone marrow adipose umbilical exosomes secretomes adisomes growth factors PRP PRF' },
    { title: 'Hormone Optimization', url: './hormone-optimization.html', keywords: 'hormones estrogen progesterone testosterone men women intimacy sexual health vitality' },
    { title: 'Metabolic Optimization', url: './metabolic-health.html', keywords: 'metabolic optimization weight loss insulin resistance GLP hormones metabolism body composition' },
    { title: 'IV Therapy', url: './iv-nutrient-therapy.html', keywords: 'IV therapy nutrients hydration vitamins minerals infusions ozone EBOO' },
    { title: 'Ozone Therapy', url: './ozone-therapy.html', keywords: 'ozone prolozone major auto heme hemealumen intra articular intra osseous oxygen' },
    { title: 'Total Nervous System Reset™', url: './total-nervous-system-reset.html', keywords: 'total nervous system reset neural therapy autonomic response testing stellate ganglion interference fields' },
    { title: 'Rehabilitation', url: './rehabilitation.html', keywords: 'rehabilitation shockwave emsculpt neo exercise physical therapy nutrition peptides recovery fascia neuromuscular' },
    { title: 'Peptide Therapy', url: './peptide-therapy.html', keywords: 'peptides recovery hormones metabolic aesthetics orthopedics performance repair' },
    { title: 'Regenerative Aesthetics', url: './regenerative-aesthetics.html', keywords: 'aesthetics skin hair facial biologics rejuvenation collagen exosomes PRP' },
    { title: 'Prolotherapy', url: './prolotherapy.html', keywords: 'prolotherapy dextrose ligament laxity joint instability cartilage disc repair' },
    { title: 'Prolozone', url: './prolozone.html', keywords: 'prolozone ozone prolotherapy oxygen ligament joint pain injections' },
    { title: 'Platelet Rich Plasma', url: './platelet-rich-plasma.html', keywords: 'PRP platelet rich plasma platelets growth factors injection tissue repair' },
    { title: 'Stem Cell Therapies', url: './stem-cell-therapies.html', keywords: 'stem cell therapies stem cells bone marrow adipose umbilical biologics' },
    { title: 'Exosomes', url: './exosomes.html', keywords: 'exosomes secretomes adisomes extracellular vesicles cell signaling biologics' },
    { title: 'Neural Therapy', url: './neural-therapy.html', keywords: 'neural therapy nervous system scars interference fields autonomic reset' },
    { title: 'Perineural Therapy', url: './perineural-therapy.html', keywords: 'perineural therapy nerve pain irritated nerves burning radiating pain' },
    { title: 'Nerve Hydrodissection', url: './nerve-hydrodissection.html', keywords: 'nerve hydrodissection nerve entrapment ultrasound guided irritated nerve fascia' },
    { title: 'Autonomic Response Testing', url: './autonomic-response-testing.html', keywords: 'autonomic response testing ART interference fields nervous system assessment' },
    { title: 'IMAET', url: './imaet.html', keywords: 'imaet immune stressors assessment testing autonomic response testing live blood analysis' },
    { title: 'Live Blood Analysis', url: './live-blood-analysis.html', keywords: 'live blood analysis microscope blood cell patterns immune activity terrain assessment' },
    { title: 'Functional Lab Testing', url: './functional-lab-testing.html', keywords: 'functional lab testing labs inflammation metabolism hormones nutrients gut environmental toxins mold heavy metals assessment' },
    { title: 'Genetic Testing', url: './genetic-testing.html', keywords: 'genetic testing genetics methylation detoxification inflammation nutrient needs metabolism cardiovascular risk longevity assessment' },
    { title: 'RGCC Testing', url: './rgcc-testing.html', keywords: 'rgcc testing cancer chronic infections lyme ebv sot q-restrain assessment' },
    { title: 'InBody 970 Body Composition Scan', url: './inbody-970.html', keywords: 'inbody 970 body composition scan muscle fat water balance metabolic weight assessment' },
    { title: 'Ultrasound Imaging', url: './ultrasound-imaging.html', keywords: 'ultrasound imaging musculoskeletal ultrasound orthopedic exam joints tendons ligaments nerves fascia assessment' },
    { title: 'Resources', url: './resources.html', keywords: 'resources scheduling story book philosophy education referral partners blog' },
    { title: 'Connect with the Experts', url: './connect-with-the-experts.html', keywords: 'about bio Dr Sara Jo Walton team experts medical director founder IRM' },
    { title: 'The Vitalism Club', url: './the-vitalism-club.html', keywords: 'vitalism club membership vitality whole person health restoration founding member curriculum live Q&A quarterly resets vitality check-in member perks hormones GLP-1 virtual worldwide' },
    { title: 'The Story Behind IRM', url: './story-behind-irm.html', keywords: 'story behind IRM Dr Walton personal story naturopathic regenerative medicine' },
    { title: 'Medicine is Broken. You\u2019re Not!\u2122', url: './book.html', keywords: 'Medicine is Broken You are Not book philosophy waitlist coming soon' },
    { title: 'Regenerative Medicine in Boise', url: './regenerative-medicine-boise.html', keywords: 'Boise Garden City Meridian Eagle Nampa Treasure Valley Idaho location clinic near me regenerative medicine' },
    { title: 'New Patients', url: './new-patients.html', keywords: 'new patient first visit getting started consult referral cash pay HSA FSA' },
    { title: 'Before Your Visit', url: './before-your-visit.html', keywords: 'FAQ before visit questions referral insurance payment first visit virtual what to bring hours location cash pay HSA FSA' },
    { title: 'Virtual Appointments', url: './virtual-appointments.html', keywords: 'virtual telehealth remote online video consult Idaho telemedicine' },
    { title: 'Privacy Policy', url: './privacy.html', keywords: 'privacy policy data protection cookies legal' },
    { title: 'Terms of Use', url: './terms.html', keywords: 'terms of service terms conditions legal text messaging SMS consent STOP disclaimer' }
  ];

  const scoreSearchResult = (page, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return 0;
    const haystack = `${page.title} ${page.keywords}`.toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    return words.reduce((score, word) => {
      if (page.title.toLowerCase().includes(word)) score += 8;
      if (haystack.includes(word)) score += 3;
      return score;
    }, 0);
  };

  const makeSearchResults = (query) => searchPages
    .map(page => ({ ...page, score: scoreSearchResult(page, query) }))
    .filter(page => page.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 6);

  const renderSearchResults = (resultsEl, query) => {
    const results = makeSearchResults(query);
    resultsEl.innerHTML = '';
    if (!query.trim()) {
      resultsEl.innerHTML = '<p class="site-search__hint">Search therapies, assessment, scheduling, or resources.</p>';
      return;
    }
    if (!results.length) {
      resultsEl.innerHTML = '<p class="site-search__hint">No exact match. Try “hormones,” “orthopedics,” “assessment,” or “book.”</p>';
      return;
    }
    results.forEach(result => {
      const link = document.createElement('a');
      link.href = cleanHref(result.url);
      link.textContent = result.title;
      resultsEl.append(link);
    });
  };

  const bindSearchForm = (form) => {
    const input = form.querySelector('input[type="search"]');
    const resultsEl = form.querySelector('[data-search-results]');
    if (!input || !resultsEl) return;

    renderSearchResults(resultsEl, '');
    input.addEventListener('input', () => renderSearchResults(resultsEl, input.value));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const first = makeSearchResults(input.value)[0];
      if (first) window.location.href = cleanHref(first.url);
    });
  };

  $$('footer .footer__grid > div:first-child').forEach((footerIntro, index) => {
    if (footerIntro.querySelector('.footer-search')) return;

    const footerSearch = document.createElement('form');
    footerSearch.className = 'footer-search';
    footerSearch.setAttribute('role', 'search');
    footerSearch.innerHTML = `
      <label class="footer-search__label" for="footerSiteSearchInput${index}">Search the site</label>
      <div class="footer-search__field">
        <input id="footerSiteSearchInput${index}" type="search" placeholder="Search therapies, scheduling, resources" autocomplete="off" />
        <button class="footer-search__button" type="submit" aria-label="Search">
          <span aria-hidden="true"></span>
        </button>
      </div>
      <div class="site-search__results footer-search__results" data-search-results></div>
    `;
    footerIntro.append(footerSearch);
    bindSearchForm(footerSearch);
  });

  const navCta = $('.nav__cta');
  if (navCta) {
    const desktopSearch = document.createElement('div');
    desktopSearch.className = 'site-search';
    desktopSearch.innerHTML = `
      <button class="site-search__toggle" type="button" aria-expanded="false" aria-label="Search the site">
        <span aria-hidden="true"></span>
      </button>
      <form class="site-search__panel" role="search" hidden>
        <label class="sr-only" for="siteSearchInput">Search the site</label>
        <input id="siteSearchInput" type="search" placeholder="Search the site" autocomplete="off" />
        <div class="site-search__results" data-search-results></div>
      </form>
    `;
    navCta.prepend(desktopSearch);

    const toggle = desktopSearch.querySelector('.site-search__toggle');
    const panel = desktopSearch.querySelector('.site-search__panel');
    const input = desktopSearch.querySelector('input');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      if (open) {
        panel.setAttribute('hidden', '');
      } else {
        panel.removeAttribute('hidden');
        requestAnimationFrame(() => input.focus());
      }
    });
    const closeDesktopSearch = () => {
      toggle.setAttribute('aria-expanded', 'false');
      panel.setAttribute('hidden', '');
    };
    $$('.nav__item').forEach(item => {
      item.addEventListener('mouseenter', closeDesktopSearch);
      item.addEventListener('focusin', closeDesktopSearch);
    });
    document.addEventListener('click', (event) => {
      if (!desktopSearch.contains(event.target)) {
        closeDesktopSearch();
      }
    });
    bindSearchForm(desktopSearch.querySelector('form'));
  }

  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) {
    const mobileSearch = document.createElement('form');
    mobileSearch.className = 'mobile-search';
    mobileSearch.setAttribute('role', 'search');
    mobileSearch.innerHTML = `
      <label class="sr-only" for="mobileSiteSearchInput">Search the site</label>
      <input id="mobileSiteSearchInput" type="search" placeholder="Search therapies, scheduling, resources" autocomplete="off" />
      <div class="site-search__results mobile-search__results" data-search-results></div>
    `;
    mobileMenu.prepend(mobileSearch);
    bindSearchForm(mobileSearch);
  }

  const navInner = $('.nav__inner');
  const existingMenuBtn = document.getElementById('menuBtn');
  if (navInner && existingMenuBtn && mobileMenu) {
    const mobileSearchShortcut = document.createElement('button');
    mobileSearchShortcut.className = 'mobile-search-shortcut';
    mobileSearchShortcut.type = 'button';
    mobileSearchShortcut.setAttribute('aria-label', 'Search the site');
    mobileSearchShortcut.innerHTML = '<span aria-hidden="true"></span>';
    navInner.insertBefore(mobileSearchShortcut, existingMenuBtn);

    mobileSearchShortcut.addEventListener('click', () => {
      const menuBtn = document.getElementById('menuBtn');
      if (!menuBtn) return;
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      if (!open) menuBtn.click();
      requestAnimationFrame(() => {
        const input = mobileMenu.querySelector('.mobile-search input[type="search"]');
        if (input) input.focus();
      });
    });
  }

  /* scrolled nav + progress */
  const nav = document.getElementById('nav');
  const bar = document.getElementById('progressBar');

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('is-scrolled', y > 12);

    const doc = document.documentElement;
    const max = (doc.scrollHeight - doc.clientHeight) || 1;
    const pct = Math.min(100, Math.max(0, (y / max) * 100));
    if (bar) bar.style.width = pct + '%';
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const menuBtn = document.getElementById('menuBtn');
  const mobile = document.getElementById('mobileMenu');
  if (menuBtn && mobile) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      if (open) {
        mobile.classList.remove('is-open');
        mobile.setAttribute('hidden', '');
      } else {
        mobile.removeAttribute('hidden');
        // force reflow then animate
        requestAnimationFrame(() => mobile.classList.add('is-open'));
      }
    });
    $$('a', mobile).forEach(a => a.addEventListener('click', () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
      mobile.classList.remove('is-open');
      mobile.setAttribute('hidden', '');
    }));

    $$('[data-mobile-toggle]', mobile).forEach(toggle => {
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      if (!panel) return;

      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';

        $$('[data-mobile-toggle]', mobile).forEach(other => {
          if (other === toggle) return;
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.setAttribute('hidden', '');
        });

        toggle.setAttribute('aria-expanded', String(!open));
        if (open) {
          panel.setAttribute('hidden', '');
        } else {
          panel.removeAttribute('hidden');
        }
      });
    });
  }

  /* consistent gold press state for button-like controls */
  const pressableControls = $$('.btn, .filter-tab, .nav__menu, .mobile__toggle, .site-search__toggle, .mobile-search-shortcut, .footer-search__button');
  pressableControls.forEach(control => {
    let pressTimer;
    const release = () => control.classList.remove('is-pressing');
    const scheduleRelease = () => {
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(release, 500);
    };

    control.addEventListener('pointerdown', () => {
      window.clearTimeout(pressTimer);
      control.classList.add('is-pressing');
    });
    control.addEventListener('pointerup', scheduleRelease);
    control.addEventListener('pointerleave', scheduleRelease);
    control.addEventListener('pointercancel', scheduleRelease);
    control.addEventListener('blur', scheduleRelease);
  });

  /* therapy category filters */
  $$('[data-filter-tabs]').forEach(filterTabs => {
    const scope = filterTabs.closest('section') || document;
    const buttons = $$('[data-filter]', filterTabs);
    const cards = $$('[data-filter-card]', scope);
    const cardContainer = cards[0] ? cards[0].parentElement : null;

    const applyFilter = (filter = 'all') => {
      buttons.forEach(button => {
        const active = (button.dataset.filter || 'all') === filter;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });

      if (cardContainer) cardContainer.classList.toggle('is-filtered', filter !== 'all');

      let visibleIndex = 0;
      cards.forEach(card => {
        const tags = (card.dataset.tags || '').split(/\s+/);
        const show = filter === 'all' || tags.includes(filter);
        card.hidden = !show;
        card.classList.remove('is-filter-odd', 'is-filter-even');
        if (show) {
          visibleIndex += 1;
          card.classList.add(visibleIndex % 2 ? 'is-filter-odd' : 'is-filter-even');
        }
      });
    };

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        applyFilter(button.dataset.filter || 'all');
      });
    });
  });

  /* reveal-on-scroll ✦ cards/steps subtly lift and fade in as they enter view.
     Only applied if motion is allowed AND IntersectionObserver is supported. */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealEls = $$('.step, .card, .therapy, .therapy-card, .faq, .hero__panel');
    revealEls.forEach(el => el.classList.add('reveal'));
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          e.target.style.transitionDelay = (i % 4) * 50 + 'ms';
          e.target.classList.add('is-in');
          ro.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0.01 });
    revealEls.forEach(el => ro.observe(el));
  }

})();

/* Floating menu button (all standard pages except /contact, which builds its own in contact.js, and /consult):
   appears once the unpinned header scrolls out of view, so the menu stays reachable. */
(function () {
  var body = document.body;
  if (body.classList.contains('contact-page') || document.querySelector('.fab')) return;
  if (/\/consult(\.html)?\/?$/.test(location.pathname) || document.querySelector('link[href*="consult.css"]')) {
    return;
  }
  var nav = document.getElementById('nav'), btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  if (!nav || !btn || !menu) return;
  var fab = document.createElement('div');
  fab.className = 'fab';
  fab.innerHTML = '<a class="fab__book" href="./scheduling.html">Book</a><button class="fab__menu" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu"><span></span><span></span></button>';
  body.appendChild(fab);
  var fb = fab.querySelector('.fab__menu');
  function sync() {
    var o = btn.getAttribute('aria-expanded') === 'true';
    if (!o) body.classList.remove('fab-open');
    fb.setAttribute('aria-expanded', String(o && body.classList.contains('fab-open')));
    fb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  fb.addEventListener('click', function () {
    var o = btn.getAttribute('aria-expanded') === 'true';
    if (!o) body.classList.add('fab-open');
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
