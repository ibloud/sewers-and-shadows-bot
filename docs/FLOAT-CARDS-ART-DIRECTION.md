# Float Cards — art direction and acceptance
Status: artwork brief for owner review, not a released illustrated deck. The existing 52-card engine, rank comparisons, simultaneous reveal and six-card hand remain unchanged.

## Card art
Use the existing Derry manga artwork in browser/story-art/derry-arrival.webp and browser/story-art/derry-deduction.webp as the visual reference, not as textures to crop or redraw. Noir ink, violet accents, wet stone, Victorian circus silhouettes, warm lantern light. The original protagonist Violet is a Black woman with dark curls and a dark theatrical costume. Preserve the approved character design; avoid a new likeness or a face that changes identity. No actor likeness, film still, third-party logo, or copyrighted source illustration.
- Number cards: traditional high-contrast ranks 2–10 and the actual four suit symbols (clubs, diamonds, hearts, spades), mirrored at the corners; simple suit pips with restrained original ornamental textures.
- Court cards: jack, queen, king; original stylized portrait compositions within the same frame, with clearly legible conventional rank and suit. Violet can be the queen concept for review; no rank-specific power or new lore is implied.
- Aces: one large conventional suit mark, readable rank in the corners, understated original ornament.
- Common back: perfectly 180-degree rotationally symmetric dark ink frame, violet labyrinth/maze ornament and a subtle lantern-like diamond of light; no rank/suit information and no orientation clue. The same back is shared by every card. Do not treat the maze as a new clue or game mechanic.

## Production
Review a concept sheet first. Generate individual transparent-free portrait assets at one consistent 2.5:3.5 aspect ratio; use identical dimensions and margins. Keep rank/suit labels machine-readable in the HTML rather than relying on generated lettering. Validate all 52 rank/suit combinations, no duplicates, a single common back, and contrast at mobile size. Keep CSS/text fallback; decorative art must not affect accessible names, choice, hidden commitment or reveal. Do not change rules or publish unapproved assets. Record prompt, author/tool, source references, review decision and rights in provenance before publication.

## Published artifact checks (7 December 2026)
Verified the Pages workflow archive against its published snapshot: index.html, float-chess.html, float-cards.html and referenced local assets exist. Executed the published game.js in Node: one legal chess move and finish; 50 independently shuffled six-round card matches, invalid and stale action rejection, leave behavior, and local HTML reference checks passed. Browser navigation from both a local server and an offline fixture was blocked by the test environment (ERR_BLOCKED_BY_ADMINISTRATOR); no browser layout, accessibility, live route, iPad or VoiceOver pass is claimed.
