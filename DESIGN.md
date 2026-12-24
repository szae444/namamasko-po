# Namamasko Po! — Design Direction

## Concept: "The Pasko Scrapbook"

A moss-green table holds an open cream scrapbook. On the page: a dusty-rose archival folder, a polaroid print of carolers, a typed dossier with three punch holes, a paper-clipped risograph parol, a jingle-bell riso print clipped like ephemera, and a sky-blue sheet peeking out from underneath. The opening headline is bold, inky, and hand-set — part editorial spread, part zine cover. Every interactive area feels like a physical object on that table, not a floating SaaS card.

Two references are fused, not averaged:

- **Editorial scrapbook / archival folder** (Yasmeen Afifi): moss frame, cream canvas, ink hairlines, dusty-rose folder tab, three-hole punched sheets, paperclips, metallic charms, polaroids, typed labels, cobalt rubber stamps.
- **Playful handcrafted zine** (Kika MacFarlane): generous off-white breathing room, huge ink-black uppercase display type, charming inline festive illustrations, and bright risograph accents (crimson, mustard, tangerine, pine).

The result is warm, tactile, and legible: one cohesive palette, two paper families (parchment and bright off-white), one ink, and spot colors used like printing plates.

## Color system (OKLCH tokens)

Tokens live in `src/styles/tokens.css`. Hex equivalents are noted for reference only; components consume OKLCH tokens.

| Token | OKLCH | Hex ref | Role |
| --- | --- | --- | --- |
| `--moss` | `oklch(0.566 0.102 120.5)` | `#6E7F34` | Outer frame, table surface |
| `--moss-deep` | `oklch(0.453 0.085 121.1)` | `#4F5D22` | Frame texture, hover on moss |
| `--parchment` | `oklch(0.955 0.021 91.6)` | `#F5F0E1` | Main paper canvas |
| `--offwhite` | `oklch(0.980 0.010 87.5)` | `#FBF8F1` | Songbook, QR tiles, breathing room |
| `--paper-deep` | `oklch(0.914 0.028 88.8)` | `#EAE2CE` | Folder shadow, recessed paper |
| `--ink` | `oklch(0.213 0.006 91.6)` | `#1A1916` | All text, borders, stamps |
| `--ink-soft` | `oklch(0.398 0.014 89.8)` | `#4A473F` | Secondary text on paper only (7.2:1) |
| `--rose` | `oklch(0.733 0.112 0.4)` | `#E28AA5` | Archival folder, hero backdrop |
| `--rose-deep` | `oklch(0.642 0.124 1.7)` | `#C96A87` | Rose stamp shapes, note slip tint |
| `--sky` | `oklch(0.841 0.037 245.7)` | `#B8CEE2` | Under-sheets, bank card header |
| `--sky-deep` | `oklch(0.749 0.059 245.4)` | `#8FB2D1` | Sky rules, inactive marks |
| `--cobalt` | `oklch(0.500 0.224 266.8)` | `#2B4EE0` | Stamp ink, GCash accent, focus ring on paper |
| `--olive` | `oklch(0.542 0.108 117.1)` | `#6B7722` | Velvet tag, secondary stamp |
| `--crimson` | `oklch(0.578 0.206 29.0)` | `#D93025` | Primary festive plate, play button, active lyric |
| `--mustard` | `oklch(0.773 0.140 78.6)` | `#E5A93B` | Highlight marker, stars, warm accent |
| `--tangerine` | `oklch(0.697 0.161 48.9)` | `#EB7A34` | Accent option, riso accents |
| `--pine` | `oklch(0.534 0.101 163.0)` | `#257F5C` | GCash-ish plate, holly leaves, success |
| `--white` | `oklch(1.000 0.000 89.9)` | `#FFFFFF` | QR quiet zone only |
| `--paper-shadow` | `oklch(0.34 0.03 85 / 0.22)` | — | Soft object shadows |

Rules:

