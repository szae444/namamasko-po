# A Christmas evening

The redesign uses the structure of a printed evening programme: a numbered sequence, strong typographic hierarchy, an ink-blue cover, warm paper interior, and a single large parol. Vermilion and lantern gold provide the accent colours. Existing illustrations are retained as local artwork.

Research references:
- https://www.youtube.com/watch?v=bfGcigdhMEE — Awwwards/Cuchillo, editorial design foundations: typography, grids, colour and art direction.
- https://verafiles.org/articles/the-visual-delight-of-the-filipino-parol — cultural background of the parol.
- https://www.kcrw.com/shows/kcrw-features/stories/parol — the lantern as a connection to home.

Design decisions: no scrolling marquee, no decorative card rotations, no glow effects, no animated entrance dependency. The hero uses one focal illustration and a clear invitation. QR codes remain on plain white tiles. Mobile layouts stack naturally. Existing keyboard controls and reduced-motion support are retained.

Wallet customization and guestbook entries remain local to each visitor. To change what all visitors see, edit the default settings in src/data/wallets.ts and deploy the build. A personalized poster carries the settings used to generate it.

The GitHub Check site workflow installs locked dependencies, builds the site, and uploads the static output as an artifact. It does not deploy automatically. Prettier provides npm run format and npm run format:check.
