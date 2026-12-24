# NOVELTY DÉLICES

Trilingual, mobile-first storefront/PWA starter for NOVELTY DÉLICES, based in Constantine and receiving inquiries across Algeria.

## Files
- `index.html`: storefront structure
- `styles.css`: responsive burgundy, ivory and champagne-gold design
- `app.js`: Arabic/French/English UI, product catalogue, local demo admin, inquiry form
- `manifest.webmanifest` and `sw.js`: installable PWA shell
- `logo.svg`: temporary vector emblem

## Important launch notes
- The storefront is connected to the Cloudflare Worker and D1 for shared products, orders, media metadata, reviews, settings and analytics. Administrator access is restricted to `irched2521@gmail.com`; production Worker changes are deployed only through the guarded GitHub Actions workflow. Configure the email recovery provider before relying on forgotten-password recovery.
- WhatsApp and email contact details are intentionally blank until the owner supplies verified details.
- Product prices are not invented; enter real prices in the admin panel.
- Wilaya names follow Algeria's 69-wilaya administrative division; district/municipality data and delivery tariffs must be connected/verified before launch.
- The approved brand logo image should replace the temporary `logo.svg` once the original file is supplied.
- Deploy as a static site on Cloudflare Pages using the GitHub repository; build command: none; output directory: / (root).


## Address form data
- `data/algeria-admin.json` provides the 69-wilaya → daira → commune hierarchy and available commune postal codes.
- Source dataset: `el-amin-dev/algeria-wilayas-communes` (administrative hierarchy and postal-code fields). Some communes have no postal code in the source; the form leaves the field editable for manual entry instead of inventing a code.
- The inquiry form now captures wilaya, daira, commune and five-digit postal code separately. The postal code is suggested automatically when present.
