# KKR SUPPLIERS – Website

Static website (HTML/CSS/JS) with English / Telugu switch, gallery, catering menu and WhatsApp booking.

## Adding gallery photos
Copy photos into the right category folder, named in order:

```
images/gallery/tents/image_1.jpg, image_2.jpg, image_3.jpg ...
images/gallery/decoration/image_1.jpg ...
images/gallery/catering/image_1.jpg ...
images/gallery/events/image_1.jpg ...
```

- Formats: `.jpg`, `.jpeg`, `.png`, `.webp`
- They show up automatically, in number order, under the matching filter button — no code changes needed.
- Don't skip more than 2 numbers in a row (the site stops looking after 3 missing numbers).
- The photos there now are random placeholders — replace them with your own using the same names.

## Logo
`images/logo.svg` — used in the header, footer and browser tab icon.

## Put it on GitHub Pages
1. Create a repository on GitHub and upload all these files.
2. Repo **Settings → Pages → Source: Deploy from a branch → `main` / root** → Save.
3. Site goes live at `https://<username>.github.io/<repo>/` in 1–2 minutes.

## Change business details
- Phone / WhatsApp numbers → `js/config.js`
- All text (English + Telugu) → `js/translations.js`
