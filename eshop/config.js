/* ============================================================
   E-shop s e-booky – nastavení plateb přes PayPal
   ------------------------------------------------------------
   PayPal Payments Standard odkazy (_xclick) na účet prodávajícího.
   Po zaplacení PayPal vrátí zákazníka na eshop/dekujeme.html.
   E-book se nedoručuje automaticky – PDF se posílá ručně e-mailem
   na adresu z PayPalu do 24 hodin.
   Dokud je pole prázdné (""), tlačítko „Koupit“ ukáže hlášku
   „Prodej se brzy spouští“ a e-mail pro předobjednávku.
   ============================================================ */
window.ESHOP_CONFIG = {
  contactEmail: "info@treehouseweb.com",
  paypal: {
    "ai-pro-zivnostniky": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=AI%20pro%20%C5%BEivnostn%C3%ADky%20a%20mal%C3%A9%20firmy&item_number=ai-pro-zivnostniky&amount=390.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",   // AI pro živnostníky a malé firmy – 390 Kč
    "hubnuti": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Jak%20zhubnout%20zdrav%C4%9B%20a%20udr%C5%BEiteln%C4%9B&item_number=hubnuti&amount=249.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",             // Jak zhubnout zdravě a udržitelně – 249 Kč
    "najdi-sebe": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Jak%20naj%C3%ADt%20s%C3%A1m%20sebe&item_number=najdi-sebe&amount=249.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",          // Jak najít sám sebe – 249 Kč
    "penize": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Pen%C3%ADze%20pod%20kontrolou&item_number=penize&amount=249.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",              // Peníze pod kontrolou – 249 Kč
    "prokrastinace": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Jak%20p%C5%99estat%20prokrastinovat&item_number=prokrastinace&amount=249.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",       // Jak přestat prokrastinovat – 249 Kč
    "uceni": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Jak%20se%20u%C4%8Dit%20rychleji&item_number=uceni&amount=249.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F",               // Jak se učit rychleji – 249 Kč
    "balicek": "https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=paypal%40webmaster-money.org&item_name=Bal%C3%AD%C4%8Dek%20v%C5%A1ech%206%20e-book%C5%AF&item_number=balicek&amount=1190.00&currency_code=CZK&no_shipping=1&lc=CZ&return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Feshop%2Fdekujeme.html&cancel_return=https%3A%2F%2Fpokornyj423-code.github.io%2Ftreehouseweb-preview%2Febooky%2F"              // Balíček všech 6 e-booků – 1 190 Kč (stránka /ebooky/)
  }
};
