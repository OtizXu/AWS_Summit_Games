import type { Difficulty, PartDef, ScenarioDef, SlotDef } from '../types';

type Hot = { x: number; y: number; w: number; h: number; rotate?: number; scale?: number; imgW?: number };

// ---- builders ----
function inSlot(id: string, type: string, slotId: string, faulty = false): PartDef {
  return { id, type, faulty, location: { kind: 'slot', slotId } };
}
function spare(id: string, type: string, faulty = false): PartDef {
  return { id, type, faulty, location: { kind: 'spare' } };
}
function slot(id: string, accepts: string[], required = false, labelKey?: string, pos?: Hot, group?: string): SlotDef {
  return { id, accepts, required, labelKey, pos, group };
}
/** Place `count` evenly-spaced vertical DIMM hotspots across a bounding rect. */
/** Place `count` evenly-spaced DIMM hotspots across a rect, all the SAME size
 *  (`dw` × `dh`) so every DIMM renders identically regardless of group. */
function dimms(rect: Hot, count: number, dw: number, dh: number, rotate?: number, scale?: number): Hot[] {
  const out: Hot[] = [];
  const cellW = rect.w / count;
  const y = rect.y + (rect.h - dh) / 2;
  for (let i = 0; i < count; i++) {
    out.push({ x: rect.x + cellW * i + (cellW - dw) / 2, y, w: dw, h: dh, rotate, scale });
  }
  return out;
}

interface Text {
  titleKey: string;
  symptomKey: string;
  hintKey: string;
}

// =====================================================================
// EASY — home PC: a cable is not plugged in. Background (later): chassis +
// monitor + wifi router. For now uses the block layout.
// =====================================================================
// Scene props (decorative device images) — calibrate with ?calibrate&scenario=e-pc.
const HOME_PROPS = [
  { image: 'screen', x: 2, y: 0, w: 52, h: 56 },
  { image: 'pc', x: -12, y: 51, w: 45.5, h: 49 },
  { image: 'wifi', x: 60, y: 38, w: 36, h: 52 },
  { image: 'internet', x: 82, y: 6, w: 15, h: 15 },
  { image: 'extender', x: 62, y: 55, w: 42, h: 70, rotate: 90 },
];

// Master port list. host = which view the pos belongs to ('scene' | 'screen-io' | 'pc-io').
interface EasySlot { sid: string; type: string; label: string; req: boolean; host: string; pos: Hot; group?: string }
const EASY_SLOTS: EasySlot[] = [
  { sid: 'pc-power', type: 'cable-pc-power', label: 'slot.pcPower', req: true, host: 'scene', pos: { x: 13.2, y: 95.3, w: 5.3, h: 3.3 } },
  { sid: 'mon-power', type: 'cable-monitor-power', label: 'slot.monPower', req: true, host: 'screen-io', pos: { x: 13.9, y: 54.5, w: 6.3, h: 11.2 } },
  { sid: 'screen-hdmi', type: 'cable-hdmi', label: 'slot.hdmi', req: true, host: 'screen-io', pos: { x: 36.5, y: 57.2, w: 10.2, h: 8.6 } },
  { sid: 'typec', type: 'cable-typec', label: 'slot.typec', req: false, host: 'screen-io', pos: { x: 63.1, y: 59.1, w: 6.4, h: 5.4 } },
  { sid: 'audio', type: 'cable-audio', label: 'slot.audio', req: false, host: 'screen-io', pos: { x: 76.9, y: 54.0, w: 5.5, h: 9.6 } },
  { sid: 'pc-hdmi', type: 'cable-hdmi', label: 'slot.hdmi', req: true, host: 'pc-io', pos: { x: 40.5, y: 42.7, w: 17.8, h: 10.8 } },
  { sid: 'pc-lan', type: 'cable-network', label: 'slot.net', req: true, host: 'pc-io', pos: { x: 48.7, y: 71.3, w: 27.4, h: 9.9 } },
  { sid: 'rlan1', type: 'cable-network', label: 'slot.lan', req: true, group: 'rlan', host: 'scene', pos: { x: 67.6, y: 71.7, w: 3.4, h: 4.6 } },
  { sid: 'rlan2', type: 'cable-network', label: 'slot.lan', req: true, group: 'rlan', host: 'scene', pos: { x: 71.4, y: 71.7, w: 3.4, h: 4.6 } },
  { sid: 'rlan3', type: 'cable-network', label: 'slot.lan', req: true, group: 'rlan', host: 'scene', pos: { x: 75.0, y: 71.7, w: 3.4, h: 4.6 } },
  { sid: 'rlan4', type: 'cable-network', label: 'slot.lan', req: true, group: 'rlan', host: 'scene', pos: { x: 78.5, y: 71.7, w: 3.4, h: 4.6 } },
];
// Slots that start with a working cable installed; a scenario empties some of these.
const EASY_BASE_FILLED = ['pc-power', 'mon-power', 'screen-hdmi', 'pc-hdmi', 'pc-lan', 'rlan1'];