- Ink always sits on paper tokens. Colored surfaces (`rose`, `sky`, `mustard`, `moss`) use ink for text, never mid-gray.
- On ink / crimson / pine / cobalt fills, text is `--offwhite`; verify 4.5:1 (white on crimson 4.8:1, on pine 4.9:1, on cobalt 5.9:1, on ink 16:1).
- No gradient text, no purple/neon, no dark-mode inversion. Gradients are limited to physical sheen on metal, shadow falloff, and paper grain.

## Typography

All fonts are self-hosted via Fontsource so the page works offline.

| Role | Family | Usage |
| --- | --- | --- |
| Masthead script | **Pinyon Script** 400 | "Namamasko Po!" masthead, footer sign-off, short flourishes. Never body copy. |
| Editorial display | **Fraunces Variable** (opsz 144, wght 600–900, SOFT 100, WONK 1) | Hero headline, section headlines, wallet names, modal titles. Italic for one accent word per heading. |
| Utility / nav sans | **Archivo Variable** (wght 500–800, wdth 88–100) | Nav, buttons, labels, chips, captions, table headers. Uppercase + tracking. |
| Dossier typewriter | **Courier Prime** 400 / 700 / italic | Dossier sheet, lyric sheet, timestamps, serial numbers, QR captions. |
| Handwritten margin notes | **Caveat Variable** (wght 500–700) | Polaroid captions, annotations, knock door, guestbook messages. |

### Type scale

Fluid, `clamp()` based, 1.25 ratio with display jumps:

| Token | Size | Use |
| --- | --- | --- |
| `--text-2xs` | `0.6875rem` / 11 px | Serial labels, kicker metadata (tracking 0.16em) |
| `--text-xs` | `0.75rem` / 12 px | Micro captions, stamps |
| `--text-sm` | `0.875rem` / 14 px | Helper text, nav links |
| `--text-base` | `1rem` / 16 px | Body, buttons, inputs |
| `--text-lg` | `clamp(1.0625rem, 0.95rem + 0.3vw, 1.1875rem)` | Lead paragraphs |
| `--text-xl` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)` | Card headings, track titles |
| `--text-2xl` | `clamp(1.75rem, 1.35rem + 1.6vw, 2.5rem)` | Sub-section headings |
| `--text-3xl` | `clamp(2.25rem, 1.5rem + 3vw, 3.75rem)` | Section headlines |
| `--text-4xl` | `clamp(2.75rem, 1.6rem + 4.6vw, 5rem)` | Feature headlines |
| `--display` | `clamp(3.3rem, 13vw, 7.2rem)` stacked; `clamp(4rem, 7.1vw, 6.9rem)` desktop split | Hero headline only |
| `--script` | `clamp(2.1rem, 0.9rem + 3.4vw, 4.1rem)` | Masthead |

Line heights: display 0.86–0.92; headings 1.02–1.12; body 1.55–1.65; labels 1.2. Display tracking −0.035em; label tracking +0.14em.

## Spacing, grid, shape

- Base unit 4 px. Rhythm: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Tokens: `--space-1` 4px through `--space-12` 128px; section padding `clamp(4.5rem, 9vw, 8.5rem)`.
- Page max width 1400 px; content max width 1240 px; gutter `clamp(1.25rem, 4vw, 4rem)`.
- 12-column CSS grid for hero, carols, wallets, and guestbook. Collapse at 1080 px (hero), 960 px (carols, wallets), 760 px (guestbook).
- Radii: 2–4 px on paper cards and buttons; 10–16 px on folder shapes; circles only for true round objects (play button, hole punches, stamps). No pill-shaped buttons.
- Borders: 1.5 px ink for primary objects, 1 px ink for internal rules, dashed 1 px for tear/receipt lines.
- Shadows are print-like: hard ink offset (`3px 3px 0 var(--ink)`) for tactile buttons, soft paper lift (`0 14px 28px -18px`) for scrapbook layers. No glassmorphism, no glow.

## Paper, texture, and print artifacts

- Body/table: moss with CSS grain and a faint woven pattern.
- `.page`: parchment with two low-opacity radial washes (warm light top-left, cool shadow bottom-right) and an inline SVG `feTurbulence` grain overlay at `soft-light` / low opacity. Grain sits on a non-interactive pseudo-element.
- Folder: rose with clipped tab, slightly darker inner edge, grain overlay.
- Songbook: off-white with ruled lines every 34 px (sky-deep at 38% alpha), a crimson margin rule, and three punch holes showing the parchment beneath.
- Stamps: ink borders at 1.5–2 px, rotated −4° to 6°, uppercase tracked type, sometimes distressed with `mix-blend-mode: multiply` on paper. No badges with pulsing dots.
- Tape: translucent mustard strips with torn edges using `clip-path` polygons. Used sparingly (polaroid, QR instruction note).
- Cherished imperfection: random-looking but fixed rotations (−4°, 1.5°, 2.5°) on paper layers; no animation of layout objects except tiny charm sway and snow.

## Artwork direction

All artwork is bundled locally in `public/art/`. No stock or AI-generated imagery remains: the illustrations are a hand-built risograph-style print series, and the payment images are trimmed official QR codes.

### Risograph print series

Three SVG prints in `public/art/` plus the inline `ParolPrint` share one recipe so they read as a printed set: parchment field (`#f5f0e1`), one large colored shape (disc or panel) with a thin inner ring line, flat spot-color fills, bold ink outlines (`#1a1916`), sparkles and dots, a small `feTurbulence` grain overlay at `multiply` (opacity ≈ 0.48), and a faint ink frame. No gradients, no soft shadows, no photographic texture.

