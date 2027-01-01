/* The Vitalism Club three-tier page on idahoregenmed.com/the-vitalism-club */
/* The Vitalism Club standalone landing page (three-tier structure) */
(function () {
  "use strict";

  var money = function (n) { return "$" + n.toLocaleString("en-US"); };
  var ONBOARDING_FEE = 295;
  var FOUNDING_OPEN = true;
  var FOUNDING_EXPIRES = "April 24, 2027";
  var CLINICAL_STATES = { ID: "Idaho", WA: "Washington" };
  var LEAD_ENDPOINT = "/api/vitalism-lead";

  var TIERS = {
    vip: {
      id: "vip",
      name: "VIP Membership",
      foundingName: "VIP Membership",
      cta: "Reserve Your Founding Seat",
      monthly: { regular: 299, founding: 249, off: 50 },
      pif12: { regular: 2988, founding: 2488, off: 500 },
      discount: "5%",
      requiresClinicalState: false,
      bullets: [
        "Monthly live group Q&amp;A with Dr. Walton",
        "A 12-month plan, released month by month",
        "Your Vitality Blueprint, so each month fits how you're wired",
        "A private community, plus 4 quarterly resets",
        "A monthly check-in, so you can see what's getting better",
        "Vitality Labs twice a year, plus a personalized lab report",
        "5% preferred pricing, and private consultations with Dr. Walton at 5% member pricing",
      ],
      note: "Medications available after a consult with Dr. Walton, at 5% off."
    },
    "inner-circle": {
      id: "inner-circle",
      name: "Inner Circle",
      foundingName: "Inner Circle",
      cta: "Apply for Inner Circle",
      monthly: { regular: 599, founding: 499, off: 100 },
      pif12: { regular: 6000, founding: 5000, off: 1000 },
      discount: "10%",
      requiresClinicalState: true,
      byApplication: true,
      bullets: [
        "Everything in VIP Membership",
        "A private intake and a plan built around you",
        "Private consultations with Dr. Walton every quarter",
        "Your labs reviewed with you twice a year",
        "Secure messaging with your care team between visits",
        "10% preferred pricing",
      ],
      note: "Medications available at 10% off. By application; care in ID and WA."
    },
    concierge: {
      id: "concierge",
      name: "Concierge",
      foundingName: "Concierge",
      cta: "Apply for Concierge",
      monthly: { regular: 1399, founding: 1199, off: 200 },
      pif12: { regular: 15000, founding: 13000, off: 2000 },
      discount: "15%",
      requiresClinicalState: true,
      byApplication: true,
      bullets: [
        "Everything in Inner Circle",
        "Monthly private consultations with Dr. Walton",
        "Message Dr. Walton herself when something comes up, on business days within a set window",
        "Priority scheduling, so you're seen when it suits you",
        "Expanded labs twice a year, plus one specialty test you choose",
        "One retreat a year, in person or virtual",
        "15% preferred pricing",
      ],
      note: "Medications available at 15% off. By application; care in ID and WA."
    }
  };

  var STATES = [
    ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],
    ["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],
    ["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],
    ["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],
    ["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],
    ["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],
    ["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],
    ["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],["OTHER","Outside the United States"]
  ];
  var STATE_NAMES = {};
  STATES.forEach(function (s) { STATE_NAMES[s[0]] = s[1]; });

  var currentBillingMode = "monthly";

  function applyTierBilling(mode) {
    if (mode !== "monthly" && mode !== "pif12") mode = "monthly";
    currentBillingMode = mode;
    var isAnnual = mode === "pif12";

    Object.keys(TIERS).forEach(function (tierId) {
      var tier = TIERS[tierId];
      var card = document.querySelector('[data-tier-card="' + tierId + '"]');
      if (!card) return;
      var p = tier[mode];
      var title = card.querySelector("[data-tier-title]");
      var codeTag = card.querySelector("[data-tier-code]");
      var was = card.querySelector("[data-tier-was]");
      var amt = card.querySelector("[data-tier-price]");
      var unit = card.querySelector("[data-tier-unit]");
      var onb = card.querySelector("[data-tier-onboarding]");
      var norefund = card.querySelector("[data-tier-norefund]");
      var cancelNote = card.querySelector("[data-tier-cancel-note]");

      if (title) title.textContent = FOUNDING_OPEN ? tier.foundingName : tier.name;
      if (unit) unit.textContent = isAnnual ? "/yr" : "/mo";

      if (FOUNDING_OPEN) {
        if (amt) amt.textContent = money(p.founding);
        if (was) {
          was.hidden = false;
          was.textContent = money(p.regular);
          was.setAttribute("aria-label", "Regular rate " + money(p.regular) + (isAnnual ? " per year" : " per month"));
        }
        if (codeTag) {
          codeTag.hidden = false;
          codeTag.textContent = "Founder code: " + money(p.off) + (isAnnual ? " off annual" : " off/mo");
        }
      } else {
        if (amt) amt.textContent = money(p.regular);
        if (was) { was.hidden = true; was.textContent = ""; }
        if (codeTag) codeTag.hidden = true;
      }

      if (onb) {
        onb.textContent = isAnnual
          ? "$0 onboarding fee ($" + ONBOARDING_FEE + " waived)"
          : "+ " + money(ONBOARDING_FEE) + " onboarding fee on monthly payment plans";
      }

      if (norefund) norefund.hidden = !isAnnual;
      if (cancelNote) {
        if (tierId === "vip") {
          cancelNote.hidden = isAnnual;
        } else {
          cancelNote.hidden = false;
          var cancelText = cancelNote.querySelector("span") || cancelNote;
          cancelText.textContent = isAnnual ? "12-month membership, paid in full." : "12-month membership, billed monthly.";
        }
      }
      card.setAttribute("data-billing-mode", mode);
    });

    var vipCard = document.getElementById("vip-plan-card");
    if (vipCard) {
      var anchor = vipCard.querySelector("[data-vip-anchor]");
      if (anchor) anchor.hidden = !(FOUNDING_OPEN && mode === "monthly");
      var best = vipCard.querySelector("[data-vip-best]");
      if (best) best.hidden = mode !== "pif12";
    }

    var heroRate = document.querySelector("[data-hero-rate]");
    if (heroRate) {
      heroRate.textContent = FOUNDING_OPEN
        ? "Founder rate from " + money(TIERS.vip.monthly.founding) + "/mo"
        : "VIP Membership from " + money(TIERS.vip.monthly.regular) + "/mo";
    }
  }

  function setupToggles() {
    document.querySelectorAll('[data-billing-toggle="tiers"] button').forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll('[data-billing-toggle="tiers"] button').forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        applyTierBilling(btn.getAttribute("data-billing"));
      });
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function populateStates(selectEl) {
    if (!selectEl) return;
    STATES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s[0];
      o.textContent = s[1];
      selectEl.appendChild(o);
    });
  }

  /* ---------- Accessible Modal Helper ---------- */
  function createModalController(modalEl, onOpen) {
    if (!modalEl) return { open: function () {}, close: function () {} };
    var dialog = modalEl.querySelector(".finder-modal__dialog");
    var lastTrigger = null;
    var closeTimer = null;
    modalEl.setAttribute("inert", "");

    function focusables() {
      return Array.prototype.slice.call(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return !el.closest("[hidden]") && el.offsetParent !== null; });
    }

    function open(trigger) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      lastTrigger = trigger || document.activeElement;
      modalEl.removeAttribute("inert");
      modalEl.setAttribute("aria-hidden", "false");
      document.body.classList.add("vc-modal-open");
      if (typeof onOpen === "function") onOpen();
      requestAnimationFrame(function () {
        modalEl.classList.add("is-open");
        var f = focusables();
        var target = f.length ? f[0] : dialog;
        try { target.focus({ preventScroll: true }); } catch (e) { dialog.focus(); }
      });
    }

    function close() {
      if (modalEl.getAttribute("aria-hidden") === "true") return;
      modalEl.classList.remove("is-open");
      modalEl.setAttribute("aria-hidden", "true");
      modalEl.setAttribute("inert", "");
      document.body.classList.remove("vc-modal-open");
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      closeTimer = setTimeout(function () { closeTimer = null; }, reduce ? 0 : 320);
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus({ preventScroll: true });
    }

    document.addEventListener("keydown", function (e) {
      if (modalEl.getAttribute("aria-hidden") === "true") return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Tab") {
        var f = focusables();
        if (!f.length) { e.preventDefault(); dialog.focus(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    });

    return {
      open: open,
      close: close,
      scrollTop: function () { if (dialog) dialog.scrollTop = 0; },
      clearTrigger: function () { lastTrigger = null; }
    };
  }

  /* ---------- Lead submission to GoHighLevel via idahoregenmed.com ---------- */
  function postLead(payload) {
    try {
      fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- Personalized Membership Finder Quiz ---------- */
  var form = document.getElementById("membership-finder");
  var result = document.getElementById("quiz-result");
  var finderStartedAt = Date.now();
  var step = 1;
  var answers = {};
  var finderCtrl = null;
  var reserveCtrl = null;

  function steps() { return Array.prototype.slice.call(form.querySelectorAll(".quiz__step")); }
  function setError(msg) { document.getElementById("quiz-error").textContent = msg || ""; }
  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function showStep(n) {
    step = n;
    steps().forEach(function (fs) { fs.hidden = Number(fs.getAttribute("data-step")) !== n; });
    form.querySelectorAll(".quiz__progress span").forEach(function (s, i) { s.classList.toggle("is-done", i < n); });
    document.getElementById("quiz-count").textContent = "Step " + n + " of 4";
    document.getElementById("quiz-back").hidden = n === 1;
    document.getElementById("quiz-next").textContent = n === 4 ? "Reveal My Recommendation" : "Continue";
    setError("");
  }

  function validateStep(n) {
    if (n === 1) {
      answers.goal = checkedValue("goal");
      if (!answers.goal) { setError("Please choose the level of guidance that fits your season."); return false; }
    }
    if (n === 2) {
      answers.state = document.getElementById("state").value;
      if (!answers.state) { setError("Please select your state of residence."); return false; }
    }
    if (n === 3) {
      answers.age = checkedValue("age");
      answers.readiness = form.querySelector('input[name="readiness"]').checked;
      if (!answers.age) { setError("Please confirm whether you are 18 or older."); return false; }
      if (answers.age === "yes" && !answers.readiness && answers.goal !== "vip") {
        setError("Please confirm you understand how optional medications work."); return false;
      }
    }
    if (n === 4) {
      var name = document.getElementById("first-name").value.trim();
      var email = document.getElementById("email").value.trim();
      if (!name) { setError("Please enter your first name."); return false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a valid email address."); return false; }
      answers.firstName = name;
      answers.email = email;
    }
    return true;
  }

  function finderOutcome() {
    var inClinicalState = Object.prototype.hasOwnProperty.call(CLINICAL_STATES, answers.state);
    if (answers.goal === "vip") return "tier-vip";
    if (!inClinicalState) return "out-of-state-priority";
    if (answers.goal === "inner-circle") return "tier-inner-circle";
    return "tier-concierge";
  }

  function suggestedTagsForOutcome(outcome, goal) {
    var tags = ["vitalism-club-lead", "membership-finder"];
    if (outcome === "tier-vip") tags.push("vitalism-interest-vip");
    else if (outcome === "tier-inner-circle") tags.push("vitalism-interest-inner-circle");
    else if (outcome === "tier-concierge") tags.push("vitalism-interest-concierge");
    else if (outcome === "out-of-state-priority") {
      // Recommended VIP now; also record the clinical tier they asked about.
      tags.push("vitalism-interest-vip", "vitalism-out-of-state-priority");
      if (goal === "inner-circle" || goal === "concierge") tags.push("vitalism-interest-" + goal);
    }
    return tags;
  }

  function banner(eyebrow, title, text) {
    return '<div class="result__banner"><span class="eyebrow">' + eyebrow + "</span><h3>" + title + "</h3><p>" + text + "</p></div>";
  }

  function renderTierCard(tierId, mode) {
    var tier = TIERS[tierId];
    var isAnnual = mode === "pif12";
    var p = tier[mode];
    var shown = FOUNDING_OPEN ? p.founding : p.regular;
    var unit = isAnnual ? "/yr" : "/mo";
    var commitment = tierId === "vip"
      ? "Cancel anytime with 30 days' written notice"
      : "12-month membership, billed monthly.";
    var meta = isAnnual
      ? (tierId === "vip"
          ? "12 months paid in full · $0 onboarding fee · Non-refundable"
          : "12-month membership, paid in full · $0 onboarding fee · Non-refundable")
      : "+ " + money(ONBOARDING_FEE) + " onboarding fee · " + commitment;
    var priceHtml = '<div class="result-tier-card__price">' +
      (FOUNDING_OPEN ? '<s class="addon__was" aria-label="Regular rate ' + money(p.regular) + '">' + money(p.regular) + "</s>" : "") +
      '<strong class="addon__amount">' + money(shown) + "<small>" + unit + "</small></strong>" +
      "</div>";
    var bulletsHtml = "<ul>" + tier.bullets.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>";
    return '<div class="result-tier-card">' +
      '<div class="result-tier-card__top">' +
        '<div><span class="addon__match">Recommended Tier</span><h4>' + esc(FOUNDING_OPEN ? tier.foundingName : tier.name) + "</h4></div>" +
        priceHtml +
      "</div>" +
      '<p class="result-tier-card__meta">' + esc(meta) + (FOUNDING_OPEN ? " · Founder code expires " + FOUNDING_EXPIRES : "") + "</p>" +
      bulletsHtml +
      '<p class="addon__setup">' + esc(tier.note) + "</p>" +
      "</div>";
  }

  function showResult() {
    var name = esc(answers.firstName);
    var inClinicalState = Object.prototype.hasOwnProperty.call(CLINICAL_STATES, answers.state);
    var outcome = answers.age !== "yes" ? "minor" : finderOutcome();
    var recommendedTier = "vip";
    var html = "";

    if (outcome === "minor") {
      html = banner("Thank you, " + name, "The Vitalism Club is for adults 18 and older",
        "The Vitalism Club memberships are available only to adults 18 and older. Please reach out to our team at 208-370-2380 with any questions.");
    } else if (outcome === "tier-vip") {
      recommendedTier = "vip";
      html = banner("Your recommendation, " + name, "VIP Membership is your ideal path",
        "Your Founding Member inquiry for VIP Membership is saved.");
      html += '<div class="toggle-row"><div class="toggle" role="group" aria-label="Result billing option" data-billing-toggle="result">' +
        '<button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>' +
        '<button type="button" data-billing="pif12" aria-pressed="false">12-Month Paid in Full</button>' +
        "</div></div>";
      html += '<div id="result-tier-wrap">' + renderTierCard("vip", "monthly") + "</div>";
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">Compare All Three Tiers</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    } else if (outcome === "out-of-state-priority") {
      recommendedTier = "vip";
      var desiredName = answers.goal === "concierge" ? "Concierge" : "Inner Circle";
      html = banner("Your recommendation, " + name, "Begin with VIP Membership today",
        "You are warmly invited to begin feeling like yourself again with VIP Membership today, with a clear plan, monthly live access to Dr. Walton, and women who truly get it beside you. Private consultations in " + desiredName + " are currently offered in Idaho and Washington, so we have noted your interest in " + desiredName + " and will let you know as soon as Dr. Walton can care for you privately where you live.");
      html += '<div class="toggle-row"><div class="toggle" role="group" aria-label="Result billing option" data-billing-toggle="result">' +
        '<button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>' +
        '<button type="button" data-billing="pif12" aria-pressed="false">12-Month Paid in Full</button>' +
        "</div></div>";
      html += '<div id="result-tier-wrap">' + renderTierCard("vip", "monthly") + "</div>";
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">Compare All Three Tiers</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    } else if (outcome === "tier-inner-circle") {
      recommendedTier = "inner-circle";
      html = banner("Your recommendation, " + name, "Inner Circle is your ideal path in " + CLINICAL_STATES[answers.state],
        "Inner Circle is offered by application. Your interest has been shared with Dr. Walton's team, and we will reach out personally with next steps and Founder code details.");
      html += '<div class="toggle-row"><div class="toggle" role="group" aria-label="Result billing option" data-billing-toggle="result">' +
        '<button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>' +
        '<button type="button" data-billing="pif12" aria-pressed="false">12-Month Paid in Full</button>' +
        "</div></div>";
      html += '<div id="result-tier-wrap">' + renderTierCard("inner-circle", "monthly") + "</div>";
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">Compare All Three Tiers</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    } else {
      recommendedTier = "concierge";
      html = banner("Your recommendation, " + name, "Concierge is your ideal path in " + CLINICAL_STATES[answers.state],
        "Concierge is our most personal level of care, offered by application. Your interest has been shared with Dr. Walton's team, and we will reach out personally with next steps and Founder code details.");
      html += '<div class="toggle-row"><div class="toggle" role="group" aria-label="Result billing option" data-billing-toggle="result">' +
        '<button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>' +
        '<button type="button" data-billing="pif12" aria-pressed="false">12-Month Paid in Full</button>' +
        "</div></div>";
      html += '<div id="result-tier-wrap">' + renderTierCard("concierge", "monthly") + "</div>";
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">Compare All Three Tiers</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    }

    result.innerHTML = html;
    result.hidden = false;
    form.hidden = true;
    result.setAttribute("data-outcome", outcome);

    if (answers.age === "yes") {
      var hp = form.querySelector('input[name="website"]');
      postLead({
        firstName: answers.firstName || "",
        email: answers.email || "",
        state: answers.state || "",
        stateName: STATE_NAMES[answers.state] || answers.state || "",
        goal: answers.goal || "",
        tier: recommendedTier,
        age: answers.age || "",
        readiness: !!answers.readiness,
        outcome: outcome,
        suggestedTags: suggestedTagsForOutcome(outcome, answers.goal),
        website: hp ? hp.value : "",
        elapsedMs: Date.now() - finderStartedAt,
        page: location.href,
        referrer: document.referrer || ""
      });
    }

    result.querySelectorAll('[data-billing-toggle="result"] button').forEach(function (btn) {
      btn.addEventListener("click", function () {
        result.querySelectorAll('[data-billing-toggle="result"] button').forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        var wrap = document.getElementById("result-tier-wrap");
        if (wrap) wrap.innerHTML = renderTierCard(recommendedTier, btn.getAttribute("data-billing"));
      });
    });

    var retake = result.querySelector("[data-retake]");
    if (retake) retake.addEventListener("click", resetQuiz);

    if (finderCtrl) finderCtrl.scrollTop();
    var heading = result.querySelector("h3");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }

  function resetQuiz() {
    answers = {};
    form.reset();
    result.hidden = true;
    result.innerHTML = "";
    form.hidden = false;
    showStep(1);
    if (finderCtrl) finderCtrl.scrollTop();
  }

  function setupQuiz() {
    if (!form) return;
    populateStates(document.getElementById("state"));
    document.getElementById("quiz-next").addEventListener("click", function () {
      if (!validateStep(step)) return;
      if (step < 4) { showStep(step + 1); } else { showResult(); }
    });
    document.getElementById("quiz-back").addEventListener("click", function () { if (step > 1) showStep(step - 1); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("change", function () { setError(""); });
    showStep(1);
  }

  /* ---------- Direct Tier Reservation / Concierge Application Modal ---------- */
  function setupReserveModal() {
    var modalEl = document.getElementById("reserve-modal");
    var rForm = document.getElementById("reserve-form");
    var rDone = document.getElementById("reserve-done");
    if (!modalEl || !rForm) return;

    populateStates(document.getElementById("reserve-state"));
    var reserveStartedAt = Date.now();
    reserveCtrl = createModalController(modalEl, function () { reserveStartedAt = Date.now(); });

    function isApplicationTier(tierId) {
      return tierId === "inner-circle" || tierId === "concierge";
    }

    function paintReserveTier(tierId) {
      var tier = TIERS[tierId] || TIERS.vip;
      var application = isApplicationTier(tier.id);
      var billing = document.getElementById("reserve-billing-input").value || currentBillingMode;
      var p = tier[billing] || tier[currentBillingMode];
      var unit = billing === "pif12" ? "/yr paid in full" : "/mo + $" + ONBOARDING_FEE + " onboarding";
      var shown = FOUNDING_OPEN ? p.founding : p.regular;
      var tierName = FOUNDING_OPEN ? tier.foundingName : tier.name;

      document.getElementById("reserve-tier-input").value = tier.id;
      document.getElementById("reserve-application-tier-wrap").hidden = !application;
      if (application) document.getElementById("reserve-application-tier").value = tier.id;
      document.getElementById("reserve-eyebrow").textContent = application ? tier.name + " Application" : "Founding Member Reservation";
      document.getElementById("reserve-title").textContent = application ? "Apply for " + tier.name : "Reserve Your Founding Seat";
      document.getElementById("reserve-lead").textContent = application
        ? tier.name + " is offered by application. Share your details below and Dr. Walton's team will reach out personally with next steps."
        : "Leave your details below to hold your Founding Member invitation. Our team will send your Founder code and enrollment link when doors open.";
      document.getElementById("reserve-tier-label").textContent = tierName;
      document.getElementById("reserve-price-label").textContent = (FOUNDING_OPEN ? "Founder rate: " : "Rate: ") + money(shown) + unit;
      document.getElementById("reserve-submit").textContent = application ? "Submit " + tier.name + " Application" : "Reserve Your Founding Seat";
      document.getElementById("reserve-notes-wrap").hidden = !application;
      document.getElementById("reserve-error").textContent = "";
    }

    function openForTier(tierId, trigger) {
      document.getElementById("reserve-billing-input").value = currentBillingMode;
      paintReserveTier(tierId);

      rForm.hidden = false;
      rDone.hidden = true;
      rDone.innerHTML = "";
      reserveCtrl.open(trigger);
    }

    document.querySelectorAll("[data-open-reserve]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openForTier(btn.getAttribute("data-open-reserve"), btn);
      });
    });

    var applicationTierSelect = document.getElementById("reserve-application-tier");
    if (applicationTierSelect) {
      applicationTierSelect.addEventListener("change", function () {
        paintReserveTier(applicationTierSelect.value);
      });
    }

    modalEl.querySelectorAll("[data-close-reserve]").forEach(function (el) {
      el.addEventListener("click", function () { reserveCtrl.close(); });
    });

    rForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var tierId = document.getElementById("reserve-tier-input").value;
      var billing = document.getElementById("reserve-billing-input").value;
      var firstName = document.getElementById("reserve-first-name").value.trim();
      var email = document.getElementById("reserve-email").value.trim();
      var state = document.getElementById("reserve-state").value;
      var notes = (document.getElementById("reserve-notes").value || "").trim();
      var hp = document.getElementById("reserve-website");
      var err = document.getElementById("reserve-error");

      if (!firstName) { err.textContent = "Please enter your first name."; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please enter a valid email address."; return; }
      if (!state) { err.textContent = "Please select your state of residence."; return; }
      err.textContent = "";

      var tier = TIERS[tierId] || TIERS.vip;
      var application = isApplicationTier(tierId);
      var outcome = application ? ("apply-" + tierId) : ("reserve-" + tierId);
      var applicationTag = tierId === "inner-circle" ? "vitalism-inner-circle-application" : "vitalism-concierge-application";
      var tags = ["vitalism-club-lead", "vitalism-interest-" + tierId, application ? applicationTag : "vitalism-founding-reserve"];
      if (application) {
        var tierNote = "Application tier: " + tier.name;
        notes = notes ? tierNote + ". " + notes : tierNote;
      }

      postLead({
        firstName: firstName,
        email: email,
        state: state,
        stateName: STATE_NAMES[state] || state,
        goal: tierId,
        tier: tierId,
        billingMode: billing,
        notes: notes,
        age: "yes",
        readiness: true,
        outcome: outcome,
        suggestedTags: tags,
        website: hp ? hp.value : "",
        elapsedMs: Date.now() - reserveStartedAt,
        page: location.href,
        referrer: document.referrer || ""
      });

      rForm.hidden = true;
      rDone.hidden = false;
      rDone.innerHTML =
        '<span class="eyebrow">' + (application ? "Application Received" : "Founding Seat Reserved") + "</span>" +
        "<h3>Thank you, " + esc(firstName) + "</h3>" +
        "<p>" + (application
          ? "Your " + esc(tier.name) + " application has been received. Dr. Walton's team will review your request and follow up by email with next steps and Founder code details."
          : "Your Founding Member invitation for " + esc(tier.name) + " is reserved. We will send your Founder code and enrollment link to " + esc(email) + " when doors open.") +
        "</p>" +
        '<button type="button" class="btn btn--gold" data-close-reserve-done>Done</button>';

      var doneBtn = rDone.querySelector("[data-close-reserve-done]");
      if (doneBtn) doneBtn.addEventListener("click", function () { reserveCtrl.close(); });
      reserveCtrl.scrollTop();
    });
  }

  function setupFinderModal() {
    var modalEl = document.getElementById("finder-modal");
    if (!modalEl) return;
    finderCtrl = createModalController(modalEl, function () { finderStartedAt = Date.now(); });

    document.querySelectorAll("[data-open-finder]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); finderCtrl.open(btn); });
    });
    modalEl.querySelectorAll("[data-close-finder]").forEach(function (el) {
      el.addEventListener("click", function () { finderCtrl.close(); });
    });
    result.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      e.preventDefault();
      var id = a.getAttribute("href");
      finderCtrl.clearTrigger();
      finderCtrl.close();
      var dest = document.querySelector(id);
      if (dest) {
        dest.scrollIntoView({ behavior: "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", id);
      }
    });
    if (window.location.hash === "#quiz") finderCtrl.open(null);
  }

  function setupReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupToggles();
    applyTierBilling("monthly");
    setupQuiz();
    setupFinderModal();
    setupReserveModal();
    setupReveal();
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  });
})();
