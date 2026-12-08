(function () {
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.hidden = !open;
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
  var num = function (form, name) {
    var el = form.elements[name];
    var v = el ? parseFloat(el.value) : 0;
    return isNaN(v) ? 0 : v;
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
      out("net-total", money(price - num(f, "payoff") - costs));
    },
    prep: function (f) {
      var total = 0;
      ["paint", "land", "repair", "floor", "clean"].forEach(function (k) {
        var box = f.elements["p-" + k];
        if (box && box.checked) total += num(f, "c-" + k);
      });
      out("prep-total", money(total));
    },
    payment: function (f) {
      var price = num(f, "price");
      var loan = price * (1 - num(f, "down") / 100);
      var r = num(f, "rate") / 100 / 12;
      var n = num(f, "term") * 12;
      var pi = 0;
      if (loan > 0 && n > 0) pi = r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
      var tih = num(f, "tax") / 12 + num(f, "ins") / 12 + num(f, "hoa");
      out("pay-loan", money(loan));
      out("pay-pi", money(pi));
      out("pay-tih", money(tih));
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
