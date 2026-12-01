# Design reference — IGN interactive GTA 6 map (Johnny, Dec 1, 2026)

Johnny sent an Instagram reel (by @aiboy.ai, Nov 26, 2026) screen-recording IGN's interactive GTA 6 map, with his instruction: **"this is how my map should be like."**

## What the reel shows (the target experience)
- ~3,000 mapped secrets: hidden cars, collectibles, hard-to-find locations.
- Dense icon map of Vice City; pan/zoom over hundreds of markers.
- **Clicking a marker opens a RICH detail entry**: photo + description + hard numbers.
  - Standout vehicles (e.g., Benefactor Nightlight Schafer, Dundreary Cherry Bomb Chino, Buckingham Bourbon Windsor) shown with **sell values up to $24,000**.
  - A bank entry ("Bayside Lombank") showing **security level + cash take value**.
- **Category filters**: Banks, Payday Loans, Standout Vehicles, etc.

## Gap vs. Leonida Explorer today
- Leonida already has the locations (5,708, real/sourced) and category filtering.
- The gap Johnny is pointing at: **per-marker depth** — detail cards with a photo and the numbers that matter (sell value, take, security level), not just a name pin.

## Build rule (unchanged)
- Values/photos must be SOURCED like the locations are — no invented sell prices or takes. Enrichment proceeds category by category as sourced data is available.

## Status
- Reference logged Dec 1, 2026. Johnny approved the build the same day ("Ok let's do it").
- **Built and published Dec 1, 2026 (SW v7):** the detail sheet now renders a stat-tile row. Robbery entries whose source description carries structured facts got tiles — **70 entries (the banks/safes)** with Take value / Security / Robbery type, parsed by `scripts/enrich-stats.mjs` from the Open GTA 6 Map descriptions; the parsed fragments were removed from the prose so the card reads like IGN's (numbers as tiles, story as text).
- **Photos: deliberately NOT added.** The upstream importer already records why: the dataset's CC BY 4.0 license expressly does not cover Rockstar/Take-Two material, which includes in-game screenshots. Same wall as IGN's photos, different owner.
- **Vehicle sell values: NOT added — the community source carries none** (0 of 386 vehicle-rare descriptions mention a price). IGN's values are their own testing. No numbers were invented; a vehicle-stats pass needs a clean source first.
- Remaining upside for a later pass: ~1,151 upstream locations not yet in Leonida (5,838 upstream vs 5,708 ours), and stats for the other 265 robbery entries if the community dataset ever publishes takes for stores.
