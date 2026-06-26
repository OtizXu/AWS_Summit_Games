# Part & background artwork checklist (final design)

Drop part images here, board backgrounds in `../backgrounds/`. Files are matched
by name automatically and inlined into the offline build — **no code changes**.

## Two images per part

- **Spare-bin image** `‹key›.png` — front view, shown small with a label in the
  Spare Parts bin (and in the block layout).
- **On-board image** `‹key›-board.png` — realistic **top-view** shown when the
  part is installed on a background board (e.g. a DIMM lying in its slot on the
  top-down motherboard). Optional; falls back to the spare image if absent.

Formats: `png jpg svg webp`. Tune size via `scale` in `src/catalog.ts`, and
rotation via `pos.rotate` on the slot (board parts).

✅ = added &nbsp; ❌ = needed

## HARD — motherboard `mb.png` (needs BOTH spare + `-board` top-view)

Scenarios: a random component is faulty. If it's a DIMM → ISO binary-search.

| Spare image | On-board image | Part | Status |
| --- | --- | --- | --- |
| `dimm-ecc.png` | `dimm-ecc-board.png` | ECC DIMM ×16 | spare ✅ / board ✅ (dimm_top_view.png) |
| `cpu.png` | `cpu-board.png` | CPU ×2 | spare ✅ / board ✅(same) |
| `pstore.png` | `pstore-board.png` | pStore module | spare ✅ / board ✅(same) |
| `riser-dongle` | `riser-dongle.png` | PCIe Nitro card | spare ✅ / board✅(same) |

## MEDIUM — server chassis (block layout for now; spare image only)

Scenarios: riser/dongle, PSU, fan, DIMM, or CPU is faulty → replace it.

| Spare image | Part | Status |
| --- | --- | --- |
| `riser-dongle.png` | Riser + dongle (×2) | spare✅/ board✅(same) |
| `psu.png` | PSU (×2) | spare✅/ board✅(same) |
| `fan.png` | Fan (×6) | spare✅/ board✅(same) |
| `dimm-ecc.png` | ECC DIMM (×1) | spare✅ / board✅ (dimm_top_view.png) |
| `mid-cpu.png` | CPU (×1) | spare ✅ / board ✅(same) |

## EASY — home PC cables (block layout for now; spare image only)

Scenarios: PC power / monitor power / HDMI / network cable not plugged in.

| Spare image | Part | Status |
| --- | --- | --- |
| `cable-pc-power.png` | PC power cable | ❌ |
| `cable-monitor-power.png` | Monitor power cable | ❌ |
| `cable-hdmi.png` | HDMI cable | ❌ |
| `cable-network.png` | Network (RJ45) cable | ❌ |

## Backgrounds (`../backgrounds/`)

| File | Scene | Status |
| --- | --- | --- |
| `mb.png` | HARD: dual-CPU / 16-DIMM motherboard (top-down) | ✅ |
| `home.png` *(suggested name)* | EASY: PC chassis + monitor + wifi router | ❌ |
| `chassis.png` *(suggested name)* | MEDIUM: server chassis | ✅ |

When you add the EASY/MEDIUM backgrounds, tell me — I'll wire `bg` + hotspots,
and those parts will then also want `-board` top-view images.

## Cleanup

`dimm-ddr4.png` is no longer used by any scenario and can be deleted (it's still
inlined while present). Brand assets live in `src/logos/` (Peccy, AWS logo).

## Still to find

**Spare images:** `pstore.png`, `riser-dongle.png`, `psu.png`, `fan.png`,
`cable-pc-power.png`, `cable-monitor-power.png`, `cable-hdmi.png`, `cable-network.png`

**On-board (top-view) images for HARD:** `dimm-ecc-board.png`, `cpu-board.png`,
`pstore-board.png`, `nitro-card-board.png`

**Already added:** `cpu.png`, `dimm-ecc.png`, `nitro-card.png`, `mb.png`
