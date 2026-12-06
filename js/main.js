/* ==========================================================================
   BODY AND SOUL HOLISTICS: PAGE SCRIPT
   Reads window.SITE from js/config.js. No libraries.
   The 3D stones live in js/scene.js and read window.BS_STORY from here.
   ========================================================================== */
(function () {
  "use strict";

  var S = window.SITE || {};
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  if (reduced) root.classList.add("rm");

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? doc.createTextNode(c) : c); });
    return n;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function onScrollFrame(fn) {
    var queued = false;
    function run() { queued = false; fn(); }
    window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener("resize", function () { if (!queued) { queued = true; requestAnimationFrame(run); } });
    fn();
  }

  /* ================================================================ config bindings */
  var links = {
    tel: S.phoneIntl ? "tel:" + S.phoneIntl : "",
    wa: S.whatsapp ? "https://wa.me/" + S.whatsapp : "",
    mailto: S.email ? "mailto:" + S.email : "",
    maps: S.mapsUrl || "",
    facebook: S.facebook || "",
    instagram: S.instagram || "",
    deposit: S.depositUrl || ""
  };
  var has = {
    phone: !!S.phoneIntl, whatsapp: !!S.whatsapp, email: !!S.email, facebook: !!S.facebook,
    instagram: !!S.instagram, therapist: !!S.therapistName, vouchers: !!S.vouchers,
    reviews: !!(S.reviews && S.reviews.length), hours: !!(S.hours && Object.keys(S.hours).length),
    noHours: !(S.hours && Object.keys(S.hours).length), deposit: !!S.deposit
  };
  var binds = { phoneDisplay: S.phoneDisplay || "", email: S.email || "", therapistName: S.therapistName || "", deposit: S.deposit || "" };

  $$("[data-requires]").forEach(function (n) { n.hidden = !has[n.getAttribute("data-requires")]; });
  $$("[data-bind]").forEach(function (n) { var v = binds[n.getAttribute("data-bind")]; if (v) n.textContent = v; });
  $$("[data-bind-href]").forEach(function (n) {
    var href = links[n.getAttribute("data-bind-href")];
    if (href) n.setAttribute("href", href); else n.hidden = true;
  });
  var yr = $("#year"); if (yr) yr.textContent = String(new Date().getFullYear());

  var TREATS = (S.treatments || []).slice();
  function treatMeta(t) { return [t.duration, t.price].filter(Boolean).join(" · "); }
  TREATS.forEach(function (t) {
    $$('[data-treat-meta="' + t.id + '"]').forEach(function (n) { var m = treatMeta(t); n.textContent = m; n.hidden = !m; });
  });

  if (has.reviews) {
    var row = $("#reviewRow");
    S.reviews.forEach(function (r) {
      row.appendChild(el("blockquote", { class: "review", "data-reveal": "" }, [el("p", { text: "“" + r.text + "”" }), el("footer", { text: r.name || "" })]));
    });
  }
  if (has.hours) {
    var dl = $("#hours");
    Object.keys(S.hours).forEach(function (k) { dl.appendChild(el("dt", { text: k })); dl.appendChild(el("dd", { text: S.hours[k] })); });
  }

  /* concept bar */
  var cbar = $("#conceptBar");
  if (cbar) {
    if (S.conceptBanner === false) cbar.hidden = true;
    else {
      root.classList.add("has-cb");
      $(".concept-close", cbar).addEventListener("click", function () { cbar.hidden = true; root.classList.remove("has-cb"); });
    }
  }

  /* ================================================================ hero letters */
  var charIndex = 0;
  $$("[data-split-chars]").forEach(function (node) {
    var text = node.textContent, frag = doc.createDocumentFragment();
    text.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
      var w = el("span", { class: "w" });
      part.split("").forEach(function (ch) { var c = el("span", { class: "c", text: ch }); c.style.setProperty("--i", charIndex++); w.appendChild(c); });
      frag.appendChild(w);
    });
    node.textContent = "";
    node.appendChild(frag);
  });
  var h1 = $(".hero-title");
  if (h1) h1.setAttribute("aria-label", "Rest your feet. Quiet your mind.");
  $$(".hero-title .line").forEach(function (l) { l.setAttribute("aria-hidden", "true"); });

  /* chapter title masks */
  $$(".ch-title > span").forEach(function (s) { var i = el("span", { class: "in" }); i.textContent = s.textContent; s.textContent = ""; s.appendChild(i); });

  /* ================================================================ story progress */
  var storyEl = $("#top"), stage = $("#stage");
  var story = window.BS_STORY = window.BS_STORY || { p: 0, ch: 0 };
  var chapters = $$(".chapter", stage), giants = $$(".giant-word", stage), pills = $$(".pill[data-go]", stage);
  var BOUNDS = [0, 0.17, 0.42, 0.64, 0.87, 1.0001];
  var hint = $("#scrollHint");
  var curCh = -1;

  function storyMetrics() {
    var r = storyEl.getBoundingClientRect();
    var total = Math.max(1, r.height - window.innerHeight);
    return { p: clamp(-r.top / total, 0, 1), total: total, top: r.top + window.scrollY };
  }
  function chapterFor(p) {
    for (var i = BOUNDS.length - 2; i >= 0; i--) if (p >= BOUNDS[i]) return i;
    return 0;
  }
  function setChapter(ch) {
    if (ch === curCh) return;
    curCh = ch;
    story.ch = ch;
    chapters.forEach(function (c) { c.classList.toggle("is-on", +c.getAttribute("data-ch") === ch); });
    giants.forEach(function (g) { g.classList.toggle("is-on", +g.getAttribute("data-ch") === ch); });
    pills.forEach(function (p) { p.classList.toggle("is-on", +p.getAttribute("data-go") === ch); });
    stage.classList.toggle("is-dim", ch === 3);
    var active = chapters.filter(function (c) { return +c.getAttribute("data-ch") === ch; })[0];
    if (active) $$("[data-count]", active).forEach(countUp);
  }
  function countUp(n) {
    var to = +n.getAttribute("data-count"), suf = n.getAttribute("data-suffix") || "";
    if (reduced || to === 0) { n.textContent = to + suf; return; }
    var start = performance.now(), dur = 1500;
    (function tick(now) {
      var t = clamp((now - start) / dur, 0, 1), e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      n.textContent = Math.round(to * e) + suf;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  if (storyEl && stage) {
    if (reduced) {
      chapters.forEach(function (c) { c.classList.add("is-on"); });
      $$("[data-count]", stage).forEach(countUp);
    } else {
      onScrollFrame(function () {
        var m = storyMetrics();
        story.p = m.p;
        setChapter(chapterFor(m.p));
        if (hint) hint.classList.toggle("is-gone", m.p > 0.02);
      });
      pills.forEach(function (p) {
        p.addEventListener("click", function () {
          var i = +p.getAttribute("data-go"), m = storyMetrics();
          var at = i === 0 ? 0 : (BOUNDS[i] + (BOUNDS[i + 1] - BOUNDS[i]) * 0.35);
          window.scrollTo({ top: m.top + at * m.total, behavior: "smooth" });
        });
      });
    }
  }

  /* ================================================================ header, float button, mobile bar */
  var header = $("#header"), floatBook = $("#floatBook"), mobileBar = $("#mobileBar"), bookSec = $("#book");
  var bookInView = false, sheetOpen = false;
  if (bookSec && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { bookInView = es[0].isIntersecting; updateChrome(); }, { threshold: 0.25 }).observe(bookSec);
  }
  function updateChrome() {
    var y = window.scrollY;
    header.classList.toggle("is-solid", y > 30);
    var past = y > window.innerHeight * 0.7;
    if (floatBook) floatBook.classList.toggle("is-on", past && !bookInView && !sheetOpen);
    if (mobileBar) mobileBar.classList.toggle("is-on", past && !bookInView && !sheetOpen);
  }
  onScrollFrame(updateChrome);

  /* ================================================================ reveal + scramble */
  var GLYPHS = "abcdefghijklmnopqrstuvwxyz";
  function scramble(node) {
    if (node.__done) return;
    node.__done = true;
    if (reduced) return;
    node.setAttribute("aria-label", node.textContent.replace(/\s+/g, " ").trim());
    var walker = doc.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = [], t;
    while ((t = walker.nextNode())) texts.push({ node: t, orig: t.nodeValue });
    var total = texts.reduce(function (a, x) { return a + x.orig.length; }, 0), frame = 0;
    (function step() {
      var idx = 0, settled = 0;
      texts.forEach(function (x) {
        var out = "";
        for (var i = 0; i < x.orig.length; i++, idx++) {
          var ch = x.orig[i], at = idx * 0.9 + 6;
          if (frame >= at || /[\s.,'"!?&’-]/.test(ch)) { out += ch; settled++; }
          else { var g = GLYPHS[(Math.random() * 26) | 0]; out += ch === ch.toUpperCase() ? g.toUpperCase() : g; }
        }
        x.node.nodeValue = out;
      });
      frame++;
      if (settled < total) requestAnimationFrame(step);
      else node.removeAttribute("aria-label");
    })();
  }
  var revealEls = $$("[data-reveal], [data-scramble], .find-art");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        if (e.target.hasAttribute("data-scramble")) scramble(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (n) { io.observe(n); });
  } else revealEls.forEach(function (n) { n.classList.add("is-in"); });

  /* ================================================================ tilt + magnetic + cursor */
  if (finePointer && !reduced) {
    $$(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", ((x - 0.5) * 6).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y) * 5).toFixed(2) + "deg");
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    var cur = $("#cursor"), cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; cur.classList.add("is-on");
      var hot = e.target.closest && e.target.closest("a, button, summary, label, .zone, input, textarea");
      cur.classList.toggle("is-hover", !!hot);
      cur.classList.toggle("is-dark", !!(e.target.closest && e.target.closest(".book, .site-footer, .marquee, .step-cta, .stage.is-dim")));
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
    (function follow() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
      requestAnimationFrame(follow);
    })();
  }

  /* ================================================================ foot map */
  var ZONES = [
    { id: "toes", label: "Toes", name: "The toes", text: "the head, brain and sinuses." },
    { id: "ridge", label: "Under the toes", name: "Under the toes", text: "the eyes and ears." },
    { id: "ball", label: "Ball", name: "The ball of the foot", text: "the chest, lungs and shoulders." },
    { id: "plexus", label: "Solar plexus", name: "The solar plexus", text: "the solar plexus, the network of nerves behind the stomach." },
    { id: "arch", label: "Arch", name: "The arch", text: "the stomach, liver, kidneys and intestines." },
    { id: "spine", label: "Inner edge", name: "The inner edge", text: "the spine, from the neck down to the tailbone." },
    { id: "heel", label: "Heel", name: "The heel", text: "the lower back, hips and pelvis." }
  ];
  var feetSvg = $("#feetSvg");
  if (feetSvg) {
    var footL = $("#footL", feetSvg), footR = footL.cloneNode(true);
    footR.id = "footR";
    footR.setAttribute("transform", "translate(440 0) scale(-1 1)");
    $$("[id]", footR).forEach(function (n) { n.id = n.id + "R"; });
    $("#footRSlot", feetSvg).appendChild(footR);
    var thumbs = [$("#thumb", feetSvg), $("#thumbR", feetSvg)], walk = $("#walkPath", feetSvg);
    var zoneNum = $("#zoneNum"), zoneName = $("#zoneName"), zoneText = $("#zoneText"), zonePanel = zoneName.closest(".zone-panel");
    var zoneBtns = $("#zoneButtons"), activeZone = null, userPicked = false;

    ZONES.forEach(function (z) {
      var b = el("button", { type: "button", "aria-pressed": "false", "data-zone-btn": z.id, text: z.label });
      b.addEventListener("click", function () { userPicked = true; setZone(z.id); });
      zoneBtns.appendChild(b);
    });
    function setZone(id) {
      if (id === activeZone) return;
      activeZone = id;
      var i = 0;
      ZONES.forEach(function (z, k) { if (z.id === id) i = k; });
      var z = ZONES[i];
      $$(".zone", feetSvg).forEach(function (n) { n.classList.toggle("is-active", n.getAttribute("data-zone") === id); });
      $$("[data-zone-btn]", zoneBtns).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-zone-btn") === id)); });
      zonePanel.classList.remove("is-swap");
      void zonePanel.offsetWidth;
      zonePanel.classList.add("is-swap");
      zoneNum.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
      zoneName.textContent = z.name;
      zoneText.textContent = "On a reflexology chart: " + z.text;
    }
    $$(".zone", feetSvg).forEach(function (n) {
      n.addEventListener("pointerenter", function () { if (finePointer) { userPicked = true; setZone(n.getAttribute("data-zone")); } });
      n.addEventListener("click", function () { userPicked = true; setZone(n.getAttribute("data-zone")); });
    });
    setZone("toes");

    var feetVisible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { feetVisible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(feetSvg);
    var zi = 0;
    setInterval(function () {
      if (!feetVisible || userPicked || reduced) return;
      zi = (zi + 1) % ZONES.length;
      setZone(ZONES[zi].id);
    }, 3200);

    if (!reduced && walk.getTotalLength) {
      var L = walk.getTotalLength(), pos = 0, stepFrom = 0, stepAt = 0;
      (function walkLoop(now) {
        if (feetVisible) {
          if (now - stepAt > 620) { stepAt = now; stepFrom = pos; }
          var t = clamp((now - stepAt) / 420, 0, 1), e = t * t * (3 - 2 * t);
          pos = stepFrom + e * L * 0.045;
          if (pos >= L) { pos = 0; stepFrom = 0; }
          var pt = walk.getPointAtLength(pos);
          thumbs.forEach(function (th) { if (th) { th.setAttribute("cx", pt.x.toFixed(1)); th.setAttribute("cy", pt.y.toFixed(1)); } });
        }
        requestAnimationFrame(walkLoop);
      })(performance.now());
    }
  }

  /* ================================================================ breathe */
  var breatheBtn = $("#breatheBtn");
  if (breatheBtn) {
    var orb = $("#orb"), word = $("#orbWord"), count = $("#orbCount"), prog = $("#orbProg"), roundEl = $("#breatheRound"), done = $("#breatheDone");
    var PHASES = [{ k: "in", label: "Breathe in", s: 4 }, { k: "hold", label: "Hold", s: 4 }, { k: "out", label: "Breathe out", s: 6 }];
    var ROUNDS = 4, CYCLE = 14, TOTAL = ROUNDS * CYCLE, running = false, t0 = 0, raf = 0, lastPhase = "";
    function stopBreath(finished) {
      running = false;
      cancelAnimationFrame(raf);
      orb.setAttribute("data-phase", "idle");
      orb.style.setProperty("--dur", "1.5s");
      breatheBtn.querySelector("span").textContent = finished ? "Go again" : "Start breathing";
      word.textContent = finished ? "Well done" : "Ready when you are";
      count.textContent = ""; roundEl.textContent = ""; prog.style.strokeDashoffset = 1; lastPhase = "";
      if (finished) done.hidden = false;
    }
    function frame(now) {
      var el2 = (now - t0) / 1000;
      if (el2 >= TOTAL) { stopBreath(true); return; }
      var inCycle = el2 % CYCLE, round = Math.floor(el2 / CYCLE) + 1, acc = 0, ph = PHASES[0];
      for (var i = 0; i < PHASES.length; i++) { if (inCycle < acc + PHASES[i].s) { ph = PHASES[i]; break; } acc += PHASES[i].s; }
      var left = Math.ceil(acc + ph.s - inCycle);
      if (ph.k + round !== lastPhase) {
        lastPhase = ph.k + round;
        orb.style.setProperty("--dur", ph.s + "s");
        orb.setAttribute("data-phase", ph.k);
        word.textContent = ph.label;
        roundEl.textContent = "Round " + round + " of " + ROUNDS;
      }
      count.textContent = String(left);
      prog.style.strokeDashoffset = String(1 - el2 / TOTAL);
      raf = requestAnimationFrame(frame);
    }
    breatheBtn.addEventListener("click", function () {
      if (running) { stopBreath(false); return; }
      running = true; done.hidden = true; t0 = performance.now();
      breatheBtn.querySelector("span").textContent = "Stop";
      raf = requestAnimationFrame(frame);
    });
  }

  /* ================================================================ rotating words */
  var rotWords = $$("#rot .rot-word");
  if (rotWords.length > 1) {
    var ri = 0, rotVisible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { rotVisible = es[0].isIntersecting; }).observe($("#rot"));
    setInterval(function () {
      if (!rotVisible) return;
      var cur = rotWords[ri];
      cur.classList.remove("is-on"); cur.classList.add("is-out");
      setTimeout(function () { cur.classList.remove("is-out"); }, 800);
      ri = (ri + 1) % rotWords.length;
      rotWords[ri].classList.add("is-on");
    }, 2600);
  }

  /* ================================================================ faq */
  $$("#faqList details").forEach(function (d) {
    var sum = $("summary", d), body = $(".faq-a", d);
    sum.addEventListener("click", function (e) {
      if (reduced || !body.animate) return;
      e.preventDefault();
      if (d.open) {
        var a = body.animate([{ height: body.offsetHeight + "px" }, { height: "0px" }], { duration: 380, easing: "cubic-bezier(.65,0,.35,1)" });
        a.onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        body.animate([{ height: "0px", opacity: 0 }, { height: body.offsetHeight + "px", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    });
  });

  /* ================================================================ stars */
  var stars = $("#stars");
  if (stars && stars.getContext) {
    var sx = stars.getContext("2d"), pts = [], sw = 0, sh = 0, starsOn = false;
    function sizeStars() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = stars.clientWidth; sh = stars.clientHeight;
      stars.width = sw * dpr; stars.height = sh * dpr;
      sx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      var n = Math.round(sw * sh / 5200);
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * sw, y: Math.random() * sh, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5 });
    }
    function drawStars(t) {
      sx.clearRect(0, 0, sw, sh);
      pts.forEach(function (s) {
        var a = reduced ? 0.6 : 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.s + s.p));
        sx.globalAlpha = a;
        sx.fillStyle = "#F7EBD6";
        sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
      });
    }
    sizeStars();
    window.addEventListener("resize", sizeStars);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { starsOn = es[0].isIntersecting; }).observe(stars);
    if (reduced) drawStars(0);
    else (function loop(t) { if (starsOn) drawStars(t); requestAnimationFrame(loop); })(0);
  }

  /* ================================================================ booking sheet */
  var sheet = $("#sheet");
  var BOOK = { treatment: "", gift: false, day: "first", dayLabel: "First available", tod: "Any time", name: "", phone: "", note: "" };
  var step = 1;
  var OPTIONS = TREATS.concat([{ id: "help", name: "Help me choose", side: "Either", line: "Tell us how you're feeling and we'll suggest one." }]);

  function nameOf(id) { var t = OPTIONS.filter(function (o) { return o.id === id; })[0]; return t ? t.name : ""; }

  function buildChoices() {
    var box = $("#treatChoices");
    OPTIONS.forEach(function (o) {
      var input = el("input", { type: "radio", name: "treatment", value: o.id });
      var meta = treatMeta(o);
      var lab = el("label", { class: "tchoice", "data-id": o.id }, [
        input,
        el("span", { class: "tchoice-dot", "aria-hidden": "true", text: o.dot || (o.side || "").charAt(0) }),
        el("span", { class: "tchoice-name", text: o.name }),
        el("span", { class: "tchoice-line", text: o.line || "" }),
        meta ? el("span", { class: "tchoice-meta", text: meta }) : el("span", { class: "tchoice-check", "aria-hidden": "true" })
      ]);
      input.addEventListener("change", function () {
        BOOK.treatment = o.id;
        setTimeout(function () { if (step === 1) go(2); }, 260);
      });
      box.appendChild(lab);
    });
    $("#bkGift").addEventListener("change", function (e) { BOOK.gift = e.target.checked; });
  }

  function buildDays() {
    var box = $("#days"), open = S.openDays || [1, 2, 3, 4, 5, 6], ahead = S.daysAhead || 21;
    var first = el("label", { class: "day day-first" }, [el("input", { type: "radio", name: "day", value: "first", checked: "" }), el("small", { text: "Soonest" }), el("b", { text: "First available" })]);
    box.appendChild(first);
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    for (var i = 1; i <= ahead; i++) {
      var day = new Date(d.getTime() + i * 864e5);
      if (open.indexOf(day.getDay()) === -1) continue;
      var wd = day.toLocaleDateString("en-IE", { weekday: "short" }), dm = day.getDate(), mo = day.toLocaleDateString("en-IE", { month: "short" });
      var label = wd + " " + dm + " " + mo;
      box.appendChild(el("label", { class: "day", title: label }, [el("input", { type: "radio", name: "day", value: day.toISOString().slice(0, 10), "data-label": label }), el("small", { text: wd }), el("b", { text: String(dm) }), el("small", { text: mo })]));
    }
    box.addEventListener("change", function (e) {
      if (e.target.name !== "day") return;
      BOOK.day = e.target.value;
      BOOK.dayLabel = e.target.value === "first" ? "First available" : e.target.getAttribute("data-label");
    });
    $("#tods").addEventListener("change", function (e) { BOOK.tod = e.target.value; });
  }

  function message() {
    var lines = ["Hi, I'd like to book a session with " + (S.name || "Body and Soul Holistics") + "."];
    lines.push("Treatment: " + (BOOK.treatment === "help" ? "Not sure yet, please help me choose" : nameOf(BOOK.treatment)));
    lines.push("When: " + BOOK.dayLabel + (BOOK.tod && BOOK.tod !== "Any time" ? ", " + BOOK.tod.toLowerCase() : ", any time"));
    if (BOOK.gift) lines.push("It's a gift for someone else.");
    lines.push("Name: " + BOOK.name);
    lines.push("Mobile: " + BOOK.phone);
    if (BOOK.note) lines.push("Note: " + BOOK.note);
    return lines.join("\n");
  }

  var CHANNELS = {
    form: { label: "Send request", icon: "i-arrow" },
    whatsapp: { label: "Send on WhatsApp", icon: "i-wa" },
    sms: { label: "Send by text", icon: "i-chat" },
    email: { label: "Send by email", icon: "i-mail" }
  };
  function channels() {
    var list = [];
    if (S.formEndpoint) list.push("form");
    if (S.whatsapp) list.push("whatsapp");
    if (S.sms && S.phoneIntl) list.push("sms");
    if (S.email) list.push("email");
    return list;
  }
  function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function buildSend() {
    var row = $("#sendRow"), list = channels();
    row.innerHTML = "";
    if (!list.length) return;
    var main = el("button", { type: "button", class: "btn btn-ink btn-lg", html: icon(CHANNELS[list[0]].icon) + "<span>" + CHANNELS[list[0]].label + "</span>" });
    main.addEventListener("click", function () { send(list[0]); });
    row.appendChild(main);
    if (list.length > 1) {
      var alt = el("p", { class: "send-alt" }, [el("span", { text: "or" })]);
      list.slice(1).forEach(function (c) {
        var b = el("button", { type: "button", text: CHANNELS[c].label.replace("Send ", "") });
        b.addEventListener("click", function () { send(c); });
        alt.appendChild(b);
      });
      row.appendChild(alt);
    }
  }

  function summary() {
    var box = $("#summary");
    box.innerHTML = "";
    [BOOK.treatment === "help" ? "Help me choose" : nameOf(BOOK.treatment), BOOK.dayLabel, BOOK.tod, BOOK.gift ? "Gift" : ""].filter(Boolean).forEach(function (s) { box.appendChild(el("span", { text: s })); });
  }

  function readDetails() {
    BOOK.name = $("#bkName").value.trim();
    BOOK.phone = $("#bkPhone").value.trim();
    BOOK.note = $("#bkNote").value.trim();
    var err = "", digits = BOOK.phone.replace(/\D/g, "");
    $("#bkName").parentNode.classList.toggle("is-bad", !BOOK.name);
    $("#bkPhone").parentNode.classList.toggle("is-bad", digits.length < 7);
    if (!BOOK.name) err = "Please add your name.";
    else if (digits.length < 7) err = "Please add a mobile number so we can reply.";
    $("#formError").textContent = err;
    if (err) (BOOK.name ? $("#bkPhone") : $("#bkName")).focus();
    return !err;
  }

  function send(channel) {
    if (!readDetails()) return;
    var msg = message();
    var title = "Your request is on its way.", text = "You'll get a reply soon to confirm the time. Until then, rest easy.";
    var preview = $("#donePreview");
    preview.hidden = true;
    if (S.previewMode) {
      title = "That's how quick it is.";
      text = "This is a preview, so nothing was sent. On the live site this message goes straight to " + (S.shortName || "the business") + " (" + CHANNELS[channel].label.replace("Send ", "").replace("on ", "by ") + "):";
      preview.textContent = msg;
      preview.hidden = false;
      return finish(title, text);
    }
    if (channel === "form") {
      var btn = $("#sendRow .btn");
      btn.disabled = true;
      var payload = { name: BOOK.name, phone: BOOK.phone, treatment: nameOf(BOOK.treatment), when: BOOK.dayLabel + ", " + BOOK.tod, gift: BOOK.gift ? "yes" : "no", note: BOOK.note, message: msg, subject: "Booking request from " + BOOK.name };
      if (S.formAccessKey) payload.access_key = S.formAccessKey;
      fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { if (!r.ok) throw new Error("bad"); finish(title, text); })
        .catch(function () { $("#formError").textContent = "That didn't send. Please try another way below, or ring " + (S.phoneDisplay || "us") + "."; })
        .then(function () { btn.disabled = false; });
      return;
    }
    var url = "";
    if (channel === "whatsapp") { url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg); text = "WhatsApp has opened with your request typed out. Just press send, and you'll get a reply to confirm the time."; }
    if (channel === "sms") { url = "sms:" + S.phoneIntl + "?&body=" + encodeURIComponent(msg); text = "Your messages app has opened with your request typed out. Just press send, and you'll get a reply to confirm the time."; }
    if (channel === "email") { url = "mailto:" + S.email + "?subject=" + encodeURIComponent("Booking request") + "&body=" + encodeURIComponent(msg); text = "Your email has opened with your request typed out. Just press send, and you'll get a reply to confirm the time."; }
    title = "Nearly there.";
    if (channel === "whatsapp") window.open(url, "_blank", "noopener"); else window.location.href = url;
    finish(title, text);
  }

  function finish(title, text) {
    $("#doneTitle").textContent = title;
    $("#doneText").textContent = text;
    go(4);
  }

  function go(n) {
    var back = n < step;
    step = n;
    $$(".step", sheet).forEach(function (s) {
      var on = +s.getAttribute("data-step") === n;
      s.classList.toggle("is-on", on);
      s.classList.toggle("is-back", on && back);
    });
    $$("#progress li").forEach(function (li, i) { li.classList.toggle("is-on", i < Math.min(n, 3)); });
    $("#stepBack").hidden = n === 1 || n === 4;
    $("#stepNext").hidden = n >= 3;
    $("#sheetFoot").hidden = n === 4;
    $("#progress").hidden = n === 4;
    if (n === 3) { summary(); buildSend(); }
    $("#steps").scrollTop = 0;
    setTimeout(function () {
      var f = n === 1 ? $('input[name="treatment"]:checked', sheet) || $('input[name="treatment"]', sheet)
        : n === 2 ? $('input[name="day"]:checked', sheet)
        : n === 3 ? $("#bkName")
        : $(".step-done", sheet);
      if (f && sheetOpen) f.focus({ preventScroll: true });
    }, 60);
  }

  function openSheet(opts) {
    opts = opts || {};
    if (S.bookingUrl) { window.open(S.bookingUrl, "_blank", "noopener"); return; }
    if (opts.treatment) {
      BOOK.treatment = opts.treatment;
      var r = $('input[name="treatment"][value="' + opts.treatment + '"]', sheet);
      if (r) r.checked = true;
    }
    if (opts.gift) { BOOK.gift = true; $("#bkGift").checked = true; }
    var start = step === 4 ? 1 : step;
    if (start === 4 || !BOOK.treatment) start = 1;
    if (opts.treatment) start = 2;
    if (typeof sheet.showModal === "function") sheet.showModal(); else sheet.setAttribute("open", "");
    sheetOpen = true;
    updateChrome();
    root.style.overflow = "hidden";
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add("is-open"); }); });
    go(start);
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheet.classList.remove("is-open");
    sheetOpen = false;
    root.style.overflow = "";
    setTimeout(function () { if (sheet.close) sheet.close(); else sheet.removeAttribute("open"); if (step === 4) resetBooking(); updateChrome(); }, reduced ? 0 : 480);
  }
  function resetBooking() {
    BOOK.treatment = ""; BOOK.gift = false;
    $$('input[name="treatment"]', sheet).forEach(function (r) { r.checked = false; });
    $("#bkGift").checked = false;
    $("#bkNote").value = "";
    step = 1;
  }

  if (sheet) {
    buildChoices();
    buildDays();
    $("#stepNext").addEventListener("click", function () {
      if (step === 1 && !BOOK.treatment) { $("#treatChoices").animate && $("#treatChoices").animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 300 }); return; }
      go(step + 1);
    });
    $("#stepBack").addEventListener("click", function () { go(Math.max(1, step - 1)); });
    $("#sheetClose").addEventListener("click", closeSheet);
    $("#doneClose").addEventListener("click", closeSheet);
    sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeSheet(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    ["#bkName", "#bkPhone"].forEach(function (s) { $(s).addEventListener("input", function () { $(s).parentNode.classList.remove("is-bad"); $("#formError").textContent = ""; }); });
    $("#bkPhone").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var b = $("#sendRow .btn"); if (b) b.click(); } });

    doc.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-book]");
      if (!t) return;
      e.preventDefault();
      openSheet({ treatment: t.getAttribute("data-book") || "", gift: t.hasAttribute("data-gift") });
    });
  }
})();