const HOME_INSETS = [
  { id: 'screen-io', image: 'screen-port', trigger: { x: 24, y: 30 }, slotIds: EASY_SLOTS.filter((s) => s.host === 'screen-io').map((s) => s.sid) },
  { id: 'pc-io', image: 'pc-io', trigger: { x: 17, y: 80 }, slotIds: EASY_SLOTS.filter((s) => s.host === 'pc-io').map((s) => s.sid), width: 180 },
];

const HOME_WIRES = [
  // power (black)
  { points: [{ x: 89.8, y: 73.4 }, { x: 89.8, y: 80.5 }, { x: 70.8, y: 80.5 }, { x: 70.8, y: 87.7 }] },
  { points: [{ x: 42.8, y: 43.4 }, { x: 42.8, y: 79.3 }, { x: 65, y: 79.3 }, { x: 65, y: 87.7 }], whenFilled: ['mon-power'] },
  { points: [{ x: 13.2, y: 95.3 }, { x: 54.2, y: 95.3 }, { x: 54.2, y: 82.4 }, { x: 59.4, y: 82.4 }, { x: 59.4, y: 87.7 }], whenFilled: ['pc-power'] },
  // HDMI (yellow) — both ends connected.
  { points: [{ x: 5.5, y: 68.1 }, { x: 40.7, y: 68.1 }, { x: 40.7, y: 43.5 }], whenFilled: ['pc-hdmi', 'screen-hdmi'], color: '#f5b800' },
  // LAN (blue) — pc + whichever router LAN is connected.
  { points: [{ x: 6.2, y: 74.1 }], whenFilled: ['pc-lan'], toAnyFilled: ['rlan1', 'rlan2', 'rlan3', 'rlan4'], color: '#0a66c2' },
  // WAN → internet (pink, always on — router WAN is pre-connected).
  { points: [{ x: 84.9, y: 72 }, { x: 84.9, y: 14 }, { x: 88, y: 14 }], color: '#ff5fa2' },
];

function buildEasy(id: string, emptyIds: string[], text: Text): ScenarioDef {
  const slots = EASY_SLOTS.map((s) => slot(s.sid, [s.type], s.req, s.label, s.pos, s.group));
  const parts: PartDef[] = [];
  for (const s of EASY_SLOTS) {
    if (EASY_BASE_FILLED.includes(s.sid) && !emptyIds.includes(s.sid)) {
      parts.push(inSlot(`${id}-${s.sid}`, s.type, s.sid));
    }
  }
  // Bin: one cable per empty slot (by type) + two decoy cables.
  for (const sid of emptyIds) {
    const s = EASY_SLOTS.find((x) => x.sid === sid)!;
    parts.push(spare(`${id}-sp-${sid}`, s.type));
  }
  parts.push(spare(`${id}-dec-typec`, 'cable-typec'), spare(`${id}-dec-audio`, 'cable-audio'));
  return {
    id,
    difficulty: 'easy',
    bootMode: 'desktop',
    titleKey: text.titleKey,
    symptomKey: text.symptomKey,
    hintKey: text.hintKey,
    panels: [{ id: 'p-home', titleKey: 'panel.ports', props: HOME_PROPS, insets: HOME_INSETS, wires: HOME_WIRES, slotIds: EASY_SLOTS.map((s) => s.sid) }],
    slots,
    parts,
    hints: emptyIds,
  };
}

