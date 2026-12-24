# Namamasko Po! — Product Brief

## One-liner

A handcrafted Filipino Christmas scrapbook where visitors can play and sing along to carols, then send a little aguinaldo straight to an e-wallet — no envelope, no queue, no app install.

## Why it exists

Christmas caroling in the Philippines is a visit: you knock, you sing, someone opens the door, and an aguinaldo changes hands. When the door is a group chat and the aguinaldo travels by GCash or GoTyme Bank, the ritual loses its texture. This site restores the feeling of a scrapbook passed around at the door while keeping the payment step completely practical.

The site is a personal holiday greeting — not a store, not a payment processor, and not a SaaS landing page. It should feel like it was pasted together with care: folder tabs, punched sheets, riso prints, stamps, and handwritten notes.

## Primary goals

1. **Make carols play instantly.** A visitor presses one obvious play control and music begins. No upload, no sign-in, no external audio file required. The built-in Web Audio API ensemble performs four classics offline.
2. **Make singing along easy.** Lyrics stay in view on a three-hole-punched songbook sheet, highlight the current line, and can be clicked to jump to that line.
3. **Make e-aguinaldo frictionless.** Two high-contrast wallet cards — GCash and GoTyme Bank — present a large scannable QR, account details (copyable when unmasked, masked when the number already contains hiding bullets), and a tap-to-enlarge QR view for scanning from another phone. Both ship with their official payment QR images.
4. **Make it the owner's own.** A Customize drawer lets the owner edit names, numbers, notes, accents, and QR images (upload or remove). Everything persists in `localStorage` and can be exported or imported as JSON.
5. **Make it feel alive.** A playful "Knock, knock — Namamasko po!" guestbook lets visitors stamp a short greeting onto the scrapbook page. Snowfall and twinkling charms add ambience and yield to `prefers-reduced-motion`.

## Audience and context

