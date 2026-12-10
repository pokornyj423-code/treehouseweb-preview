# Tree House Web – redesign (náhled)

Statický náhled redesignu **treehouseweb.com** (HTML/CSS/JS, Three.js + GSAP z CDN, bez buildu).
Hlavní motiv: 3D dům na stromě (procedurální scéna, soumrak → noc podle scrollu).
Náhled je `noindex`. Šablony pro původní PHP hosting jsou ve složce `php-ready/`, postup nasazení v `NASAZENI-EXMASTERS.md`.

## E-shop s e-booky (`/eshop/`)

Jednoduchý český e-shop se šesti e-booky, bez buildu. Živě: https://pokornyj423-code.github.io/treehouseweb-preview/eshop/

- `eshop/index.html` – katalog, `eshop/<produkt>.html` – detail každého e-booku
- `eshop/dekujeme.html` – poděkování po zaplacení
- `eshop/obchodni-podminky.html`, `eshop/odstoupeni.html` – právní stránky (údaje prodávajícího jsou označené `[doplnit]`)

### Kam vložit PayPal odkazy

Otevři soubor **`eshop/config.js`** a do pole `paypal` vlož ke každému produktu PayPal odkaz mezi uvozovky, například:

    paypal: {
      "ai-pro-zivnostniky": "https://paypal.me/JMENO/390CZK",
      "hubnuti": "https://paypal.me/JMENO/249CZK",
      ...
    }

Funguje odkaz `paypal.me` (s částkou) i odkaz z PayPal tlačítka „Buy Now“. Dokud je pole prázdné (`""`), tlačítko **Koupit** ukáže hlášku „Prodej se brzy spouští“ a e-mail pro předobjednávku. V PayPalu nastav návratovou adresu po platbě na `…/eshop/dekujeme.html`.
