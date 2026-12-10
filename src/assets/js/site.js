(function () {
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () { setOpen(menu.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") setOpen(false); });
  }

  var money = function (n) {
    if (!isFinite(n)) n = 0;
    return (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
  };
  // Reads a number and clamps it to the input's own min and max (typed values ignore those attributes).
  var num = function (form, name) {
    var el = form.elements[name];
    var v = el ? parseFloat(el.value) : 0;
    if (isNaN(v)) return 0;
    if (el && el.min !== "" && el.min !== undefined && v < parseFloat(el.min)) v = parseFloat(el.min);
    if (el && el.max !== "" && el.max !== undefined && v > parseFloat(el.max)) v = parseFloat(el.max);
    return v;
  };
  var blank = function (form, name) {
    var el = form.elements[name];
    return !el || el.value.trim() === "" || isNaN(parseFloat(el.value));
  };
  var note = function (key, html) {
    var el = document.querySelector('[data-out="' + key + '"]');
    if (!el) return;
    if (html) { el.innerHTML = html; el.hidden = false; } else { el.innerHTML = ""; el.hidden = true; }
  };
  var out = function (key, val) {
    var el = document.querySelector('[data-out="' + key + '"]');
    if (el) el.textContent = val;
  };

  // SC deed recording fee: $1.85 per $500 of consideration (or fraction thereof).
  function scDeedFee(price) {
    if (price <= 0) return 0;
    return Math.ceil(price / 500) * 1.85;
  }

  var calcs = {
    net: function (f) {
      var price = num(f, "price");
      var deed = scDeedFee(price);
      var comp = price * num(f, "comp") / 100;
      var costs = deed + comp + num(f, "attorney") + num(f, "credits") + num(f, "other");
      out("net-deed", money(deed));
      out("net-comp", money(comp));
      out("net-costs", money(costs));
      var net = price - num(f, "payoff") - costs;
      out("net-total", price > 0 ? money(net) : "Enter a sale price");
      note("net-note", net < 0 && price > 0 ? 'If you owe more than the home would sell for, a short sale may be an option. I\'ve handled more than 100. <a href="/seller-situations/pre-foreclosure-short-sale/">How short sales work in South Carolina</a>.' : "");
    },
    prep: function (f) {
      var total = 0;
      ["paint", "land", "repair", "floor", "clean"].forEach(function (k) {
        var box = f.elements["p-" + k];
        if (box && box.checked) total += num(f, "c-" + k);
      });
      out("prep-total", money(total));
      note("prep-note", total > 10000 ? 'That\'s a significant spend. Before you commit, <a href="/contact/">ask me which of these projects are likely to pay you back</a> in your price range.' : "");
    },
    payment: function (f) {
      var price = num(f, "price");
      var loan = price * (1 - num(f, "down") / 100);
      var tih = num(f, "tax") / 12 + num(f, "ins") / 12 + num(f, "hoa");
      out("pay-loan", money(loan));
      out("pay-tih", money(tih));
      var tot = document.querySelector('[data-out="pay-total"]');
      if (tot) tot.classList.toggle("prompt", blank(f, "rate"));
      if (blank(f, "rate")) {
        out("pay-pi", "Enter a rate");
        out("pay-total", "Enter a rate to see your payment");
        return;
      }
      var r = num(f, "rate") / 100 / 12;
      var n = num(f, "term") * 12;
      var pi = 0;
      if (loan > 0 && n > 0) pi = r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
      out("pay-pi", money(pi));
      out("pay-total", money(pi + tih));
    },
    commute: function (f) {
      var from = f.elements.from.value.trim();
      var to = f.elements.to.value.trim();
      var link = document.querySelector('[data-out="commute-link"]');
      if (link) link.href = "https://www.google.com/maps/dir/" + encodeURIComponent(from || "Spartanburg, SC") + "/" + encodeURIComponent(to);
    },
    landmarks: function (f) {
      var town = f.elements.town.value;
      var cat = f.elements.cat.value;
      var link = document.querySelector('[data-out="landmarks-link"]');
      if (link) link.href = "https://www.google.com/maps/search/" + encodeURIComponent(cat + " near " + town + ", SC");
    }
  };

  document.querySelectorAll("form.calc").forEach(function (f) {
    var fn = calcs[f.getAttribute("data-calc")];
    if (!fn) return;
    f.addEventListener("input", function () { fn(f); });
    f.addEventListener("change", function () { fn(f); });
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    fn(f);
  });
})();

(function () {
  document.documentElement.classList.add("js");
  var body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header offset below the staging bar, and solid header after scrolling
  var bar = document.querySelector(".staging-bar");
  var setBar = function () {
    var h = bar ? Math.max(0, bar.offsetHeight - window.scrollY) : 0;
    document.documentElement.style.setProperty("--bar-h", h + "px");
    body.classList.toggle("scrolled", window.scrollY > 40);
  };
  if (body.classList.contains("home")) { setBar(); window.addEventListener("scroll", setBar, { passive: true }); window.addEventListener("resize", setBar); }
  var toggle = document.querySelector(".menu-toggle");
  if (toggle) toggle.addEventListener("click", function () { body.classList.toggle("menu-open", toggle.getAttribute("aria-expanded") === "true"); });

  // Hero slideshow with gold progress bars
  var hero = document.querySelector(".hero-full");
  if (hero) {
    var slides = hero.querySelectorAll(".hero-slide");
    var dotsH = hero.querySelectorAll(".hx-dots span");
    var MS = hero.classList.contains("hx-hero") ? 5500 : 3500;
    hero.style.setProperty("--hx-ms", MS + "ms");
    var i = 0, timer = null;
    var mark = function () {
      dotsH.forEach(function (d, n) { d.classList.remove("on", "done"); if (n < i) d.classList.add("done"); });
      if (dotsH[i]) { void dotsH[i].offsetWidth; dotsH[i].classList.add("on"); }
    };
    var next = function () {
      slides[i].classList.remove("is-active");
      i = (i + 1) % slides.length;
      slides[i].classList.add("is-active");
      mark();
    };
    var start = function () { if (slides.length > 1) timer = setInterval(next, MS); };
    var stop = function () { clearInterval(timer); timer = null; };
    start();
    var pause = hero.querySelector(".hero-pause");
    if (pause) {
      pause.addEventListener("click", function () {
        var paused = pause.getAttribute("aria-pressed") === "true";
        if (paused) { start(); hero.classList.remove("paused"); } else { stop(); hero.classList.add("paused"); }
        pause.setAttribute("aria-pressed", paused ? "false" : "true");
        pause.setAttribute("aria-label", paused ? "Pause slideshow" : "Play slideshow");
      });
    }
  }

  // Homepage scroll-in
  var fx = document.querySelectorAll(".fx");
  if (fx.length) {
    if ("IntersectionObserver" in window) {
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); fio.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px" });
      fx.forEach(function (el) { fio.observe(el); });
    } else { fx.forEach(function (el) { el.classList.add("in"); }); }
  }

  // Review slider
  document.querySelectorAll("[data-slider]").forEach(function (s) {
    var items = s.querySelectorAll(".quote-slide"), dots = s.querySelector("[data-dots]"), k = 0;
    if (!items.length) return;
    items.forEach(function () { dots.appendChild(document.createElement("i")); });
    var show = function (n) {
      items[k].classList.remove("is-active"); dots.children[k].classList.remove("on");
      k = (n + items.length) % items.length;
      items[k].classList.add("is-active"); dots.children[k].classList.add("on");
    };
    dots.children[0].classList.add("on");
    s.querySelector("[data-prev]").addEventListener("click", function () { show(k - 1); });
    s.querySelector("[data-next]").addEventListener("click", function () { show(k + 1); });
  });

  // Scroll reveal
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  // Address handoff: prefill, confirm, and bring the form into view
  var addr = new URLSearchParams(location.search).get("address");
  if (addr) {
    addr = addr.trim().slice(0, 200);
    document.querySelectorAll('form[name="home-valuation"]').forEach(function (f) {
      var inp = f.querySelector('input[name="address"]');
      if (inp) inp.value = addr;
      var got = document.createElement("p");
      got.className = "hv-got";
      got.appendChild(document.createTextNode("Got it: "));
      var b = document.createElement("strong"); b.textContent = addr; got.appendChild(b);
      got.appendChild(document.createTextNode(". Add your name and email, and I'll prepare your home value review."));
      f.insertBefore(got, f.firstChild);
    });
    var target = document.getElementById("valuation");
    if (target) {
      setTimeout(function () {
        var y = target.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo(0, y);
        var nm = target.querySelector('input[name="name"]'); if (nm) nm.focus({ preventScroll: true });
      }, 60);
    }
  }
})();

// Tools: compare neighborhoods, house direction, virtual staging slider
(function () {
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var cf = document.querySelector('form[data-calc="compare"]');
  var cdata = document.getElementById("compare-data");
  if (cf && cdata) {
    var D = JSON.parse(cdata.textContent);
    var table = document.querySelector('[data-out="compare-table"]');
    var fill = document.querySelector('[data-fill="compare-towns"]');
    var draw = function () {
      var a = cf.elements.a.value, b = cf.elements.b.value;
      var A = D.towns[a], B = D.towns[b];
      var h = '<thead><tr><th scope="col"><span class="sr">Category</span></th><th scope="col"><a href="' + A.url + '">' + esc(a) + '</a></th><th scope="col"><a href="' + B.url + '">' + esc(b) + '</a></th></tr></thead><tbody>';
      D.rows.forEach(function (r) {
        h += '<tr><th scope="row">' + esc(r[1]) + '</th><td data-label="' + esc(a) + '">' + esc(A[r[0]]) + '</td><td data-label="' + esc(b) + '">' + esc(B[r[0]]) + '</td></tr>';
      });
      table.innerHTML = h + "</tbody>";
      if (fill && !fill.dataset.touched) fill.value = a + " and " + b;
    };
    if (fill) fill.addEventListener("input", function () { fill.dataset.touched = "1"; });
    cf.addEventListener("change", draw);
    cf.addEventListener("submit", function (e) { e.preventDefault(); });
    draw();
  }

  var DIR = {
    N: ["North-facing home", "The front stays in shade most of the day. Front rooms get soft, even light.", "The backyard faces south and gets sun most of the day, good for gardens and a pool.", "Front rooms stay cooler in summer. The front walk and driveway can hold frost longer on winter mornings.", "Look at the backyard at midday. Is there shade where you'll want it?"],
    NE: ["Northeast-facing home", "Gentle morning sun on the front, then shade by midday.", "The back gets afternoon and evening sun.", "A comfortable front in summer. A rear deck or patio can get warm late in the day.", "Check the back rooms in late afternoon for glare and heat."],
    E: ["East-facing home", "Bright morning sun on the front, shade in the afternoon.", "The backyard gets the afternoon and evening sun.", "Front rooms warm up early and cool off later in the day. A back deck can be hot on summer afternoons.", "Visit in the afternoon to feel the back of the house at its warmest."],
    SE: ["Southeast-facing home", "Morning and midday sun on the front.", "The back gets late-day sun and shade around midday.", "Bright, warm front rooms through the morning. A good balance for many buyers.", "Check how much the front rooms heat up by early afternoon in summer."],
    S: ["South-facing home", "Sun on the front for most of the day. Front rooms are bright year-round.", "The backyard is shadier, since the house blocks the midday sun.", "Winter sun warms the front of the home. The driveway clears frost faster. Overhangs and trees help in summer.", "Look at the front windows and roof overhang. Do they keep the summer sun in check?"],
    SW: ["Southwest-facing home", "Midday and strong afternoon sun on the front.", "The back gets morning sun and afternoon shade.", "Front rooms can run warm on summer afternoons. Shade trees and window coverings matter.", "Visit in late afternoon and feel the front rooms."],
    W: ["West-facing home", "Afternoon and evening sun on the front, shade in the morning.", "The backyard gets morning sun and evening shade, great for evenings outside.", "West windows take the strongest summer heat, which can raise cooling costs.", "Check the front rooms around 5 p.m. in summer, and look at the windows."],
    NW: ["Northwest-facing home", "Late-afternoon and evening sun on the front.", "The back gets morning and midday sun.", "A mostly mild front, with some warm summer evenings.", "Check whether trees shade the front from the evening sun."]
  };
  var btns = document.querySelectorAll(".dir-btn");
  if (btns.length) {
    var set = function (k) {
      var d = DIR[k]; if (!d) return;
      btns.forEach(function (b) { var on = b.dataset.dir === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      ["dir-title", "dir-front", "dir-back", "dir-energy", "dir-check"].forEach(function (key, i) {
        var el = document.querySelector('[data-out="' + key + '"]'); if (el) el.textContent = d[i];
      });
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.dataset.dir); }); });
    set("S");
  }
  var dm = document.querySelector('form[data-calc="dirmap"]');
  if (dm) {
    var link = document.querySelector('[data-out="dir-map"]');
    var upd = function () { var v = dm.elements.addr.value.trim(); link.href = v ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(v) : "https://www.google.com/maps"; };
    dm.addEventListener("input", upd);
    dm.addEventListener("submit", function (e) { e.preventDefault(); upd(); window.open(link.href, "_blank", "noopener"); });
  }

  document.querySelectorAll(".stage-compare").forEach(function (box) {
    var r = box.querySelector(".stage-range");
    var go = function () { box.style.setProperty("--pos", r.value + "%"); };
    r.addEventListener("input", go); go();
  });
})();

