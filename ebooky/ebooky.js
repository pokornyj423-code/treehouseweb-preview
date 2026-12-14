/* E-booky – nákup přes PayPal (../eshop/config.js), odhalování, 3D tilt, ukázky. Bez knihoven. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- nákup ---- */
  var cfg = window.ESHOP_CONFIG || {};
  var links = cfg.paypal || {};
  function safeUrl(u) { u = (u || "").trim(); return /^https:\/\//i.test(u) ? u : ""; }
  document.querySelectorAll("[data-buy]").forEach(function (btn) {
    var url = safeUrl(links[btn.getAttribute("data-buy")]);
    var box = btn.closest(".buy");
    var note = box && box.querySelector("[data-buy-note]");
    if (btn.tagName === "A") { if (!url) { btn.addEventListener("click", function (e) { e.preventDefault(); if (note) { note.hidden = false; } }); } return; }
    btn.addEventListener("click", function () {
      if (url) { window.open(url, "_blank", "noopener"); }
      else if (note) { note.hidden = false; }
    });
  });

  /* ---- hlavička ---- */
  var nav = document.querySelector(".nav");
  function onScroll() { if (nav) { nav.classList.toggle("sc", window.scrollY > 8); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- odhalování ---- */
  var rv = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rv.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (e) { io.observe(e); });
  }

  /* ---- 3D tilt ---- */
  if (!reduce) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var raf = 0, px = 0, py = 0;
      function apply() {
        raf = 0;
        el.style.setProperty("--tx", px.toFixed(3));
        el.style.setProperty("--ty", py.toFixed(3));
        el.style.setProperty("--gx", ((px + 1) * 50).toFixed(1) + "%");
        el.style.setProperty("--gy", ((py + 1) * 50).toFixed(1) + "%");
      }
      function move(ev) {
        var r = el.getBoundingClientRect();
        px = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
        py = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
        el.style.setProperty("--go", "1");
        if (!raf) { raf = requestAnimationFrame(apply); }
      }
      function leave() { px = 0; py = 0; el.style.setProperty("--go", "0"); if (!raf) { raf = requestAnimationFrame(apply); } }
      el.addEventListener("pointermove", move, { passive: true });
      el.addEventListener("pointerleave", leave, { passive: true });
      el.addEventListener("pointercancel", leave, { passive: true });
      el.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") { leave(); } }, { passive: true });
    });
    /* jemný parallax vějíře při scrollu */
    var fan = document.querySelector(".fan");
    if (fan) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) { return; }
        ticking = true;
        requestAnimationFrame(function () {
          var y = Math.min(window.scrollY, 700);
          fan.style.transform = "translateY(" + (y * 0.12).toFixed(1) + "px)";
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ---- ukázky ---- */
  var tabs = document.querySelectorAll(".tab");
  var boxes = document.querySelectorAll(".rbox");
  function select(id) {
    tabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-t") === id ? "true" : "false"); });
    boxes.forEach(function (b) { b.hidden = b.getAttribute("data-b") !== id; });
    var sty = document.querySelector('.rbox[data-b="' + id + '"]');
    var reader = document.querySelector(".reader");
    if (sty && reader) { reader.style.setProperty("--acc-d", sty.getAttribute("data-acc")); }
    var tr = sty && sty.querySelector(".track");
    if (tr) { tr.scrollLeft = 0; update(sty); }
  }
  function update(box) {
    var tr = box.querySelector(".track");
    var dots = box.querySelectorAll(".dots b");
    var i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
    dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    var c = box.querySelector(".cnt");
    if (c) { c.textContent = (i + 1) + " / " + dots.length; }
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { select(t.getAttribute("data-t")); }); });
  boxes.forEach(function (b) {
    var tr = b.querySelector(".track");
    tr.addEventListener("scroll", function () { update(b); }, { passive: true });
    b.querySelectorAll("[data-dir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var d = parseInt(btn.getAttribute("data-dir"), 10);
        tr.scrollBy({ left: d * tr.clientWidth, behavior: reduce ? "auto" : "smooth" });
      });
    });
  });
  document.querySelectorAll("[data-sample]").forEach(function (a) {
    a.addEventListener("click", function () { select(a.getAttribute("data-sample")); });
  });
  if (tabs.length) { select(tabs[0].getAttribute("data-t")); }
})();
