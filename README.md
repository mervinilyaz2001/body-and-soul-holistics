# Body and Soul Holistics website

New website for Body and Soul Holistics: reflexology, Reiki and ear candling with Tracy Stenson, a Registered Nurse, in Knockvicar, Boyle, Co. Roscommon.

**Idea:** a 3D scroll story, in the style of the reference reel. A cairn of polished river stones with a glowing orb of light above it stays pinned on screen. As you scroll, the camera circles it, the stones lift apart and settle again, and the story moves through Rest, Body (reflexology), Soul (Reiki, where the studio lights dim and the orb lights the stones) and Balance. A "Book a session" button is on screen the whole time, and booking takes about thirty seconds.

The research behind it is in [`docs/research.md`](docs/research.md).

## What's in it

```
index.html               the page
privacy.html             privacy policy
css/styles.css           all styles (self-hosted fonts, no frameworks)
js/config.js             THE ONLY FILE TO EDIT: contact details, treatments, days, reviews, switches
js/main.js               booking sheet, story chapters, foot map, breathing, effects
js/scene.js              the 3D scene, built from src/scene.js (three.js bundled in)
src/scene.js             source of the 3D scene
assets/                  fonts, favicon, Apple icon, share image, Tracy's photo
assets/logo/             the modernised logo: colour and white, horizontal and stacked, SVG and PNG
tools/build-preview.js   bundles everything into one file: preview/body-and-soul-preview.html
```

The site runs as plain files: open `index.html` through any web server. Node is only needed to change the 3D scene or rebuild the one-file preview:

```
npm install
npm run build      # rebuild js/scene.js after editing src/scene.js
npm run preview    # rebuild preview/body-and-soul-preview.html
```

## Page, top to bottom

1. **3D story** (pinned while you scroll): hero with "Rest your feet. Quiet your mind.", then Time, Body (26 bones, 33 joints, 100+ muscles, tendons and ligaments, counting up), Soul (lights dim, orb brightens) and Balance. A giant outlined word sits behind the stones in each chapter. Pills at the bottom jump between chapters.
2. Booking marquee (the whole band opens the booking sheet)
3. Treatments: colour-blocked Reflexology and Reiki panels (€55 each), Reiki & Reflexology together (90 min, €80) and Ear Candling (€30), the health-insurance note and "Help me choose"
4. Interactive reflexology foot map: seven zones, a thumb that "walks" the sole
5. Your session: six steps, start to finish
6. About: Tracy Stenson, Registered Nurse and IRI-affiliated practitioner
7. One-minute breathing exercise, ending in a booking prompt
8. "Made for the ones who..." with "Give it as a gift" and the gift-voucher note
9. Kind words: reviews from `js/config.js`
10. Questions, including the €20 deposit and health insurance
11. Find us: Knockvicar, near Lough Key, appointments by arrangement
12. Book: five big choices, plus phone, WhatsApp and email

**Booking sheet:** treatment, then day ("First available" or the next three weeks of open days) and time of day, then name and mobile. It sends by WhatsApp, text or email with the request typed out, or straight to a form service if one is set. If the business uses an online diary (Fresha, Setmore, Calendly), put its link in `bookingUrl` and every Book button goes there instead.

Everything respects "reduce motion": the story becomes a normal page and the 3D scene stays still. Browsers without WebGL get a drawn cairn instead.

## The logo

`assets/logo/` holds a modernised version of their leaf logo, redrawn as clean vector shapes: two leaves for body and soul (olive and forest green) and a gold outline leaf rising between them, beside "Body & Soul" in Fraunces with "Holistics" between fine rules. The SVG files have the lettering converted to outlines, so they print and open anywhere without the fonts. The site's colours follow it: forest green, leaf green and gold on cream.

## Before launch

1. Go through the checklist at the end of `docs/research.md` with the business.
2. In `js/config.js`:
   - set `previewMode: false` and `conceptBanner: false`
   - confirm WhatsApp is on 086 082 9122, and the email address
   - add `duration` to Reflexology, Reiki and Ear Candling
   - paste the Revolut deposit link into `depositUrl`
   - paste the Instagram and Facebook links
   - set `openDays` (the days offered in the booking sheet)
   - optionally add `formEndpoint` (free Formspree or Web3Forms) or `bookingUrl`
3. Swap `assets/tracy-stenson.jpg` for the original photo file; this one was cropped from a phone screen recording.
3. In `index.html` and `privacy.html`, remove `<meta name="robots" content="noindex">`.
4. If the domain changes, update the canonical, `og:url`, `og:image` and JSON-LD URLs in `index.html`.

## Publishing

The preview is served by GitHub Pages at https://mervinilyaz2001.github.io/body-and-soul-holistics/ (Settings → Pages → Deploy from a branch → `main`, `/ (root)`). Every push to `main` updates it within a minute or two. `.nojekyll` tells Pages to serve the files as they are.

While the site lives there, `og:url` and `og:image` in `index.html` point to that address, so links shared by WhatsApp or email show the preview picture. When it moves to bodyandsoulholistics.ie, point them back at the domain.

## Credits

Fraunces and Instrument Sans (SIL Open Font License), self-hosted from Fontsource. three.js (MIT), bundled into `js/scene.js`.