// P6 P7: staging slider value text, Tools dropdown keyboard behavior
(function () {
  document.querySelectorAll(".stage-range").forEach(function (r) {
    var upd = function () { r.setAttribute("aria-valuetext", r.value + "% before, " + (100 - r.value) + "% after"); };
    r.addEventListener("input", upd); upd();
  });
  document.querySelectorAll(".nav-drop").forEach(function (d) {
    var top = d.querySelector(".nav-drop-top");
    if (!top) return;
    top.setAttribute("aria-expanded", "false");
    var set = function (v) { top.setAttribute("aria-expanded", v ? "true" : "false"); d.classList.toggle("closed", !v); };
    d.addEventListener("mouseenter", function () { set(true); });
    d.addEventListener("mouseleave", function () { set(false); d.classList.remove("closed"); });
    d.addEventListener("focusin", function () { if (!d.classList.contains("closed")) set(true); });
    d.addEventListener("focusout", function (e) { if (!d.contains(e.relatedTarget)) { set(false); d.classList.remove("closed"); } });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { set(false); top.focus(); }
    });
  });
})();

// P9: collapse mobile menu groups into accordions under 760px
(function () {
  if (!window.matchMedia("(max-width: 760px)").matches) return;
  document.querySelectorAll(".site-menu .menu-group").forEach(function (g, i) {
    var head = g.querySelector(".menu-head");
    if (!head) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = head.className; btn.textContent = head.textContent;
    head.replaceWith(btn);
    g.classList.add("acc");
    var open = i === 0;
    var set = function (v) { g.classList.toggle("open", v); btn.setAttribute("aria-expanded", v ? "true" : "false"); };
    set(open);
    btn.addEventListener("click", function () { set(!g.classList.contains("open")); });
  });
})();
// P15: the same town can't be picked twice in Compare Neighborhoods
(function () {
  var f = document.querySelector('form[data-calc="compare"]');
  if (!f) return;
  var a = f.elements.a, b = f.elements.b;
  var sync = function () {
    [].forEach.call(b.options, function (o) { o.disabled = o.value === a.value; });
    [].forEach.call(a.options, function (o) { o.disabled = o.value === b.value; });
    if (a.value === b.value) { var alt = [].filter.call(b.options, function (o) { return !o.disabled; })[0]; if (alt) { b.value = alt.value; b.dispatchEvent(new Event("change", { bubbles: true })); } }
  };
  a.addEventListener("change", sync); b.addEventListener("change", sync); sync();
})();

// Dec 10 (Rupesh): keep the mobile bar from covering the menu or form fields
(function () {
  var hdr = document.querySelector(".site-header");
  var setH = function () { if (hdr) document.documentElement.style.setProperty("--hdr-h", Math.round(hdr.getBoundingClientRect().height) + "px"); };
  setH(); window.addEventListener("resize", setH);
  var isField = function (el) { return el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== "checkbox" && el.type !== "radio" && el.type !== "range" && el.type !== "submit"; };
  document.addEventListener("focusin", function (e) { if (isField(e.target) && !e.target.closest(".site-header")) document.body.classList.add("typing"); });
  document.addEventListener("focusout", function () { setTimeout(function () { if (!isField(document.activeElement)) document.body.classList.remove("typing"); }, 50); });
})();
