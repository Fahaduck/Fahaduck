/* ==========================================================================
   EDIT ME FIRST — Project estimator configuration
   --------------------------------------------------------------------------
   Every price, timeline, multiplier and note used by the Project estimator on
   the site lives in this one object. Change numbers here. Nothing else on the
   page needs to be edited.

   The values below are EXAMPLE RATES, not Fahad's real pricing. Keep
   isExample: true. With it on, the estimator shows the "Example rates" tag
   and the "not a quote" note. Set it to false only after real numbers are in.
   ========================================================================== */
var ESTIMATOR_CONFIG = {
  isExample: true,
  currencySymbol: "$",
  rangeSpread: 0.35, // top of the price range = low x (1 + rangeSpread)
  weekSpread: 0.35, // top of the week range = low weeks x (1 + weekSpread)
  minWeeks: 2,
  types: [
    { value: "mvp", label: "SaaS MVP", base: 4500, weeks: 4 },
    { value: "landing", label: "Landing page or redesign", base: 1800, weeks: 2 },
    { value: "design", label: "Design system and UI kit", base: 6500, weeks: 5 },
    { value: "perf", label: "Performance and Core Web Vitals rescue", base: 2400, weeks: 2 }
  ],
  speeds: [
    { value: "standard", label: "Standard", costMultiplier: 1, timeMultiplier: 1 },
    { value: "fast", label: "Fast-track with a second engineer", costMultiplier: 1.3, timeMultiplier: 0.72 },
    { value: "relaxed", label: "Relaxed, six weeks or more", costMultiplier: 0.92, timeMultiplier: 1.15 }
  ],
  addons: [
    { value: "auth", label: "Auth and billing", cost: 1800, weeks: 1 },
    { value: "ai", label: "AI workflow", cost: 2200, weeks: 2 },
    { value: "realtime", label: "Real-time features", cost: 2000, weeks: 1.5 },
    { value: "admin", label: "Admin dashboard", cost: 1400, weeks: 1 },
    { value: "integrations", label: "Third-party integrations (CRM, ERP)", cost: 1600, weeks: 1 },
    { value: "migration", label: "Data migration", cost: 1200, weeks: 1 }
  ],
  exampleNote: "Example rates only — not a quote. Final scope, price and payment terms are agreed in writing before work starts."
};

