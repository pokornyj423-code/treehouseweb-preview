# Tree House Web – redesign (náhled)

Statický náhled redesignu **treehouseweb.com** (HTML/CSS/JS, Three.js + GSAP z CDN, bez buildu).
Hlavní motiv: 3D dům na stromě (procedurální scéna, soumrak → noc podle scrollu).
Náhled je `noindex`. Šablony pro původní PHP hosting jsou ve složce `php-ready/`, postup nasazení v `NASAZENI-EXMASTERS.md`.

## Prémiová stránka e-booků (/ebooky/)

Samostatná stránka s novými obaly, 3D mockupy, ukázkami z e-booků, FAQ a balíčkem všech 6 (1 190 Kč místo 1 635 Kč). Živě: https://pokornyj423-code.github.io/treehouseweb-preview/ebooky/

- ebooky/index.html, ebooky/ebooky.css, ebooky/ebooky.js, ebooky/img/ (obaly, mockupy), ebooky/fonts/ (Fraunces, Manrope – vlastní hosting)
- Nákup používá stejný eshop/config.js; pro balíček je klíč "balicek" (vedle šesti produktů). Prázdné pole = hláška o předobjednávce.
- Plné obaly (1600×2400) a mockupy jsou mimo repozitář v /workspace/projects/ebooky-assets/.

## E-shop s e-booky (`/eshop/`)

Jednoduchý český e-shop se šesti e-booky, bez buildu. Živě: https://pokornyj423-code.github.io/treehouseweb-preview/eshop/

- `eshop/index.html` – katalog, `eshop/<produkt>.html` – detail každého e-booku
- `eshop/dekujeme.html` – poděkování po zaplacení
- `eshop/obchodni-podminky.html`, `eshop/odstoupeni.html` – právní stránky (prodávající: Radovan Pokorný, fyzická osoba bez IČO)

### Kam vložit PayPal odkazy

Otevři soubor **`eshop/config.js`** a do pole `paypal` vlož ke každému produktu PayPal odkaz mezi uvozovky, například:

    paypal: {
      "ai-pro-zivnostniky": "https://paypal.me/JMENO/390CZK",
      "hubnuti": "https://paypal.me/JMENO/249CZK",
      ...
    }

Aktuálně jsou vyplněné PayPal Payments Standard odkazy (`_xclick`) s návratem na `eshop/dekujeme.html`; tlačítka Koupit jsou odkazy přímo na PayPal. Funguje i odkaz `paypal.me` (s částkou) nebo odkaz z PayPal tlačítka „Buy Now“. Dokud je pole prázdné (`""`), tlačítko **Koupit** ukáže hlášku „Prodej se brzy spouští“ a e-mail pro předobjednávku. V PayPalu nastav návratovou adresu po platbě na `…/eshop/dekujeme.html`.