1. **`carolers-print.svg` (640×800, 4:5)** — cobalt night sky inside a rounded navy-blue panel, crescent moon, stars, floating notes; a cream house with a tangerine thatched roof, lit capiz window, and a glowing mustard arched doorway with a warm light spill on the lawn; four ink silhouettes (a tall caroler with a bun and crimson scarf holding a bamboo pole with a crimson-and-mustard parol, a hatted caroler holding an open cream songbook, a ponytailed girl with a tambourine, and a small kid in a crimson beanie waving) plus fireflies and grass tufts. Placed in the hero polaroid (full 4:5) and as album art for *Ang Pasko Ay Sumapit* (square `object-fit: cover` crop keeps the figures and doorway readable).
2. **`silent-night-print.svg` (640×640)** — deep navy disc with a guiding mustard four-point star and halo, pine-and-cobalt layered hills, a nipa hut with a tangerine roof, glowing capiz window, dark doorway, and a tiny hanging parol; two coconut-palm silhouettes (far one lighter, near one darker) and fireflies. Album art for *Silent Night*.
3. **`bell-print.svg` (640×640)** — pine-deep disc with a lighter mossy mound, two golden jingle bells with ink slots and clappers, a crimson bow with highlight strokes, forward-swept pine sprigs with crimson berries, sparkles and stars. Album art for *Jingle Bells* and the clipped "ephemera" card in the hero folder.
4. **`ParolPrint` (inline SVG, `viewBox 400×400`)** — centered star lantern with streamers in crimson, mustard, tangerine, and pine on cream; the original style anchor. Album art for *We Wish You a Merry Christmas* and the tucked art card in the hero folder.

### Payment artwork

- `qr-gcash-clean.png` (516×516) and `qr-gotyme-clean.png` (853×853) are square crops of the original wallet screenshots (`qr-gcash.png`, `qr-gotyme.png`) cut to the QR modules with a 10% white quiet zone; both decode to the same payloads as the originals. Displayed inside pure white tiles with no rotation, filters, or overlays.
- When a wallet's QR image is removed in Customize, a sample code is rendered at runtime by `qrcode` with a white quiet zone and labelled "Sample QR".

Inline ornaments (star, parol, bell, holly, ribbon, guitar, stamp marks) are refined vector drawings with intentional line weight and two-tone riso-style fills — decorative marks, never crude mascots. No emoji as artwork. No broken external URLs. If any raster artwork is added later it must be optimized and free of legible garbled text or generator watermarks.

## Layout blueprint