const easy: ScenarioDef[] = [
  buildEasy('e-pc', ['pc-power'], { titleKey: 'sc.e.pc.title', symptomKey: 'sc.e.pc.symptom', hintKey: 'sc.e.pc.hint' }),
  buildEasy('e-mon', ['mon-power'], { titleKey: 'sc.e.mon.title', symptomKey: 'sc.e.mon.symptom', hintKey: 'sc.e.mon.hint' }),
  buildEasy('e-hdmi', ['pc-hdmi', 'screen-hdmi'], { titleKey: 'sc.e.hdmi.title', symptomKey: 'sc.e.hdmi.symptom', hintKey: 'sc.e.hdmi.hint' }),
  buildEasy('e-net', ['pc-lan', 'rlan1'], { titleKey: 'sc.e.net.title', symptomKey: 'sc.e.net.symptom', hintKey: 'sc.e.net.hint' }),
];

// =====================================================================
// MEDIUM — server chassis (chassis.png). One module is FAULTY → replace it.
// Modules: riser+dongle ×2, PSU ×1, fan ×1, DIMM ×1, CPU ×1.
// Placeholder hotspot coords — calibrate with ?calibrate&scenario=m-riser.
// =====================================================================
const CHASSIS = {
  riser0: { x: 30.2, y: 5.5, w: 16.8, h: 23.4, scale: 1.43 } as Hot,
  riser1: { x: 53.0, y: 5.5, w: 16.8, h: 23.4, scale: 1.43 } as Hot,
  psu0: { x: 76.3, y: 0.2, w: 19.9, h: 45.2, scale: 1.1 } as Hot,
  fan0: { x: 79.9, y: 72.4, w: 14.1, h: 5.8, scale: 1.13 } as Hot,
  dimm0: { x: 62.1, y: 35.8, w: 4.0, h: 19.5, scale: 1.04 } as Hot,
  cpu0: { x: 32.8, y: 43.4, w: 13.0, h: 10.9, scale: 1.8, rotate: 90 } as Hot,
};

function buildMedium(id: string, faultSlot: string, text: Text): ScenarioDef {
  const slots: SlotDef[] = [];
  const parts: PartDef[] = [];
  const add = (sid: string, type: string, label: string, pos: Hot): void => {
    slots.push(slot(sid, [type], true, label, pos));
    parts.push(inSlot(`${id}-${sid}`, type, sid));
  };
  add('riser0', 'riser-dongle', 'slot.riser', CHASSIS.riser0);
  add('riser1', 'riser-dongle', 'slot.riser', CHASSIS.riser1);
  add('psu0', 'psu', 'slot.psu', CHASSIS.psu0);
  add('fan0', 'fan', 'slot.fan', CHASSIS.fan0);
  add('dimm0', 'dimm-ecc', 'slot.dimm', CHASSIS.dimm0);
  add('cpu0', 'mid-cpu', 'slot.cpu', CHASSIS.cpu0);

  const target = parts.find((p) => p.id === `${id}-${faultSlot}`);
  const spares: PartDef[] = [];
  if (target) {
    target.faulty = true;
    spares.push(spare(`${id}-spare`, target.type));
  }

  return {
    id,
    difficulty: 'medium',
    titleKey: text.titleKey,
    symptomKey: text.symptomKey,
    hintKey: text.hintKey,
    panels: [{ id: 'p-chassis', titleKey: 'panel.core', bg: 'chassis', rot90: true, slotIds: slots.map((s) => s.id) }],
    slots,
    parts: [...parts, ...spares],
    hints: [faultSlot],
  };
}