/* ==========================================================================
   Fahad Rehmani — profile site behaviour
   Sections: helpers, load sequence, smooth scroll, reveal, field kit tools.
   Everything runs client-side. No network calls, no tracking.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Copy to clipboard (with fallback) ---------- */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text, btn) {
    function done(ok) {
      if (!btn) return;
      if (!btn.getAttribute("data-label")) btn.setAttribute("data-label", btn.textContent);
      var label = btn.getAttribute("data-label");
      btn.textContent = ok ? "Copied" : "Copy failed";
      window.setTimeout(function () { btn.textContent = label; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Hero load sequence (one moment, then quiet) ---------- */
  function markReady() { document.body.classList.add("ready"); }
  if (document.readyState === "complete") markReady();
  else window.addEventListener("load", markReady);
  window.setTimeout(markReady, 900);

  /* ---------- Nav state + scroll progress ---------- */
  var nav = $("#site-nav");
  var progress = $("#progress");
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (nav) nav.classList.toggle("scrolled", y > 12);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(1, y / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Smooth scroll (Lenis when available, native otherwise) ---------- */
  var lenis = null;
  if (!reduceMotion && typeof window.Lenis === "function") {
    try {
      lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      (function raf(time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      })(0);
    } catch (e) {
      lenis = null;
    }
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -76 });
      else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (window.history && history.replaceState) history.replaceState(null, "", hash);
    });
  });

  /* ---------- Reveal blocks on scroll ---------- */
  var revealEls = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---------- Field kit tabs ---------- */
  var tabs = $$(".kit-tab");
  function activateTab(tab) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", selected ? "true" : "false");
      t.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); activateTab(next); next.focus(); }
    });
  });

  /* ======================================================================
     Tool 1 — Project estimator
     All numbers come from ESTIMATOR_CONFIG at the top of this file.
     The HTML holds only empty selects and a fieldset; labels, prices and
     timelines are built here from the config.
     ====================================================================== */
  var estType = $("#est-type");
  var estSpeed = $("#est-speed");
  if (estType && estSpeed && $("#est-range")) {
    var cfg = ESTIMATOR_CONFIG;
    var fmt = function (n) { return cfg.currencySymbol + Math.round(n).toLocaleString("en-US"); };
    var estBrief = "";

    var fillSelect = function (select, items) {
      select.innerHTML = "";
      items.forEach(function (item) {
        var opt = document.createElement("option");
        opt.value = item.value;
        opt.textContent = item.label;
        select.appendChild(opt);
      });
    };
    fillSelect(estType, cfg.types);
    fillSelect(estSpeed, cfg.speeds);

    var addonsBox = $("#est-addons");
    var estAddons = [];
    if (addonsBox) {
      cfg.addons.forEach(function (addon) {
        var label = document.createElement("label");
        label.className = "check";
        var box = document.createElement("input");
        box.type = "checkbox";
        box.className = "est-addon";
        box.value = addon.value;
        label.appendChild(box);
        label.appendChild(document.createTextNode(" " + addon.label));
        addonsBox.appendChild(label);
        estAddons.push({ box: box, cost: addon.cost, weeks: addon.weeks, label: addon.label });
      });
    }

    var findOption = function (items, value) {
      for (var i = 0; i < items.length; i++) if (items[i].value === value) return items[i];
      return items[0];
    };

    var computeEstimate = function () {
      var type = findOption(cfg.types, estType.value);
      var speed = findOption(cfg.speeds, estSpeed.value);
      var addCost = 0;
      var addWeeks = 0;
      var picked = [];
      estAddons.forEach(function (addon) {
        if (addon.box.checked) {
          addCost += addon.cost;
          addWeeks += addon.weeks;
          picked.push(addon.label);
        }
      });
      var low = (type.base + addCost) * speed.costMultiplier;
      var high = low * (1 + cfg.rangeSpread);
      var weeksLow = Math.max(cfg.minWeeks, Math.round((type.weeks + addWeeks) * speed.timeMultiplier));
      var weeksHigh = Math.max(weeksLow + 1, Math.round(weeksLow * (1 + cfg.weekSpread)));

      $("#est-range").textContent = fmt(low) + " – " + fmt(high);
      $("#est-weeks").textContent = "≈ " + weeksLow + "–" + weeksHigh + " weeks of build time";
      $("#est-base").textContent = fmt(type.base);
      $("#est-addons-summary").textContent = picked.length ? picked.length + " selected · " + fmt(addCost) : "none";
      $("#est-speed-label").textContent = speed.label;

      var tag = $("#est-tag");
      if (tag) tag.hidden = !cfg.isExample;
      var note = $("#est-terms");
      if (note) {
        note.hidden = !cfg.isExample;
        note.textContent = cfg.exampleNote;
      }

      var lines = [
        "Project brief",
        "Type: " + type.label,
        "Add-ons: " + (picked.length ? picked.join(", ") : "none"),
        "Timeline: " + speed.label,
        "Estimate: " + fmt(low) + " – " + fmt(high) + " · " + weeksLow + "–" + weeksHigh + " weeks"
      ];
      if (cfg.isExample) lines.push("Rates shown are example rates, not a quote.");
      lines.push("", "Sent from the field kit at https://fahaduck.github.io/Fahaduck/");
      estBrief = lines.join("\n");

      var mail = $("#est-mail");
      if (mail) {
        mail.href = "mailto:fahad.rehmani.dev@gmail.com?subject=" +
          encodeURIComponent("Project brief: " + type.label) +
          "&body=" + encodeURIComponent(estBrief);
      }
    };

    estType.addEventListener("change", computeEstimate);
    estSpeed.addEventListener("change", computeEstimate);
    estAddons.forEach(function (addon) { addon.box.addEventListener("change", computeEstimate); });
    var estCopy = $("#est-copy");
    if (estCopy) estCopy.addEventListener("click", function () { computeEstimate(); copyText(estBrief, estCopy); });
    computeEstimate();
  }

  /* ======================================================================
     Tool 2 — JSON to TypeScript
     ====================================================================== */
  var jsonIn = $("#json-in");
  var jsonOut = $("#json-out");
  var jsonErr = $("#json-error");
  var jsonName = $("#json-name");

  function pascal(str) {
    var s = String(str || "").replace(/[^A-Za-z0-9]+/g, " ").trim();
    if (!s) return "Value";
    var out = s.split(" ").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join("");
    if (/^[0-9]/.test(out)) out = "T" + out;
    return out;
  }
  function singularWord(str) {
    if (/ies$/i.test(str)) return str.replace(/ies$/i, "y");
    if (/(ses|xes|zes|ches|shes)$/i.test(str)) return str.replace(/es$/i, "");
    if (/s$/i.test(str) && !/ss$/i.test(str)) return str.replace(/s$/i, "");
    return str + " item";
  }
  function propKey(k) { return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k); }
  function isPlainObject(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function unionTypes(types) {
    var seen = [];
    var hasNull = false;
    types.forEach(function (t) {
      if (t === "null") { hasNull = true; return; }
      if (seen.indexOf(t) === -1) seen.push(t);
    });
    if (seen.length === 0) return hasNull ? "unknown | null" : "unknown";
    if (hasNull) seen.push("null");
    return seen.join(" | ");
  }
  function generateTs(rootNameRaw, value) {
    var rootName = pascal(rootNameRaw || "Root");
    var defs = [];
    var used = {};

    function uniqueName(base) {
      if (!used[base]) { used[base] = 1; return base; }
      used[base] += 1;
      return base + used[base];
    }

    function objectType(objs, hint) {
      var name = uniqueName(pascal(hint));
      var def = { name: name, props: [] };
      defs.push(def);
      var keys = [];
      objs.forEach(function (o) {
        Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
      });
      keys.forEach(function (k) {
        var present = [];
        objs.forEach(function (o) {
          if (Object.prototype.hasOwnProperty.call(o, k) && o[k] !== undefined) present.push(o[k]);
        });
        var types = present.map(function (v) { return typeOf(v, k); });
        def.props.push({
          key: k,
          type: unionTypes(types),
          optional: present.length !== objs.length
        });
      });
      return name;
    }

    function typeOf(v, hint) {
      if (v === null) return "null";
      if (Array.isArray(v)) {
        if (v.length === 0) return "unknown[]";
        var nonNull = v.filter(function (x) { return x !== null; });
        var hadNull = nonNull.length !== v.length;
        var itemHint = singularWord(hint);
        var itemType;
        if (nonNull.length === 0) {
          itemType = "unknown | null";
        } else if (nonNull.every(isPlainObject)) {
          itemType = objectType(nonNull, itemHint);
        } else {
          itemType = unionTypes(nonNull.map(function (x) { return typeOf(x, itemHint); }));
          if (hadNull) itemType = unionTypes([itemType, "null"]);
        }
        var wrap = /\s\|\s/.test(itemType);
        return (wrap ? "(" + itemType + ")" : itemType) + "[]";
      }
      if (isPlainObject(v)) return objectType([v], hint);
      if (typeof v === "string") return "string";
      if (typeof v === "number") return "number";
      if (typeof v === "boolean") return "boolean";
      return "unknown";
    }

    var rootType = typeOf(value, rootName);
    var lines = [];
    if (rootType !== rootName) lines.push("export type " + rootName + " = " + rootType + ";");
    defs.forEach(function (def, index) {
      if (index > 0) lines.push("");
      lines.push("export interface " + def.name + " {");
      def.props.forEach(function (p) {
        lines.push("  " + propKey(p.key) + (p.optional ? "?" : "") + ": " + p.type + ";");
      });
      lines.push("}");
    });
    return lines.join("\n");
  }

  if (jsonIn && jsonOut) {
    var jsonTs = "";
    var updateJson = function () {
      var value;
      try {
        value = JSON.parse(jsonIn.value);
      } catch (e) {
        if (jsonErr) {
          jsonErr.hidden = false;
          jsonErr.textContent = "This is not valid JSON yet. Look for a missing comma, quote or bracket.";
        }
        return;
      }
      try {
        jsonTs = generateTs(jsonName ? jsonName.value : "Root", value);
        jsonOut.textContent = jsonTs;
        if (jsonErr) { jsonErr.hidden = true; jsonErr.textContent = ""; }
      } catch (e) {
        if (jsonErr) { jsonErr.hidden = false; jsonErr.textContent = "Could not build types from this JSON."; }
      }
    };
    jsonIn.addEventListener("input", updateJson);
    if (jsonName) jsonName.addEventListener("input", updateJson);

    var jsonCopy = $("#json-copy");
    if (jsonCopy) jsonCopy.addEventListener("click", function () { copyText(jsonTs, jsonCopy); });
    var jsonDownload = $("#json-download");
    if (jsonDownload) {
      jsonDownload.addEventListener("click", function () {
        if (!jsonTs) return;
        var blob = new Blob([jsonTs + "\n"], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = (pascal(jsonName ? jsonName.value : "types").toLowerCase() || "types") + ".types.ts";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      });
    }
    updateJson();
  }

  /* ======================================================================
     Tool 3 — UTM builder
     ====================================================================== */
  var utmOut = $("#utm-out");
  if (utmOut) {
    var utmMap = [
      ["#utm-source", "utm_source"],
      ["#utm-medium", "utm_medium"],
      ["#utm-campaign", "utm_campaign"],
      ["#utm-term", "utm_term"],
      ["#utm-content", "utm_content"]
    ];

    var markUtmInvalid = function (message) {
      utmOut.textContent = message;
      var open = $("#utm-open");
      if (open) {
        open.setAttribute("href", "#");
        open.setAttribute("aria-disabled", "true");
      }
    };

    var updateUtm = function () {
      var raw = ($("#utm-url") ? $("#utm-url").value : "").trim();
      if (!raw) { markUtmInvalid("Enter a destination URL first."); return; }
      if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = "https://" + raw;
      var url;
      try {
        url = new URL(raw);
      } catch (e) {
        markUtmInvalid("That does not look like a web address. Try https://example.com/offer");
        return;
      }
      var host = url.hostname;
      if (!/^https?:$/.test(url.protocol) || host.indexOf(".") === -1 || /\s|%/.test(host)) {
        markUtmInvalid("That does not look like a web address. Try https://example.com/offer");
        return;
      }
      utmMap.forEach(function (pair) {
        var input = $(pair[0]);
        var value = input ? input.value.trim() : "";
        if (value) url.searchParams.set(pair[1], value);
        else url.searchParams.delete(pair[1]);
      });
      utmOut.textContent = url.toString();
      var open = $("#utm-open");
      if (open) {
        open.href = url.toString();
        open.removeAttribute("aria-disabled");
      }
    };

    ["#utm-url", "#utm-source", "#utm-medium", "#utm-campaign", "#utm-term", "#utm-content"].forEach(function (sel) {
      var input = $(sel);
      if (input) input.addEventListener("input", updateUtm);
    });
    var utmCopy = $("#utm-copy");
    if (utmCopy) utmCopy.addEventListener("click", function () { copyText(utmOut.textContent, utmCopy); });
    updateUtm();
  }

  /* ======================================================================
     Tool 4 — Freight load margin
     ====================================================================== */
  var mProfit = $("#m-profit");
  if (mProfit) {
    var marginBrief = "";
    var readNum = function (sel) {
      var el = $(sel);
      var v = el ? parseFloat(el.value) : NaN;
      return isFinite(v) && v >= 0 ? v : 0;
    };
    var signedMoney = function (n, digits) {
      var abs = Math.abs(n);
      var body = digits === 2
        ? abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : Math.round(abs).toLocaleString("en-US");
      return (n < 0 ? "–$" : "$") + body;
    };

    var updateMargin = function () {
      var rate = readNum("#m-rate");
      var miles = readNum("#m-miles");
      var fuelPrice = readNum("#m-fuel");
      var mpg = readNum("#m-mpg");
      var fixedPerMile = readNum("#m-fixed");
      var accessorials = readNum("#m-acc");

      var revenue = rate + accessorials;
      var fuelCost = mpg > 0 ? (miles / mpg) * fuelPrice : 0;
      var fixedCost = miles * fixedPerMile;
      var profit = revenue - fuelCost - fixedCost;
      var margin = revenue > 0 ? (profit / revenue) * 100 : 0;
      var revenuePerMile = miles > 0 ? revenue / miles : 0;
      var netPerMile = miles > 0 ? profit / miles : 0;

      var result = $("#m-result");
      if (result) result.classList.toggle("is-bad", profit < 0);
      mProfit.textContent = signedMoney(profit, 0);
      var bar = $("#m-bar");
      if (bar) bar.style.width = Math.max(0, Math.min(100, margin)).toFixed(1) + "%";
      $("#m-revenue").textContent = signedMoney(revenue, 0);
      $("#m-fuelcost").textContent = signedMoney(fuelCost, 0);
      $("#m-fixedcost").textContent = signedMoney(fixedCost, 0);
      $("#m-rpm").textContent = signedMoney(revenuePerMile, 2);
      $("#m-npm").textContent = signedMoney(netPerMile, 2);
      $("#m-margin").textContent = margin.toFixed(1) + "%";

      marginBrief = [
        "Load margin breakdown",
        "Linehaul: " + signedMoney(rate, 0) + " · Accessorials: " + signedMoney(accessorials, 0),
        "Miles: " + miles + " · Fuel: " + signedMoney(fuelPrice, 2) + "/gal at " + mpg + " MPG",
        "Fuel cost: " + signedMoney(fuelCost, 0) + " · Fixed cost: " + signedMoney(fixedCost, 0),
        "Net profit: " + signedMoney(profit, 0) + " (" + margin.toFixed(1) + "% margin)",
        "Revenue per mile: " + signedMoney(revenuePerMile, 2) + " · Net per mile: " + signedMoney(netPerMile, 2)
      ].join("\n");
    };

    ["#m-rate", "#m-miles", "#m-fuel", "#m-mpg", "#m-fixed", "#m-acc"].forEach(function (sel) {
      var input = $(sel);
      if (input) input.addEventListener("input", updateMargin);
    });
    var mCopy = $("#m-copy");
    if (mCopy) mCopy.addEventListener("click", function () { updateMargin(); copyText(marginBrief, mCopy); });
    updateMargin();
  }
})();
