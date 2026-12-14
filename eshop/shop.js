/* Tlačítko/odkaz Koupit (odkaz <a> s PayPal href funguje sám, i bez JavaScriptu): když je v config.js PayPal odkaz, otevře PayPal v novém okně.
   Když je pole prázdné, ukáže hlášku, že se prodej brzy spouští. */
(function () {
  var cfg = window.ESHOP_CONFIG || {};
  var links = cfg.paypal || {};
  function safeUrl(u) {
    u = (u || "").trim();
    return /^https:\/\//i.test(u) ? u : "";
  }
  document.querySelectorAll("[data-buy]").forEach(function (btn) {
    var id = btn.getAttribute("data-buy");
    var url = safeUrl(links[id]);
    var box = btn.closest(".buy");
    var note = box && box.querySelector("[data-buy-note]");
    if (btn.tagName === "A") {
      if (!url) { btn.addEventListener("click", function (e) { e.preventDefault(); if (note) { note.hidden = false; } }); }
      return;
    }
    btn.addEventListener("click", function () {
      if (url) {
        window.open(url, "_blank", "noopener");
      } else if (note) {
        note.hidden = false;
      }
    });
  });
})();
