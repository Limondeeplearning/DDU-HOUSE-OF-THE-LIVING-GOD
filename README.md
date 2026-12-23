# DDU – House of the Living God Church · one-page site

Plain HTML / CSS / JavaScript, plus three.js (already included in `vendor/`) for the 3D logo. No build step. Upload the folder to Vercel (Framework Preset: "Other").

## Where to edit
- **Phone, email, Facebook, YouTube, Instagram, contact-form link:** `js/config.js` (empty items are hidden).
- **Colours:** top of `css/style.css` (`--purple`, `--blue`).
- **Upcoming events:** in `index.html`, section `id="upcoming"`. Copy a card, change date (`<b>TBA</b>`), title, place and text. Delete the `is-soon` class and the "Coming soon" tag.
- **Recent events:** section `id="recent"`. Copy a `<li class="card rec">` block. Put images in `images/events/` as WebP (-sm about 640px, -lg about 1400px).
- **Gallery:** `<ul class="gal">`. Each photo is one `<li>`; the first 8 show, items with `class="extra"` appear under "See more".
- **Who We Are text and verse:** section `id="who"`. The wording is a draft, so please review it.
- **Talk To Us → Google Sheet:** `rsvp-setup/CONTACT-SETUP.md`.

## Behaviour (v4, editorial layout)
- Nav: dark floating pill (70% of the screen width), menu button below 1280px.
- Header (pinned): the 3D logo floats in soft mist. Scroll and the message changes from "DDU – House of the Living God" to "A family where everyone is welcome"; on desktop the logo glides from right to left and spins once.
- Headings slide up line by line from behind a mask, everywhere.
- Who We Are and the Talk To Us photo open out from a rounded card to full width ("expanding window", class `win`).
- Upcoming Events: on desktop the photo on the right stays put and wipes to the event in the middle of the screen. On phones each event shows its own photo.
- Recent Events (pinned, deep purple): event cards slide sideways and tilt in 3D as you scroll, with a gold progress bar and arrows. One extra screen of scrolling per event.
- Gallery and Map: still.
- A few gold specks float over the whole page (kept light). The header has still light rays and soft mist behind the 3D logo.
- Everything pauses off screen and switches off for "reduce motion" users.

## Adding events
- Upcoming: copy an `<article class="stage">` block, give it the next `data-img` number, and add the same photo to the `#up-frame` list in the same order.
- Recent: copy an `<article class="slide">` block and update "Event 01 / 02" numbers.

## Social links
Facebook and Instagram are set in `js/config.js` (with the text shown for each). Add phone, email or YouTube there too.

## Images you can swap
- `images/collage-wide.webp` (desktop) and `images/collage-tall.webp` (phones): the header background.
- `images/mark.webp`, `images/word-1.webp`, `images/word-2.webp`: logo pieces. The 3D shape comes from `js/mark.js`.

## Design rules (after the unslop review)
- Spacing on a 4px grid. Text on light: ink, grey (`--mute`) and the faded heading line (`--dim`). On purple: `--on-1`, `--on-2`, `--on-3`.
- One accent: logo blue for the key word in each heading. Purple #3B1E54 for buttons and dark sections. No gradient text or colour glows.
- Labels in sentence case; Bebas Neue headings stay in capitals. No full stops at the end of headings.
- Corners: fields 10px, cards 16px, panels 20px; the nav and main buttons are pills.
- Signature: the wave line from the logo, above section intro text, under footer titles and under the active nav link on wide screens.
- Only real facts on the page. Add a stats row again only with numbers the church confirms.
