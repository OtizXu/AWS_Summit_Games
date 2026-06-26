# AWS Summit · Server Troubleshooting Game

A bilingual (繁中 / English) drag-and-drop server troubleshooting game for the
AWS Summit Taipei InfraOps / DCO booth. Fully offline, runs from a single HTML
file on any Windows laptop — no server, no network, no pipeline.

## Gameplay

Pick a difficulty, read the symptom, drag parts between the machine, the
**Spare Parts** bin and the **Broken** bin, then press **Boot Test** to verify.
Solve before the 5-minute timer runs out and log your time on the leaderboard.

- **Easy** — home PC, one obvious fault (unplugged/faulty cable, dead PSU, etc.)
- **Medium** — server class, single fault with a few decoy parts.
- **Hard** — dual-CPU / 16-DIMM server. One DIMM is faulty and POST only reports
  a generic memory error. Use **binary search (ISO test)** to isolate it: pull
  half the DIMMs, boot-test, and watch whether the memory error persists.

Each difficulty has 5 scenarios; a random one is picked every round.

## Develop

```bash
npm install
npm run dev      # local dev server with hot reload
```

## Build for the venue (the important part)

```bash
npm run build
```

This produces a **single self-contained file**: `dist/index.html` (all JS/CSS
inlined). To run it at the booth:

1. Copy `dist/index.html` to a USB drive.
2. On the venue laptop, double-click it (opens in Chrome/Edge via `file://`).
3. Press F11 for full screen. That's it — no install, no internet.

## Leaderboard & data

Scores are stored only in the browser's `localStorage` on that machine. We keep
only **nickname + time + difficulty** (no PII). One board per difficulty.
Use **Export CSV** on the leaderboard screen to save results before packing up.

> Clearing the browser data / using a different browser profile resets scores.
> Export CSV at the end of each day to be safe.

## Adding or editing scenarios (for DCO)

All content is data-driven — no game-logic changes needed:

- Scenario definitions: `src/data/scenarios.ts`
- Part catalog (types + placeholder icons): `src/catalog.ts`
- All bilingual copy: `src/strings.ts`

A scenario lists the machine `panels`, the `slots` (mark `required: true` for
parts needed to boot), and the `parts` pool (set `faulty: true` to break one).
The boot engine (`src/engine.ts`) decides success: **no faulty part installed +
every required slot filled with a working part**.

Icons are currently emoji placeholders in `src/catalog.ts` — swap the `icon`
field for real artwork later.
