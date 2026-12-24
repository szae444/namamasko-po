# Namamasko Po!

A handcrafted Filipino Christmas scrapbook for caroling and e-wallet aguinaldo: pick a carol and
sing along, scan a GCash or GoTyme Bank QR card, then knock on the door and leave a stamped greeting.

Built with Vite, React 19, TypeScript, and plain CSS. No backend, no accounts, no tracking.

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build locally
npm run typecheck # types only
```

Requires Node 20+ (developed on Node 22) and a modern browser with the Web Audio API.

## What is on the page

- **Hero** — a scrapbook cover with a call to play the carols or jump to the QR codes.
- **Carols & songbook** — four carols (*Jingle Bells*, *We Wish You a Merry Christmas*,
  *Silent Night*, *Ang Pasko Ay Sumapit*) arranged in `src/data/carols.ts` and synthesized live
  in the browser with the Web Audio API (`src/lib/audioEngine.ts`). The songbook scrolls the
  lyrics in sync with the music; tap a line to jump there. You can also load your own
  MP3 / WAV / OGG / M4A recording for any carol (it stays in memory for the visit).
- **E-aguinaldo QR codes** — GCash and GoTyme Bank cards with a full-size QR modal. Both ship with
  their official payment QR images. Numbers that contain masking bullets hide the Show/Copy controls, while plain
  numbers stay copyable. Every field, the header colour, the short note, and the QR image can be
  changed in **Customize my QR codes**.
- **Guestbook** — knock on the door to open the form, pick a stamp and ink colour, and pin your
  greeting to the board. Up to 30 notes, stored in this browser.
- **Footer** — page links, a snow toggle, and **Reset site data** (restores wallets, guestbook,
  and snow preference to the defaults).

## Payment QR codes

- **Official QRs** — `public/art/qr-gcash-clean.png` and `public/art/qr-gotyme-clean.png` are
  square crops of the provided wallet-app screenshots (`qr-gcash.png`, `qr-gotyme.png`), trimmed
  to the QR modules with a 10% white quiet zone. Both decode to the same payloads as the
  originals. Cards using them are labelled **Official QR** and keep the tile pure white.
- **Sample QR** — any wallet whose QR image was removed in Customize gets a contact-style code
  generated from its fields and labelled **Sample QR** on the card and in the preview, never as a
  payment code.
- **Replacing images** — open **Customize my QR codes**, upload a QR image exported from a wallet
  app (PNG, JPG, or WebP up to 12 MB, resized in the browser) or remove one to fall back to the
  generated sample. Settings export/import as JSON (images included, so keep exports private).
- **Your own poster** — after adding your name and QR image, **Download poster** in Customize (or
  **Save poster** in the enlarged QR view) generates an Instagram-ready 1080×1350 PNG poster
  matching the site poster design — both wallet cards with your names, masked numbers, notes, and
  QRs — and opens a preview
  you can save via **Download PNG**, the phone share sheet (**Share / save image** → gallery),
  **Open full size**, or long-pressing the image. It uses your uploaded QRs when present; a wallet
  without an image gets a sample ticket clearly marked “Sample QR”. Everything is generated
  locally in the browser.
- Wallet settings are stored as schema `version: 2`. Older saved settings that pointed at the
  original screenshot paths are migrated to the clean QR tiles on load.

## Hosting on GitHub Pages

The site deploys to GitHub Pages from the `gh-pages` branch of the `namamasko-po` repo
(`https://szae444.github.io/namamasko-po/`).

```bash
npm run deploy
```

`npm run deploy` builds with Vite base `/namamasko-po/` and pushes `dist/` to the `gh-pages`
branch (with `public/.nojekyll` so asset paths stay intact). Push source changes to `main` in git
as usual, then run `npm run deploy` whenever the hosted build needs a refresh. Local `npm run build`
and `npm run preview` stay at the root path.

## Poster

