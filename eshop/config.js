/* ============================================================
   E-shop s e-booky – nastavení plateb přes PayPal
   ------------------------------------------------------------
   Pro každý e-book vlož PayPal odkaz mezi uvozovky:
     • paypal.me s částkou, např.  "https://paypal.me/JMENO/390CZK"
     • nebo odkaz z PayPal tlačítka „Buy Now“ / „Koupit“.
   Dokud je pole prázdné (""), tlačítko „Koupit“ ukáže hlášku
   „Prodej se brzy spouští“ a e-mail pro předobjednávku.
   ============================================================ */
window.ESHOP_CONFIG = {
  contactEmail: "info@treehouseweb.com",
  paypal: {
    "ai-pro-zivnostniky": "",   // AI pro živnostníky a malé firmy – 390 Kč
    "hubnuti": "",             // Jak zhubnout zdravě a udržitelně – 249 Kč
    "najdi-sebe": "",          // Jak najít sám sebe – 249 Kč
    "penize": "",              // Peníze pod kontrolou – 249 Kč
    "prokrastinace": "",       // Jak přestat prokrastinovat – 249 Kč
    "uceni": "",               // Jak se učit rychleji – 249 Kč
    "balicek": ""              // Balíček všech 6 e-booků – 1 190 Kč (stránka /ebooky/)
  }
};