const medium: ScenarioDef[] = [
  buildMedium('m-riser', 'riser0', { titleKey: 'sc.m.riser.title', symptomKey: 'sc.m.riser.symptom', hintKey: 'sc.m.riser.hint' }),
  buildMedium('m-psu', 'psu0', { titleKey: 'sc.m.psu.title', symptomKey: 'sc.m.psu.symptom', hintKey: 'sc.m.psu.hint' }),
  buildMedium('m-fan', 'fan0', { titleKey: 'sc.m.fan.title', symptomKey: 'sc.m.fan.symptom', hintKey: 'sc.m.fan.hint' }),
  buildMedium('m-dimm', 'dimm0', { titleKey: 'sc.m.dimm.title', symptomKey: 'sc.m.dimm.symptom', hintKey: 'sc.m.dimm.hint' }),
  buildMedium('m-cpu', 'cpu0', { titleKey: 'sc.m.cpu.title', symptomKey: 'sc.m.cpu.symptom', hintKey: 'sc.m.cpu.hint' }),
];

// =====================================================================
// HARD — motherboard (mb.png). A random component is FAULTY. If it is a DIMM,
// POST only reports a generic memory error → binary-search (ISO) to isolate it.
// Components: DIMM ×16, CPU ×2, pStore, PCIe Nitro card.
// =====================================================================
const MB = {
  cpu0: { x: 24.1, y: 58.6, w: 14.3, h: 23.5, rotate: 90 } as Hot,
  cpu1: { x: 61.8, y: 58.6, w: 14.6, h: 23.5, rotate: 90 } as Hot,
  riser: { x: 34.5, y: 2.7, w: 14.2, h: 38.5, scale: 1.53 } as Hot, // PCIe riser/dongle slot
  pstore: { x: 55.0, y: 17.5, w: 4.7, h: 23.4, rotate: -90, scale: 6.0 } as Hot,
  dimmGroups: [
    { rect: { x: 12.4, y: 54.2, w: 7.9, h: 38.8 } as Hot, count: 4 },
    { rect: { x: 42.2, y: 54.4, w: 16.1, h: 38.1 } as Hot, count: 8 },
    { rect: { x: 80.1, y: 54.3, w: 7.5, h: 38.4 } as Hot, count: 4 },
  ],
};
const DIMM_ROTATE: number | undefined = undefined;
const DIMM_SCALE = 3.76;
const DIMM_W = 1.42; // uniform DIMM width (% of board) so all 16 are the same size
const DIMM_H = 38.4; // uniform DIMM height (% of board)

type HardFault = { dimm: number } | { faulty: string };