- **Visitors:** friends, family, and colleagues on phones (often inside a messaging app's in-app browser) and on laptops. They may be on slow connections; all artwork and audio engines are bundled locally.
- **Owner:** one person customizing wallet info once, then sharing the site each December.
- **Occasion:** December, Simbang Gabi, Christmas Eve, and New Year. Copy mixes English and Tagalog naturally and warmly.

## Functional requirements

### 1. Carol player

- Four built-in carols: *Jingle Bells*, *We Wish You a Merry Christmas*, *Silent Night*, and *Ang Pasko Ay Sumapit*.
- Built-in polyphonic Web Audio engine: celesta / music-box melody, plucked acoustic guitar chords, upright bass, soft pad on gentle carols, sleigh bells, and a light convolution reverb. Audio starts only after an explicit play action.
- Controls: play / pause, previous / next track, seek, volume, mute, and track selection from a set list.
- Optional custom audio: upload `.mp3`, `.wav`, or `.ogg` files. Custom tracks play through an `<audio>` element, stay on the device for the current visit, and can be removed.
- Synced lyrics: active line highlight, click-to-seek, previous / upcoming states, and a "line x of y" indicator.
- Track switching while playing continues playback with the new track; finishing a track advances to the next one.

### 2. E-aguinaldo wallets

- Default cards: **GCash**, **GoTyme Bank**.
- Each card: large QR on a pure white tile, wallet name, account holder, account number (unmasked numbers are masked by default with Show and Copy controls; numbers that already contain masking bullets are shown as-is with copy controls hidden), "Enlarge QR" action, and a short note.
- Default QR sources: GCash and GoTyme Bank use official payment QR images bundled in `public/art/` (square crops of the provided wallet screenshots with a 10% white quiet zone, decode-verified against the originals) and are labelled **Official QR**. If a wallet's image is removed in Customize, a contact-style sample payload is rendered through the `qrcode` library and labelled **Sample QR**. The site never claims to process payments.
- If no QR image is present for a wallet (or the owner removes it), the generated sample code is used and labelled as a sample; older saved settings with schema `version: 1` are migrated to schema `version: 2` clean QR paths and fall back to the bundled image when their stored image is null.
- Enlarged QR modal: full-screen, high-contrast, phone-friendly, wallet name and number visible, Escape / backdrop / close button to dismiss.
- Copy button: uses `navigator.clipboard` with a `document.execCommand` fallback and announces success via an `aria-live` region.
- Customize drawer: edit each wallet's display name, account name, account number, note, accent, and QR image. Uploaded images are resized in-browser (max 720 px, PNG kept as PNG when transparent, otherwise JPEG) before being saved; removing an image falls back to the generated sample for that wallet. A **Download poster** action in the drawer (and **Save poster** in the QR modal) renders a shareable PNG poster of the current wallet — name, account, masked number, note, and QR — labelled Official or Sample honestly.
- Config persistence: versioned `localStorage` key, resilient to malformed data and quota errors. Export JSON and import JSON; restore defaults.
- The bank card still supports an optional second account line for owners who want to show two bank numbers without cramming.

### 3. Guestbook

- Funny, gentle "Tok! Tok! Tok!" door panel that invites visitors to knock; clicking the door reveals / focuses the note form.
- Fields: name, short message (max 120 characters), stamp choice (parol, bell, holly, star), ink choice (crimson, cobalt, pine, tangerine).
- Notes render as rotated paper slips with a stamp mark, name, message, and date. Seeded with a few warm sample notes so the page never looks empty.
- Notes persist in `localStorage` (newest first, capped at 30). Delete only own newly added notes via a small remove action; seeded notes stay. No profanity filtering beyond basic length / empty validation; no network calls.

### 4. Ambience and shell

- Gentle snow canvas overlay and a few twinkling star charms; both disabled under `prefers-reduced-motion`. Snow can be toggled off from the footer / header control and remembers the choice.
- Smooth anchor navigation: Carols, E-Aguinaldo, Guestbook, and a Customize trigger.
- Footer with a short sign-off, local-only privacy note, reset link, and back-to-top.

## Non-goals

- No backend, accounts, analytics, cookies, payment API, or server-side storage.
- No automatic reconciliation of payments; QR images and numbers are the owner's responsibility.
- No dark mode. The design is a single, confident daylight-paper world.
- No generic component library or Tailwind.

## Content voice

- Warm, playful, a little cheeky; English with natural Tagalog phrases ("Namamasko po!", "Maligayang Pasko", "Tok! Tok! Tok!").
- Short sentences. Concrete nouns. No corporate filler, no exclamation-mark spam.
- Sample data is clearly sample data: masked default numbers stay masked, and any generated fallback code is labelled "Sample QR" on the card, in the modal, and in the drawer.

## Privacy and honesty

- All customization and guestbook data stays in the visitor's browser via `localStorage`. Exporting JSON is explicit and local.
- Cards backed by a real QR image are labelled "Official QR" and say to double-check the account name; cards with a generated code are labelled "Sample QR" and never presented as payment codes.
- Uploaded QR data URLs and the bundled official QR images are never sent anywhere; there are no runtime network calls.

## Success criteria

- `npm run build` completes with zero TypeScript or Vite errors.
- First play produces audible, musical output through the Web Audio engine; pause, resume, seek, next, volume, and lyric sync behave correctly.
- Official GCash and GoTyme QR tiles render crisp and square (clean crop, white quiet zone) at card size, an image-removed card falls back to a clearly labelled sample, and the Enlarge modal works on desktop and mobile.
- Customize uploads, edits, export, import, and reset persist across reloads.
- Guestbook adds, renders, and persists notes; knock door and focus behavior work.
- No horizontal overflow at 320, 375, 768, 1024, 1440 px; reduced-motion mode disables snow and non-essential animation.
- Visual review shows no forbidden AI-slop patterns and no broken artwork.
