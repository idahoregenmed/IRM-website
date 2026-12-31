/* The Vitalism Club content on idahoregenmed.com/the-vitalism-club (from the standalone site script) */
(function () {
  "use strict";

  var money = function (n) { return "$" + n.toLocaleString("en-US"); };

  /* ---------- VIP Membership billing toggle (prices shown openly) ---------- */
  /* Monthly-equivalent rate shown large; paid-in-full total shown beneath. */
  var VIP_PRICING = {
    founding: {
      monthly: { rate: 199, total: 199 },
      pif12: { rate: 149, total: 1788 }
    },
    regular: {
      monthly: { rate: 299, total: 299 },
      pif12: { rate: 249, total: 2988 }
    }
  };
  /* Flip to false when Founder Invitations close: the single card then shows the standard
     VIP Membership rates ($299 / $249) with no strikethrough. */
  var FOUNDING_OPEN = true;

  function applyVipBilling(mode) {
    if (mode !== "monthly" && mode !== "pif12") mode = "monthly";
    var founding = VIP_PRICING.founding[mode];
    var regular = VIP_PRICING.regular[mode];
    var card = document.getElementById("vip-plan-card");
    if (!card) return;
    var title = card.querySelector("[data-vip-title]");
    var sub = card.querySelector("[data-vip-sub]");
    var was = card.querySelector("[data-vip-was]");
    var amt = card.querySelector("[data-vip-price]");
    var unit = card.querySelector("[data-vip-unit]");
    var eq = card.querySelector("[data-vip-equiv]");
    var lock = card.querySelector("[data-vip-lock]");

    if (FOUNDING_OPEN) {
      if (title) title.textContent = "Founder's VIP Membership";
      if (sub) sub.textContent = "Founding Member pricing.";
      if (amt) amt.textContent = money(founding.rate);
      if (was) {
        was.hidden = false;
        was.textContent = money(regular.rate);
        was.setAttribute("aria-label", "Regular rate " + money(regular.rate) + " per month");
      }
      if (eq) {
        if (mode === "monthly") {
          eq.textContent = "Save " + money(regular.rate - founding.rate) + "/mo as a Founding Member";
        } else {
          eq.textContent = money(founding.total) + " paid in full \u00b7 Save " + money(regular.total - founding.total);
        }
      }
      if (lock) { lock.hidden = false; lock.textContent = "Founding rate locked while continuously enrolled"; }
    } else {
      if (title) title.textContent = "VIP Membership";
      if (sub) sub.textContent = "The standard VIP Membership rate.";
      if (amt) amt.textContent = money(regular.rate);
      if (was) { was.hidden = true; was.textContent = ""; }
      if (eq) {
        eq.textContent = mode === "monthly" ? "Billed once per month" : money(regular.total) + " paid in full for 12 months";
      }
      if (lock) { lock.hidden = false; lock.textContent = "Same curriculum, community, and live Q&A"; }
    }
    if (unit) unit.textContent = "/mo";
    if (eq && mode === "pif12") {
      var bv = document.createElement("span");
      bv.className = "plan__best";
      bv.textContent = "Best value";
      eq.appendChild(document.createTextNode(" "));
      eq.appendChild(bv);
    }
    var heroRate = document.querySelector("[data-hero-rate]");
    if (heroRate) {
      heroRate.textContent = FOUNDING_OPEN
        ? "Founding Member rate from " + money(VIP_PRICING.founding.pif12.rate) + "/mo"
        : "VIP Membership from " + money(VIP_PRICING.regular.pif12.rate) + "/mo";
    }
    card.setAttribute("data-founding-open", FOUNDING_OPEN ? "true" : "false");
    /* Value anchor names the $199 Founding monthly rate: show it only in that view. */
    var anchor = card.querySelector("[data-vip-anchor]");
    if (anchor) anchor.hidden = !(FOUNDING_OPEN && mode === "monthly");
    var norefund = card.querySelector("[data-vip-norefund]");
    if (norefund) norefund.hidden = mode !== "pif12";
    var cancelNote = card.querySelector("[data-vip-cancel-note]");
    if (cancelNote) cancelNote.hidden = mode === "pif12";
    card.setAttribute("data-billing-mode", mode);
  }

  /* ---------- Clinical Add-On pricing (kept in JS, rendered only after the quiz) ---------- */
  var CLINICAL_SETUP_FEE = 295;
  /* Clinical Add-On rates are monthly equivalents; totals are the paid-in-full amounts. */
  var CLINICAL_TRACKS = [
    { id: "hormones", name: "Hormone Optimization", goals: ["hormones"],
      monthly: { founding: 499, regular: 599 },
      pif6: { founding: 475, regular: 575, foundingTotal: 2850, regularTotal: 3450 },
      pif12: { founding: 449, regular: 549, foundingTotal: 5388, regularTotal: 6588 } },
    { id: "sema", name: "GLP-1 Semaglutide", goals: ["glp1"],
      monthly: { founding: 599, regular: 699 },
      pif6: { founding: 575, regular: 675, foundingTotal: 3450, regularTotal: 4050 },
      pif12: { founding: 549, regular: 649, foundingTotal: 6588, regularTotal: 7788 } },
    { id: "tirz", name: "GLP-1 Tirzepatide", goals: ["glp1"],
      monthly: { founding: 799, regular: 899 },
      pif6: { founding: 775, regular: 875, foundingTotal: 4650, regularTotal: 5250 },
      pif12: { founding: 749, regular: 849, foundingTotal: 8988, regularTotal: 10188 } },
    { id: "combo-sema", name: "Hormones & Semaglutide", goals: ["both"],
      monthly: { founding: 749, regular: 849 },
      pif6: { founding: 725, regular: 825, foundingTotal: 4350, regularTotal: 4950 },
      pif12: { founding: 699, regular: 799, foundingTotal: 8388, regularTotal: 9588 } },
    { id: "combo-tirz", name: "Hormones & Tirzepatide", goals: ["both"],
      monthly: { founding: 949, regular: 1049 },
      pif6: { founding: 925, regular: 1025, foundingTotal: 5550, regularTotal: 6150 },
      pif12: { founding: 899, regular: 999, foundingTotal: 10788, regularTotal: 11988 } }
  ];
  var CLINICAL_PIF = {
    pif6: { months: 6, save: 439 },
    pif12: { months: 12, save: 895 }
  };
  var CLINICAL_STATES = { ID: "Idaho", WA: "Washington" };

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

  function setupToggles() {
    document.querySelectorAll('[data-billing-toggle="vip"] button').forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll('[data-billing-toggle="vip"] button').forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        applyVipBilling(btn.getAttribute("data-billing"));
      });
    });
  }

  /* ---------- Quiz ---------- */
  var form = document.getElementById("membership-finder");
  var result = document.getElementById("quiz-result");
  var step = 1;
  var answers = {};

  function steps() { return Array.prototype.slice.call(form.querySelectorAll(".quiz__step")); }

  function showStep(n) {
    step = n;
    steps().forEach(function (fs) { fs.hidden = Number(fs.getAttribute("data-step")) !== n; });
    form.querySelectorAll(".quiz__progress span").forEach(function (s, i) { s.classList.toggle("is-done", i < n); });
    document.getElementById("quiz-count").textContent = "Step " + n + " of 4";
    document.getElementById("quiz-back").hidden = n === 1;
    document.getElementById("quiz-next").textContent = n === 4 ? "Reveal My Recommendation" : "Continue";
    setError("");
  }

  function setError(msg) { document.getElementById("quiz-error").textContent = msg || ""; }

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function validateStep(n) {
    if (n === 1) {
      answers.goal = checkedValue("goal");
      if (!answers.goal) { setError("Please choose your primary goal to continue."); return false; }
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
        setError("Please confirm you understand how Clinical Add-Ons begin."); return false;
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

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function clinicalFine(mode) {
    var founding = FOUNDING_OPEN ? " Founding rates are limited and locked in while continuously enrolled." : "";
    if (mode === "pif6") return "$0 setup fee on 6-month paid-in-full plans. Save " + money(CLINICAL_PIF.pif6.save) + " compared with paying monthly for 6 months plus the " + money(CLINICAL_SETUP_FEE) + " setup fee." + founding;
    if (mode === "pif12") return "$0 setup fee on 12-month paid-in-full plans. Save " + money(CLINICAL_PIF.pif12.save) + " compared with paying monthly for 12 months plus the " + money(CLINICAL_SETUP_FEE) + " setup fee." + founding;
    return "The " + money(CLINICAL_SETUP_FEE) + " clinical setup fee applies to monthly clinical plans only." + founding;
  }

  function renderClinicalGrid(mode) {
    if (mode !== "pif6" && mode !== "pif12") mode = "monthly";
    var isMonthly = mode === "monthly";
    var html = CLINICAL_TRACKS.map(function (t) {
      var match = t.goals.indexOf(answers.goal) !== -1;
      var p = t[mode];
      var shown = FOUNDING_OPEN ? p.founding : p.regular;
      var price = '<div class="addon__price">' +
        (FOUNDING_OPEN ? '<s class="addon__was" aria-label="Regular rate ' + money(p.regular) + ' per month">' + money(p.regular) + "</s>" : "") +
        '<strong class="addon__amount">' + money(shown) + "<small>/mo</small></strong>" +
        "</div>";
      var detail;
      if (isMonthly) {
        detail = "+ " + money(CLINICAL_SETUP_FEE) + " setup fee";
      } else {
        var total = FOUNDING_OPEN ? p.foundingTotal : p.regularTotal;
        detail = money(total) + " paid in full \u00b7 Save " + money(CLINICAL_PIF[mode].save) + " vs. Monthly \u00b7 $0 setup fee";
      }
      return '<article class="addon' + (match ? " is-match" : "") + '" data-track="' + t.id + '" data-billing-mode="' + mode + '">' +
        (match ? '<span class="addon__match">Recommended for your goal</span>' : "") +
        "<h4>" + t.name + "</h4>" +
        price +
        '<p class="addon__setup">' + detail + "</p>" +
        "</article>";
    }).join("");
    html += '<article class="addon addon--info"><h4>Everything Included in Your Clinical Care</h4><ul>' +
      "<li><strong>Physician-Prescribed Medications, Delivered:</strong> shipped discreetly and temperature-controlled to your door</li>" +
      "<li><strong>Targeted Lab Testing:</strong> hormone and metabolic panels tailored to your track</li>" +
      "<li><strong>Private Physician Consultations with Dr. Walton:</strong> a dedicated post-lab review plus ongoing private check-ins</li>" +
      "<li><strong>Live Clinical Q&amp;As:</strong> monthly physician sessions on hormones and metabolic health</li>" +
      "</ul></article>";
    return html;
  }

  function banner(eyebrow, title, text) {
    return '<div class="result__banner"><span class="eyebrow">' + eyebrow + "</span><h3>" + title + "</h3><p>" + text + "</p></div>";
  }

  function showResult() {
    var name = esc(answers.firstName);
    var inClinicalState = Object.prototype.hasOwnProperty.call(CLINICAL_STATES, answers.state);
    var html = "";

    if (answers.age !== "yes") {
      html = banner("Thank you, " + name, "The Vitalism Club is for adults 18 and older",
        "Clinical Add-Ons are available only to adults 18 and older. Please reach out to our team at 208-370-2380 with any questions.");
    } else if (answers.goal === "vip") {
      html = banner("Your recommendation, " + name, "The VIP Membership is your ideal path",
        "You chose the VIP Membership only. It includes your curated longevity library, private member community, Monthly Live VIP Q&amp;A, bespoke quarterly Vitality Resets, your Monthly Vitality Check-In, and a Midpoint Snapshot at Month 6 comparing your Day-1 scores to where you are now. If you ever want clinical support, you can retake the Membership Finder.");
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">See VIP Membership Pricing</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    } else if (!inClinicalState) {
      html = banner("Your recommendation, " + name, "Begin with the VIP Membership",
        "Members in Idaho and Washington can explore the full range of Clinical Add-On options right away. You are warmly invited to join the VIP Membership now and receive priority notification as Dr. Walton's clinical licensure expands.");
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">See VIP Membership Pricing</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    } else {
      html = banner("Your personalized recommendation, " + name, "Your Clinical Add-On options in " + CLINICAL_STATES[answers.state],
        "Your personalized Clinical Add-On pricing is shown below" + (FOUNDING_OPEN ? " with Founding Member rates beside the regular rates" : "") + ". The options recommended for your goal are highlighted. Dr. Walton personally reviews your labs before any Clinical Add-On begins. Clinical Add-Ons are added alongside the VIP Membership.");
      html += '<div class="toggle-row"><div class="toggle" role="group" aria-label="Clinical Add-On billing option" data-billing-toggle="clinical">' +
        '<button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>' +
        '<button type="button" data-billing="pif6" aria-pressed="false">6-Month Paid in Full</button>' +
        '<button type="button" data-billing="pif12" aria-pressed="false">12-Month Paid in Full</button>' +
        "</div></div>";
      html += '<div class="addon-grid" id="clinical-grid">' + renderClinicalGrid("monthly") + "</div>";
      html += '<p class="result__fine" id="clinical-fine">' + clinicalFine("monthly") + "</p>";
      html += '<div class="result__actions"><a class="btn btn--gold" href="#membership">See VIP Membership Pricing</a><button type="button" class="btn btn--ghost" data-retake>Start Over</button></div>';
    }

    result.innerHTML = html;
    sendFinderLead();
    result.hidden = false;
    form.hidden = true;
    result.setAttribute("data-outcome", answers.age !== "yes" ? "minor" : answers.goal === "vip" ? "vip" : !inClinicalState ? "priority" : "unlocked");

    result.querySelectorAll('[data-billing-toggle="clinical"] button').forEach(function (btn) {
      btn.addEventListener("click", function () {
        result.querySelectorAll('[data-billing-toggle="clinical"] button').forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        var mode = btn.getAttribute("data-billing");
        document.getElementById("clinical-grid").innerHTML = renderClinicalGrid(mode);
        var fine = document.getElementById("clinical-fine");
        if (fine) fine.textContent = clinicalFine(mode);
      });
    });
    var retake = result.querySelector("[data-retake]");
    if (retake) retake.addEventListener("click", resetQuiz);

    scrollModalTop();
    var heading = result.querySelector("h3");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }

  var modal = document.getElementById("finder-modal");
  var dialog = modal ? modal.querySelector(".finder-modal__dialog") : null;
  var lastTrigger = null;
  var closeTimer = null;

  function scrollModalTop() { if (dialog) dialog.scrollTop = 0; }

  function resetQuiz() {
    answers = {};
    form.reset();
    result.hidden = true;
    result.innerHTML = "";
    form.hidden = false;
    showStep(1);
    scrollModalTop();
  }

  /* ---------- Membership Finder modal ---------- */
  function focusables() {
    return Array.prototype.slice.call(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.closest("[hidden]") && el.offsetParent !== null; });
  }

  function openModal(trigger) {
    if (!modal) return;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    lastTrigger = trigger || document.activeElement;
    modal.removeAttribute("inert");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("vc-modal-open");
    // next frame so the transition runs from the closed state
    requestAnimationFrame(function () {
      modal.classList.add("is-open");
      var target = !result.hidden ? (result.querySelector("h3") || dialog) : (form.querySelector(".quiz__step:not([hidden]) input, .quiz__step:not([hidden]) select") || dialog);
      try { target.focus({ preventScroll: true }); } catch (e) { dialog.focus(); }
    });
  }

  function closeModal() {
    if (!modal || modal.getAttribute("aria-hidden") === "true") return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("inert", "");
    document.body.classList.remove("vc-modal-open");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer = setTimeout(function () { closeTimer = null; }, reduce ? 0 : 320);
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus({ preventScroll: true });
  }

  function setupModal() {
    if (!modal) return;
    modal.setAttribute("inert", "");
    document.querySelectorAll("[data-open-finder]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); openModal(btn); });
    });
    modal.querySelectorAll("[data-close-finder]").forEach(function (el) {
      el.addEventListener("click", function () { closeModal(); });
    });
    // Links inside the result (e.g. See VIP Membership Pricing) close the modal, then follow the anchor
    result.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      e.preventDefault();
      var id = a.getAttribute("href");
      lastTrigger = null;
      closeModal();
      var dest = document.querySelector(id);
      if (dest) {
        dest.scrollIntoView({ behavior: "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", id);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (modal.getAttribute("aria-hidden") === "true") return;
      if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
      if (e.key === "Tab") {
        var f = focusables();
        if (!f.length) { e.preventDefault(); dialog.focus(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    });
    if (window.location.hash === "#quiz") openModal(null);
  }

  function setupQuiz() {
    if (!form) return;
    var sel = document.getElementById("state");
    STATES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s[0];
      o.textContent = s[1];
      sel.appendChild(o);
    });
    document.getElementById("quiz-next").addEventListener("click", function () {
      if (!validateStep(step)) return;
      if (step < 4) { showStep(step + 1); } else { showResult(); }
    });
    document.getElementById("quiz-back").addEventListener("click", function () { if (step > 1) showStep(step - 1); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("change", function () { setError(""); });
    showStep(1);
  }

  /* ---------- Membership Finder lead capture (GoHighLevel via idahoregenmed.com) ---------- */
  var LEAD_ENDPOINT = "/api/vitalism-lead";
  var finderStartedAt = Date.now();
  var GOAL_LABELS = { vip: "VIP Membership Only", hormones: "Hormone Optimization", glp1: "GLP-1 Metabolic Support", both: "Both (Hormone Optimization plus GLP-1 support)" };
  var STATE_NAMES = {};
  STATES.forEach(function (s) { STATE_NAMES[s[0]] = s[1]; });

  function finderOutcome() {
    var inClinicalState = Object.prototype.hasOwnProperty.call(CLINICAL_STATES, answers.state);
    if (answers.goal === "vip") return "vip";
    if (!inClinicalState) return "out-of-state-priority";
    if (answers.goal === "hormones") return "hormones";
    if (answers.goal === "glp1") return "glp1";
    return "combo";
  }

  function sendFinderLead() {
    /* Adults only: never send anyone who selected under 18. */
    if (answers.age !== "yes") return;
    var hp = form.querySelector('input[name="website"]');
    var outcome = finderOutcome();
    var payload = {
      firstName: answers.firstName || "",
      email: answers.email || "",
      state: answers.state || "",
      stateName: STATE_NAMES[answers.state] || answers.state || "",
      goal: answers.goal || "",
      age: answers.age || "",
      readiness: !!answers.readiness,
      outcome: outcome,
      website: hp ? hp.value : "",
      elapsedMs: Date.now() - finderStartedAt,
      page: location.href,
      referrer: document.referrer || ""
    };
    /* Fire and forget: the visitor always sees their result, even if saving fails. */
    try {
      fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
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
    applyVipBilling("monthly");
    setupQuiz();
    setupModal();
    setupReveal();
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  });
})();
