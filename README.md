# Swasth website

Marketing website for the Swasth app, with its privacy policy and terms of use.

**Live:** https://jpmodi-25007.github.io/swasth-website/  
**Privacy policy:** https://jpmodi-25007.github.io/swasth-website/privacy.html

Plain HTML, CSS and JavaScript: no build step and no dependencies. Colours match the app theme, and the animated exercise figure in `js/figure.js` is a port of the app's own figure painter with the same keyframes.

## Pages

| File | What |
|---|---|
| `index.html` | Home: hero with a live Today screen, features, exercise and AI coach, family alerts, Turf game, languages, privacy, pricing, FAQ, download |
| `privacy.html` | Privacy policy (pass its public URL to the app as `PRIVACY_URL`) |
| `terms.html` | Terms of use |
| `404.html` | Not-found page |

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Deploy

Any static host works: GitHub Pages, Netlify, Cloudflare Pages or Firebase Hosting. Serve the repository root as is.

- **GitHub Pages (in use):** pushes to `main` publish automatically. Set up under Settings → Pages → Deploy from branch → `main`, folder `/`. On a free GitHub plan the repository must be public for Pages to work.
- **Firebase Hosting:** `firebase init hosting`, with the public directory set to `.`, then `firebase deploy`.

## Before launch

- [ ] Add the real Google Play and App Store links to the two `.store` buttons in `index.html` (they are marked "Coming soon" and disabled for now).
- [ ] Add a support email to section 14 of `privacy.html`, and have a lawyer review the privacy policy and terms.
- [ ] Replace the screenshots in `assets/img/` with final store screenshots if the design changes.
- [ ] If you move to your own domain, update `og:url`, `og:image` and `canonical` in `index.html`, and the `<base>` in `404.html`.

## Animations

- **Hero:** a coded Today screen. A reminder arrives, the dose is ticked, water glasses fill and the steps ring grows. The greeting cycles through the four app languages.
- **Exercise:** the canvas figure cycles through nine moves from the app.
- **Family:** the missed-dose alert travels from Mom's phone to the caregiver's.
- **Turf:** a walker claims hexagon tiles on a map, and guarded tiles stay with their owners.
- **Page:** scroll reveals, counters and floating cards.

All animations pause when off screen and turn off for visitors who choose "Reduce motion".
