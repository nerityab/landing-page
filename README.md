# Nortereach landing page

A single-page, scroll-through sales funnel for Nortereach: outbound for fintech API and
infrastructure SaaS selling to NBFCs, fintechs and digital lenders. Plain HTML, CSS and JS with no
build step. Built with the tasteskill design kit; the kit files the page uses live in `assets/`.

## Run locally
```sh
python -m http.server 8000   # then open http://localhost:8000
```

## Edit
- **Copy:** everything is in `index.html`, one `<section>` per part of the page.
- **Booking calendar:** the Cal.com link `neritya/30min` in the script near the foot of `index.html`
  (search for `calLink`).
- **Video (VSL):** set `VSL_SRC` in the "Learn how it works" script near the foot of `index.html` to a
  YouTube, Loom or Vimeo embed link, or an `.mp4` file. Until then the video section shows a short
  "coming soon" note with the booking button.
- **Where the popup emails go:** set `LEAD_ENDPOINT` in the same script to your form service's URL
  (Formspree, a Google Apps Script web app...). Until then emails are only remembered in the visitor's
  browser and are not sent anywhere.
- **Colours and fonts:** the `:root` block in the first `<style>` in `<head>`.
- **Share image:** add `share.jpg` (1200x630) next to `index.html`.

## How the page behaves
Hero (the offer) → [video section, after an email in the popup] → problem → fit / not a fit →
why it works → process (pinned, four steps) → 90-day guarantee → FAQ → Cal.com booking → footer.

- "Book a GTM call" buttons jump to the calendar; the floating one stays on screen and the booking
  buttons lean toward the mouse on hover.
- "Learn how it works" and "Learn more" open the email popup; the video section then opens and stays
  open on later visits.
- The header stays over the hero, then cascades away when scrolling down and back when scrolling up.
- Sections reveal as they scroll in; everything rests for visitors with reduced motion turned on.

## Deploy
GitHub Pages serves this repo on the domain in `CNAME`.
