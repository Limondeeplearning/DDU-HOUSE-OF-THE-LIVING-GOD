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

## Behaviour
- Header: 3D church logo (turns slowly, tilts toward your finger or mouse, spins away as you scroll) over a photo-wall collage of the gallery. To make the collage stronger or fainter, change the white values in `.hero__veil` in `css/style.css`. If a phone cannot do 3D, the flat logo shows instead.
- One scroll effect, the "expanding window", on Who We Are, Recent Events and Talk To Us: the section starts as a rounded card and grows to full width while its content rises in. To use it on another section, add the class `win` to that `<section>`; remove `win` to turn it off. The other sections have no scroll animation.
- Light mist drifts through each section, and a few gold specks float over the page.
- All motion pauses when off screen or when the tab is hidden, and switches off for "reduce motion" users.

## Images you can swap
- `images/collage-wide.webp` (desktop) and `images/collage-tall.webp` (phones): the header background.
- `images/mark.webp`, `images/word-1.webp`, `images/word-2.webp`: logo pieces. The 3D shape comes from `js/mark.js`.