1. **Frame**: moss table border `clamp(10px, 1.5vw, 20px)` around `.page` (parchment, 2 px ink border, hard outer shadow).
2. **Header**: three-column editorial masthead — left nav (Carols, E-Aguinaldo), center `Namamasko Po!` in Pinyon Script with tiny star flourishes, right nav (Guestbook, Customize button). One row ≥ 900 px; stacked two-row layout below. Bottom ink rule.
3. **Hero**: 12-col split. Left 6.5 cols: handwritten hello, stacked Fraunces headline with inline parol and bell, lead paragraph, primary "Play the carols" + secondary "Send e-aguinaldo" actions, small "built-in carols / works offline" footnote. Right 5.5 cols (overlapping by one gutter at ≥ 1200 px): scrapbook composition — rose folder with tab, sky paper, carolers polaroid, typed dossier sheet with holes, risograph art card, bell ephemera, paperclip, charms. On ≤ 1080 px the composition moves below the copy and scales.
4. **Ticker**: ink band with repeating "MALIGAYANG PASKO ✦ SIMBANG GABI ✦ ..." in tracked Archivo, mustard stars; CSS marquee pauses on hover and under reduced motion.
5. **Carols (01)**: section masthead left (index label, "Pick a carol. / Sing it loud."), editorial note right. Below, a sky-blue under-sheet tilted −1.2° behind a two-column spread: player panel on the left (album art, title, transport, seek, volume, set list, upload-your-own) and three-hole songbook on the right (header, clickable synced lyrics, footer). Mobile stacks with the songbook below the player.
6. **E-Aguinaldo (02)**: rose-tinted band / folder-tab header, headline "Padala ang aguinaldo. / Walang pila." Two wallet cards in a 12-col grid (GCash 6 cols, GoTyme Bank 6 cols offset down 28 px; equal alignment on tablet/mobile). Each is a ticket-like paper object: colored header band with wallet name and "QR 01" serial, white QR tile with an "Official QR" or "Sample QR" caption, account rows, enlarge button (plus Show/Copy and a "Copy number" button only when the number has no masking bullets), and a footnote that reads "Official payment QR. Double-check the account name before sending." or the sample-code notice when a generated code is shown.
7. **Guestbook (03)**: sky-blue paper backdrop strip and cream spread. Left: CSS-crafted door with wreath, "TOK! TOK! TOK!" sign, knock button; the note form reveals/animates open beside it. Right: a loose grid / masonry of stamped greeting slips (handwritten messages on tinted paper, rotated, with stamps and names). Seeded notes plus visitor notes.
8. **Footer**: ink band with Pinyon sign-off "Maligayang Pasko!", local-only privacy note, snow toggle, reset, back to top.

## Component behavior and motion

- **Buttons**: hard-shadow press (`translate(2px, 2px)` + shadow shrink). Hover lifts 1 px and deepens shadow. Active presses in. Focus-visible: 3 px cobalt outline offset 3 px on paper; 3 px mustard outline on dark fills.
- **Play button**: 64 px crimson circle with cream icon and hard ink shadow; icon swaps between Play and Pause; `aria-label` reflects state. Small equalizer bars animate only while playing.
- **Lyrics**: active line gets mustard highlighter sweep + bold ink + small ❧ marker; past lines soft ink; upcoming ink; active line scrolls into view within the sheet (`block: 'nearest'`), never the page.
- **QR cards**: QR tile is pure white, 4-module quiet zone, black modules, rendered at ≥ 512 px and displayed at 200–240 px; no rotation, filters, or overlays on the tile. Uploaded images sit inside a fixed white tile with `object-fit: contain`.
- **Modal / drawer**: fade + 8 px slide; body scroll locked; focus moves to close button; Escape closes; backdrop click closes; focus returns to trigger. Drawer is a right-hand paper sheet on desktop and a bottom sheet (max-height 92dvh) on mobile.
- **Knock door**: door swings open 8° on hover/focus; on click, "Tok! Tok! Tok!" pulses twice then form receives focus. Reduced motion: door simply opens and focus moves, no shake.
- **Snow**: fixed full-page canvas, ≤ 70 flakes, radial soft dots, low alpha (0.35–0.7), slow fall and drift; respects DPR; paused when tab hidden, reduced-motion, or toggled off. Twinkle stars in hero only.
- **Reduced motion**: disable marquee translation, snow, charm sway, door shake, smooth scroll, and all transform transitions; keep opacity changes instant.
- **Sound**: no autoplay. Volume changes ramp smoothly. Mute remembers prior volume. Uploaded audio is revoked on remove/unmount.

