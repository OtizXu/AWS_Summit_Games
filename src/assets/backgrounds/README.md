# Panel background art + interactive hotspots

Use real artwork (motherboard, monitor, PC back panel, server chassis…) as the
background of a panel, and place **hotspots** on top where the player drags
parts. You do **not** need vector data inside the image — any PNG/JPG/SVG works.
Hotspots are defined as **percentage coordinates**, so they scale with the image.

## Step 1 — add the image

Drop a file here named after the panel's `bg` key, e.g. `monitor.png`,
`pc-back.png`, `mb-16dimm.svg`, `server-chassis.png`. It is inlined into the
single-file build automatically (offline-safe).

## Step 2 — point a panel at it (src/data/scenarios.ts)

```ts
panels: [
  { id: 'p-mon', titleKey: 'panel.monitor', bg: 'monitor', slotIds: ['video-out', 'mon-power'] },
],
```

## Step 3 — give each slot a hotspot position

Add `pos` (percent of the image: x,y = top-left corner; w,h = size) to the slot:

```ts
slot('video-out', VIDEO, true, 'slot.videoOut'),          // becomes:
{ id: 'video-out', accepts: VIDEO, required: true, labelKey: 'slot.videoOut',
  pos: { x: 62.0, y: 78.5, w: 10.0, h: 8.0 } },
```

A slot **without** `pos` (or a panel without `bg`) falls back to the old grid
layout, so nothing breaks while you migrate.

## Finding coordinates the easy way — calibration mode

1. Run the game with `?calibrate` in the URL
   (e.g. `http://localhost:5173/?calibrate`).
2. On a panel that already has a background image, **click the top-left corner**
   of a region, then **click the bottom-right corner**.
3. A ready-to-paste line is printed to the browser console:
   `pos: { x: 62.0, y: 78.5, w: 10.0, h: 8.0 },`
4. Paste it onto the matching slot. Repeat per slot (red dots mark your clicks).

## Notes

- Parts snap into the hotspot automatically (drop anywhere over the region).
- Empty required hotspots pulse red so players can see where to act.
- Prefer SVG or compressed PNG; images are base64-inlined into `index.html`,
  so keep them lean to avoid bloating the Slack download.
```
