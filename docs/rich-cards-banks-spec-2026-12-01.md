# Rich detail cards — banks & payday loans first slice (spec, Dec 1, 2026)

Johnny's instruction, today (Dec 1, 2026, 13:08 ET): IGN's GTA 6 map is "how my map
should be like" — tap a marker, get a rich card: photo + description + the numbers
that matter (sell value / security level / cash take). Reference logged at
`docs/reference-ign-map-2026-12-01.md`.

## What I checked in our own data (Dec 1, 2026, `public/data/locations.json`, 5,708 entries)

The good news: **the bank numbers are already in our data — buried in prose, not
shown as numbers.** No new dataset needed for slice 1.

- 110 entries carry `Take value: $X - $Y` in their description; 108 of those also
  carry `Security: Low/Medium/High`.
- Bank-named robbery entries: **20**. 18 have a take value, 16 have a security level.
  - Top take in the set: **Lombank – Downtown, Vault, High security, $135,000–$205,000**.
    Same range on Lombank – Ocean Beach (Vault).
  - The IGN reel's example, Bayside Lombank, is ours too: **Lombank – Bayside,
    Teller, Medium, $15,000–$45,000**.
  - Fleeca – VCIA (Vault, High, $100,000–$150,000) and Fleeca – Downtown
    (Vault, High, $100,000–$150,000) round out the big three.
- Payday-loan stores (IGN's other filter in the reel): **4** with takes —
  Payline Loans 247 ($5,000–$15,000, Medium), Payday Loans Southside
  ($5,000–$15,000, Medium), Little Cuba ($15,000–$25,000, High), Rockridge
  ($5,000–$15,000, Medium).
- **Slice 1 = 24 entries: 20 banks + 4 payday-loan stores.** That is exactly the
  two IGN filter categories he saw in the reel.

## What is NOT ready (do not promise it yet)

- **Standout vehicles: 108 entries, ZERO with a sell value in our data.**
  IGN's "$24,000 sell values" are not in any licensed source we hold. That slice
  needs a new sourced dataset first (candidate flagged in DATA_SOURCES §4:
  GTA 6 Loot Map, MIT-licensed loot dataset). Sourcing job, not a build job.
- **Safes: 95 safe-named robbery entries, but only 9 carry a structured
  `Code:` and amounts are scattered in prose** ($458, $800, $1,000, codes
  1747 / 44017 / 7869…). Slice 2 after banks; needs manual cleanup, not a parse.
- **Duplicates to flag, not silently fix:** "Lombank – Ocean Beach" appears 3×
  with different robbery types/takes (Teller $15k–$45k High; Vault $135k–$205k
  High; Vault $75k–$135k Medium) and "Fleeca – Ocean Beach" 2×. Likely separate
  targets in the source data — keep all three, show the robbery type on the card
  so they read as different entries.

## The photo problem — the one IGN piece we cannot copy

IGN's cards show in-game screenshots. We cannot: Rockstar/Take-Two material is
expressly NOT covered by our CC BY 4.0 source license, and our importer
deliberately drops the `screenshot` field (DATA_SOURCES §1, carve-out B).
**Honest substitute: a zoomed crop of our own licensed map tiles centred on the
marker** as the card image — same "what it looks like" job, zero Rockstar IP.
No gameplay photo, ever.

## Build (what changes, in order)

1. **Enrichment, not hand-edits.** `scripts/import-data.mjs` regenerates
   `public/data/locations.json` from source, and the daily refresh cron
   (`gta-6-map-daily-refresh`, next run Dec 2, 09:56 ET) re-runs it — hand-edits
   to that file would be wiped. So: a new enrichment step (e.g.
   `scripts/enrich-take-values.mjs`) that parses `Security:`, `Take value:`,
   `Robbery:` out of descriptions into new optional fields on `GameLocation`
   (`src/types.ts`: `takeMin`, `takeMax`, `security`, `robberyType`), run after
   import, writing a separate overlay or the enriched fields back in a way the
   importer preserves. Values stay verbatim from source — no invented prices.
2. **Detail sheet (`src/main.ts`, `openDetail`)**: stat chips at the top of the
   card — Take range, Security, Robbery type — above the About text, with the
   verification badge kept. Same pattern IGN uses; numbers first.
3. **Tile-crop thumbnail** on the card (own tiles only, see photo rule above).
4. Rebuild + publish the same way the game-style rebuild shipped (Nov 30).

## Decision for Johnny (one word)

- **Go on slice 1 (24 banks + payday loans)?** I build the parse + chips + tile
  thumbnail for those, he taps through them on his phone.
- Slice 2 (remaining 86 take-value entries — stores, restaurants, gang spots)
  and the safes cleanup follow only after slice 1 looks right.
- Standout-vehicle sell values stay out until a licensed source for them is found.

## Status

Spec only, Dec 1, 2026. Nothing built, nothing published, no data changed.
Johnny's go pending.