## Microcopy highlights

- Masthead: "Namamasko Po!" with kicker "A Filipino Christmas scrapbook · Pasko 2026".
- Hero lead: "Maligayang Pasko! Play the carols, sing along, and send a little aguinaldo straight to my e-wallet — no envelope required."
- Carols heading: "Pick a carol. *Sing it loud.*" Note: "Four classics, knitted live in your browser with the Web Audio API. Nothing to download."
- Wallet heading: "Padala ang aguinaldo. *Walang pila.*" Sub: "Scan with GCash or GoTyme Bank. Or tap a card to enlarge the QR for a friend's phone."
- Customize intro: "These wallet settings live only in this browser. GCash and GoTyme start with the official QR images shipped with the page. Upload or replace either image below, or remove one to fall back to a generated sample code."
- Guestbook heading: "Knock, knock — *namamasko po!*" Sub: "Leave a short holiday greeting. It gets stamped right onto the page."
- Footer: "Maligayang Pasko at Manigong Bagong Taon." Privacy: "No accounts, no analytics, no cookies. Your notes and QR settings stay in this browser."

## Anti-slop rules (hard)

- No purple/neon gradients, dark-mode glow, glassmorphism, or blurred blobs.
- No pulsing status dot above headlines; no "biscuit pills"; no gradient-filled keywords.
- No decorative grid backgrounds or blueprint lines.
- No nested cards-inside-cards-inside-cards; one physical paper object per content block, with internal rules instead of sub-cards.
- No generic three-column SaaS icon grid or interchangeable feature tiles.
- No Inter, Roboto, Poppins, or system-ui as the design voice.
- No gray text on colored backgrounds; colored surfaces pair with ink or verified off-white.
- No crude hand-coded SVG mascots, emoji art, or broken/placeholder imagery; illustrations are deliberate riso-style prints (see Artwork direction).
- No lorem ipsum; no fake testimonials; no invented payment logos.

## Accessibility and craft floor

- WCAG AA contrast on all text and controls; placeholder text ≥ 4.5:1; focus-visible everywhere.
- Semantic landmarks (`header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`), one `h1`, logical heading order.
- All icon-only controls have `aria-label` and ≥ 44 × 44 px hit area. Range inputs have labels and announced values.
- Live regions: copy success, guestbook submission, wallet save, import results. Errors are text, not color alone.
- Keyboard: full tab order; modal/drawer trap focus and close on Escape; lyric jump controls are buttons; label rows never rely on click-only divs.
- Images: descriptive local `alt`; decorative ornaments `aria-hidden`.
- Touch: 44 px minimum; no hover-only information; door click target is large.
- Responsive: verify 320, 375, 390, 768, 1024, 1280, 1440 px. No horizontal scroll; long names/numbers wrap or truncate with copy access; QR never smaller than 180 px.
- Performance: local fonts (woff2), local images ≤ ~350 KB each, no runtime network calls, lazy-load below-fold art, preload masthead font.
- Privacy: localStorage keys versioned (`namamasko.v1.*`); imported JSON validated; quota errors surfaced with friendly copy.
- QA: `npm run build` zero errors; Playwright screenshots at 1440 × 1000 and 390 × 844; exercise play, track switch, seek, upload, copy, enumerate modal, drawer save, export, guestbook, reduced-motion, and 320 px overflow.

## File ownership (design system)

- `src/styles/tokens.css` — OKLCH tokens, type scale, spacing, radii, shadows, font stacks.
- `src/styles/base.css` — reset, typography, paper grain, page frame, utility primitives, focus, buttons, fields, icon buttons.
- `src/styles/*.css` — per-section layout in `App.css` or split section files; components never hard-code hex colors.
- `public/art/*` — riso print SVGs and official QR tiles, all local and offline.