function buildHard(id: string, fault: HardFault, text: Text): ScenarioDef {
  const slots: SlotDef[] = [];
  const parts: PartDef[] = [];
  const spares: PartDef[] = [];

  const dimmPos: Hot[] = [];
  for (const g of MB.dimmGroups) dimmPos.push(...dimms(g.rect, g.count, DIMM_W, DIMM_H, DIMM_ROTATE, DIMM_SCALE));
  // Populate every other physical slot (8 of 16), symmetric L↔R, and widen each
  // hotspot so they're easy to click on a laptop. KEEP is mirror-symmetric
  // about the board centre with a natural gap over the CPU sockets.
  const KEEP = [0, 2, 4, 6, 9, 11, 13, 15];
  const DIMM_HIT_W = 4.6; // cell width = visible DIMM width (scale 1, no overflow)
  let dn = 0;
  for (const idx of KEEP) {
    dn += 1;
    const base = dimmPos[idx];
    const pos: Hot = { ...base, x: base.x + (base.w - DIMM_HIT_W) / 2, w: DIMM_HIT_W, scale: 1.122 };
    const sid = `hd${dn}`;
    slots.push(slot(sid, ['dimm-ecc'], true, 'slot.dimm', pos));
    parts.push(inSlot(`${id}-${sid}`, 'dimm-ecc', sid, 'dimm' in fault && fault.dimm === dn));
  }
  const comp = (sid: string, type: string, pos: Hot, label: string): void => {
    slots.push(slot(sid, [type], true, label, pos));
    parts.push(inSlot(`${id}-${sid}`, type, sid));
  };
  comp('cpu0', 'cpu', MB.cpu0, 'slot.cpu');
  comp('cpu1', 'cpu', MB.cpu1, 'slot.cpu');
  comp('pstore', 'pstore', MB.pstore, 'slot.pstore');
  comp('riser', 'riser-dongle', MB.riser, 'slot.riser');

  // Mark exactly ONE faulty instance and provide its working replacement.
  let faultyType = 'dimm-ecc';
  if ('faulty' in fault) {
    const target = parts.find((p) => p.id === `${id}-${fault.faulty}`);
    if (target) {
      target.faulty = true;
      faultyType = target.type;
    }
  }
  spares.push(spare(`${id}-spare`, faultyType));
  // Decoy spares of every type — extra good modules to muddy the isolation.
  spares.push(
    spare(`${id}-dz-dimm`, 'dimm-ecc'),
    spare(`${id}-dz-cpu`, 'cpu'),
    spare(`${id}-dz-pstore`, 'pstore'),
    spare(`${id}-dz-riser`, 'riser-dongle'),
  );

  return {
    id,
    difficulty: 'hard',
    bootMode: 'iso',
    titleKey: text.titleKey,
    symptomKey: text.symptomKey,
    hintKey: text.hintKey,
    panels: [{ id: 'p-board', titleKey: 'panel.core', bg: 'mb', slotIds: slots.map((s) => s.id) }],
    slots,
    parts: [...parts, ...spares],
    // Glow ALL interactive zones (not the faulty one) so guests can see where to
    // work: one big block over the CPU + DIMM banks, plus pStore and the riser.
    hints: [{ x: 11, y: 52.5, w: 78, h: 42 }, 'pstore', 'riser'],
  };
}

const HARD_T: Text = { titleKey: 'sc.h.title', symptomKey: 'sc.h.symptom', hintKey: 'sc.h.hint' };

/** Pick a fresh hard scenario with a single random faulty component
 *  (DIMM / CPU / pStore / riser+dongle). Built per play so the fault location
 *  changes every time. */
export function buildHardRandom(): ScenarioDef {
  const r = Math.random();
  let fault: HardFault;
  if (r < 0.4) fault = { dimm: 1 + Math.floor(Math.random() * 8) };
  else if (r < 0.6) fault = { faulty: Math.random() < 0.5 ? 'cpu0' : 'cpu1' };
  else if (r < 0.8) fault = { faulty: 'pstore' };
  else fault = { faulty: 'riser' };
  return buildHard(`h-${Date.now()}`, fault, HARD_T);
}

// Fixed exemplars kept for ?scenario= calibration and the menu count.
const hard: ScenarioDef[] = [
  buildHard('h1', { dimm: 5 }, HARD_T),
  buildHard('h2', { faulty: 'cpu1' }, HARD_T),
  buildHard('h3', { faulty: 'pstore' }, HARD_T),
  buildHard('h4', { faulty: 'riser' }, HARD_T),
];

export const SCENARIOS: Record<Difficulty, ScenarioDef[]> = { easy, medium, hard };

export function randomScenario(difficulty: Difficulty): ScenarioDef {
  if (difficulty === 'hard') return buildHardRandom();
  const list = SCENARIOS[difficulty];
  return list[Math.floor(Math.random() * list.length)];
}

export function scenarioById(id: string): ScenarioDef | undefined {
  for (const list of Object.values(SCENARIOS)) {
    const found = list.find((s) => s.id === id);
    if (found) return found;
  }
  return undefined;
}