An A2 print poster lives in `public/poster/`: `namamasko-po-poster.svg` (self-contained — fonts,
risograph prints, and QR codes embedded as data URIs), `namamasko-po-poster.png` (1680×2376, for
sharing), and `namamasko-po-poster.pdf` (420×594 mm, the print master). It carries the official
GCash and GoTyme QRs plus a “scan to open” QR for the site URL. Regenerate the SVG with
`node scripts/build-poster.mjs`, then render the PNG/PDF from it in a browser (print to PDF at A2,
or screenshot at 1680×2376). The poster is also copied into the hosted build under `/poster/`.

## Privacy & storage

Everything stays in `localStorage` under the `namamasko.v1.*` keys:

| Key | Contents |
| --- | --- |
| `namamasko.v1.wallets` | Wallet labels, account details, notes, accents, uploaded QR images |
| `namamasko.v1.notes` | Guestbook notes (max 30) |
| `namamasko.v1.snow` | Snow preference (`on` / `off`) |
| `namamasko.v1.volume` | Carol playback volume |

No data is sent anywhere. If storage is blocked, the page still works for the current visit and
says so.

## Project layout

```
src/
  components/   Header, Hero, Ticker, CarolsSection, WalletCard, QrModal,
                EWalletSection, CustomizeDrawer, GuestbookSection, Footer,
                Snowfall, Ornaments (SVG marks and prints)
  data/         carols.ts, wallets.ts, guestbook.ts
  lib/          assets.ts, audioEngine.ts, music.ts, storage.ts, format.ts, image.ts,
                clipboard.ts, poster.ts, useQrData.ts, useModalFocus.ts, useReducedMotion.ts
  styles/       tokens.css, base.css, sections.css, wallets.css,
                guestbook.css, footer.css, overlays.css
public/art/     Risograph print SVGs (bell, silent-night, carolers), QR images
                (official clean tiles plus original screenshots), favicon
PRODUCT.md      Product scope and requirements
DESIGN.md       Visual direction, OKLCH tokens, typography, layout, QA checklist
```

## Accessibility & motion

- Semantic landmarks, labelled sections and controls, visible focus rings, and a keyboard skip
  link that jumps past the masthead to the main content.
- The QR modal and customize drawer trap focus, close on Escape, lock page scroll, and restore
  focus to the trigger.
- `prefers-reduced-motion` is respected: snow and sway are paused, the snow switch is disabled
  with an explanatory note, and door/scroll transitions become instant.
- Buttons, inputs, sliders, stamp and ink picks, colour swatches, and QR tiles meet a 44px
  minimum target size; inline text links stay compact. Carol playback has a polite live region
  announcing track and play/pause changes.

## Fonts & artwork

Fonts are self-hosted through Fontsource: Fraunces, Archivo, Caveat, Pinyon Script, and Courier
Prime.

The illustrations are a matching set of hand-built risograph-style SVG prints in `public/art/`:
`bell-print.svg` (two golden jingle bells with a crimson bow on a pine-green disc),
`silent-night-print.svg` (a nipa hut with a glowing window under a guiding star, flanked by
coconut palms), and `carolers-print.svg` (four silhouetted carolers with a parol, songbook, and
tambourine outside a cream house with a glowing doorway). They share a parchment field, a bold
colored shape, ink outlines, an inner ring line, corner sparkles, and a `feTurbulence` grain
overlay, and sit alongside the inline `ParolPrint` in `src/components/Ornaments.tsx`. Decorative
SVG marks (stars, stamps, doodles) also live in `Ornaments.tsx`.

## Verification

The production build was checked with headless Chrome at 1440, 1280, 768, 390, and 320 px:
no console or page errors, no horizontal overflow, and passing flows for the keyboard skip
link, playback, next/previous track, mute/volume, QR cards (official images loaded,
masking hides copy controls), copy number, show/hide number, QR modal, customize +
save + reload persistence, guestbook validation/post/persistence, reset site data, and reduced
motion. Visible buttons, inputs, sliders, tabs, stamp and ink picks, colour swatches, and QR
tiles were measured at 44px or more in both axes; compact inline text links stay below that.
