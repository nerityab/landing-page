# GTM Funnel Landing Page

A single-page, scroll-through sales funnel. Plain HTML/CSS/JS with no build step.

## Run locally
```sh
python -m http.server 8000   # then open http://localhost:8000
```

## Edit
- **Copy:** `index.html`. Every section is commented with its funnel role. Search for `[` to find placeholders.
- **Booking link, urgency, analytics:** the `CONFIG` object at the top of `main.js`.
- **Colors and font:** the tokens on `:root` in `styles.css`.
- **Logos:** add SVGs to `assets/` and replace `[LOGO_n]` with `<img src="assets/x.svg" alt="X">`.
- **OG image:** add `assets/og-image.png` (1200×630).

## Funnel order
Hero → Logos → Problem → Cost of inaction → Solution → Process → Results →
Testimonials → Fit / not fit → Offer stack → Guarantee → FAQ → Booking (inline) → Footer

Conversion mechanics: sticky CTA in the top bar, sticky CTA bar on mobile, scroll progress bar,
scroll reveal, lazy-loaded booking embed with UTM passthrough, exit-intent nudge
(desktop, once per session), and `data-cta` click tracking (enable `CONFIG.analytics`).

## Deploy
Drag the folder into Netlify Drop, or push it to GitHub and connect Vercel or Cloudflare Pages. No build command is needed.
