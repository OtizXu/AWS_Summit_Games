import type { BootResult, Category, Diagnostic, PartLocation, ScenarioDef } from './types';
import { partType } from './catalog';

export type Placement = Map<string, PartLocation>;

/** POST self-test order. The machine halts at the FIRST failed stage,
 *  so we only ever report one blocking issue — just like a real POST. */
const STAGE_ORDER: Category[] = [
  'power',
  'cpu',
  'cooling',
  'memory',
  'graphics',
  'accelerator',
  'expansion',
  'video',
  'storage',
  'network',
];

/** Build the initial placement map from a scenario definition. */
export function initialPlacement(scenario: ScenarioDef): Placement {
  const m: Placement = new Map();
  for (const p of scenario.parts) m.set(p.id, p.location);
  return m;
}

interface CatStat {
  total: number;
  filled: number; // required slots filled with a working part
  empty: number; // required slots with nothing in them
  faulty: boolean; // a faulty part of this category is installed somewhere
}

export function evaluateBoot(scenario: ScenarioDef, placement: Placement): BootResult {
  if (scenario.bootMode === 'iso') return evaluateIso(scenario, placement);
  if (scenario.bootMode === 'desktop') return evaluateDesktop(scenario, placement);
  return evaluateStaged(scenario, placement);
}

/** Slots that decide the home-PC display chain (easy mode). */
const RLAN = ['rlan1', 'rlan2', 'rlan3', 'rlan4'];

/** Current state of the home-PC display chain — also drives the on-screen visual. */
export function desktopState(scenario: ScenarioDef, placement: Placement): {
  pcOn: boolean; monOn: boolean; hdmiOk: boolean; netOk: boolean;
} {
  const occ = new Set<string>();
  for (const p of scenario.parts) {
    const loc = placement.get(p.id);
    if (loc && loc.kind === 'slot') occ.add(loc.slotId);
  }
  const on = (sid: string): boolean => occ.has(sid);
  return {
    pcOn: on('pc-power'),
    monOn: on('mon-power'),
    hdmiOk: on('pc-hdmi') && on('screen-hdmi'),
    netOk: on('pc-lan') && RLAN.some(on),
  };
}

/**
 * Home-PC evaluation (easy mode). The PC always POSTs once it has power; the
 * monitor and network are independent. Feedback is friendly and points at the
 * exact cable to plug, mirroring the on-screen visual (black / no-signal /
 * desktop).
 */
function evaluateDesktop(scenario: ScenarioDef, placement: Placement): BootResult {
  const { pcOn, monOn, hdmiOk, netOk } = desktopState(scenario, placement);
  const log: Diagnostic[] = [];
  log.push(pcOn ? { key: 'diag.pc.on', level: 'ok' } : { key: 'diag.pc.off', level: 'error' });
  if (!monOn) log.push({ key: 'diag.mon.off', level: 'warn' });
  else if (!hdmiOk) log.push({ key: 'diag.mon.nosignal', level: 'warn' });
  else log.push({ key: 'diag.mon.ok', level: 'ok' });
  log.push(netOk ? { key: 'diag.net.ok', level: 'ok' } : { key: 'diag.net.off', level: 'warn' });

  if (pcOn && monOn && hdmiOk && netOk) {
    log.push({ key: 'diag.desktop.ok', level: 'ok' });
    return { booted: true, status: 'ok', diagnostics: log };
  }
  return { booted: false, status: pcOn ? 'partial' : 'fail', diagnostics: log };
}

/**
 * ISO (isolation) boot evaluation — used by hard mode. No category is ever
 * revealed; the machine behaves like a real bench test:
 *  - It POSTs only from a minimal config: ≥1 working CPU and ≥1 working DIMM.
 *  - ANY faulty part installed anywhere halts POST (generic "no error code").
 *  - A clean POST that isn't fully populated yet is reported as 'partial'
 *    (encouraging, but not a win). Full population + clean POST → boot.
 */
function evaluateIso(scenario: ScenarioDef, placement: Placement): BootResult {
  let workingCpu = 0;
  let workingMem = 0;
  let faultyInstalled = false;
  for (const p of scenario.parts) {
    const loc = placement.get(p.id);
    if (!loc || loc.kind !== 'slot') continue;
    if (p.faulty) { faultyInstalled = true; continue; }
    const cat = partType(p.type).category;
    if (cat === 'cpu') workingCpu++;
    else if (cat === 'memory') workingMem++;
  }

  if (workingCpu < 1 || workingMem < 1) {
    return { booted: false, status: 'fail', diagnostics: [{ key: 'diag.iso.minimal', level: 'warn' }] };
  }
  if (faultyInstalled) {
    return { booted: false, status: 'fail', diagnostics: [{ key: 'diag.iso.nopost', level: 'error' }] };
  }

  // Clean POST (no faulty installed, minimal config met). Are all slots filled?
  const prog = requiredProgress(scenario, placement);
  if (prog.filled < prog.total) {
    return {
      booted: false,
      status: 'partial',
      diagnostics: [
        { key: 'diag.iso.postok', level: 'ok' },
        { key: 'diag.iso.incomplete', level: 'warn', params: { n: prog.filled, total: prog.total } },
      ],
    };
  }
  return {
    booted: true,
    status: 'ok',
    diagnostics: [
      { key: 'diag.iso.postok', level: 'ok' },
      { key: 'diag.boot.ok', level: 'ok' },
    ],
  };
}

/**
 * Evaluate whether the machine boots given the current placement.
 *
 * Rules:
 *  - A faulty part installed anywhere blocks boot (category-level message only,
 *    never the exact slot — this is what forces the ISO binary search).
 *  - Every `required` slot must hold a working part of the right type.
 *  - POST stops at the first failed stage, so exactly one issue is reported.
 */
function evaluateStaged(scenario: ScenarioDef, placement: Placement): BootResult {
  const partsById = new Map(scenario.parts.map((p) => [p.id, p]));
  const occupantOf = new Map<string, string>(); // slotId -> partId
  for (const p of scenario.parts) {
    const loc = placement.get(p.id);
    if (loc && loc.kind === 'slot') occupantOf.set(loc.slotId, p.id);
  }

  const stats = new Map<Category, CatStat>();
  const stat = (cat: Category): CatStat => {
    let s = stats.get(cat);
    if (!s) {
      s = { total: 0, filled: 0, empty: 0, faulty: false };
      stats.set(cat, s);
    }
    return s;
  };

  // Faulty parts installed anywhere on the machine.
  for (const p of scenario.parts) {
    const loc = placement.get(p.id);
    if (loc && loc.kind === 'slot' && p.faulty) stat(partType(p.type).category).faulty = true;
  }

  // Required-slot occupancy per category. Grouped slots fold into one any-of unit.
  const groups = new Map<string, { cat: Category; working: boolean }>();
  for (const slot of scenario.slots) {
    if (!slot.required) continue;
    const cat = partType(slot.accepts[0]).category;
    const occ = occupantOf.get(slot.id);
    const working = occ !== undefined && !partsById.get(occ)?.faulty;
    if (slot.group) {
      const g = groups.get(slot.group) ?? { cat, working: false };
      if (working) g.working = true;
      groups.set(slot.group, g);
      continue;
    }
    const s = stat(cat);
    s.total++;
    if (occ === undefined) s.empty++;
    else if (working) s.filled++;
  }
  for (const g of groups.values()) {
    const s = stat(g.cat);
    s.total++;
    if (g.working) s.filled++;
    else s.empty++;
  }

  // Walk the POST sequence; record each passed stage, stop at the first failure.
  const log: Diagnostic[] = [];
  let booted = true;
  for (const cat of STAGE_ORDER) {
    const s = stats.get(cat);
    if (!s) continue;
    if (s.faulty) {
      log.push({ key: `diag.faulty.${cat}`, level: 'error' });
      booted = false;
      break;
    }
    if (s.filled !== s.total) {
      if (cat === 'memory' && s.filled > 0) {
        log.push({ key: 'diag.partial.memory', level: 'warn', params: { n: s.filled, total: s.total } });
      } else {
        log.push({ key: `diag.missing.${cat}`, level: 'error' });
      }
      booted = false;
      break;
    }
    log.push({ key: `diag.pass.${cat}`, level: 'ok' });
  }
  if (booted) log.push({ key: 'diag.boot.ok', level: 'ok' });

  return { booted, diagnostics: log };
}


/** How many required slots currently hold a part (for a progress bar).
 *  Counts a slot as ready as long as it is occupied — including a faulty part —
 *  so the count never leaks which module is the bad one (that's the ISO test's
 *  job). Any-of groups (e.g. router LAN ports) fold into a single unit. */
export function requiredProgress(
  scenario: ScenarioDef,
  placement: Placement,
): { filled: number; total: number } {
  const occupantOf = new Map<string, string>();
  for (const p of scenario.parts) {
    const loc = placement.get(p.id);
    if (loc && loc.kind === 'slot') occupantOf.set(loc.slotId, p.id);
  }
  let filled = 0;
  let total = 0;
  const groups = new Map<string, boolean>(); // group id -> any member occupied
  for (const slot of scenario.slots) {
    if (!slot.required) continue;
    const occupied = occupantOf.get(slot.id) !== undefined;
    if (slot.group) {
      groups.set(slot.group, (groups.get(slot.group) ?? false) || occupied);
      continue;
    }
    total++;
    if (occupied) filled++;
  }
  for (const occupied of groups.values()) {
    total++;
    if (occupied) filled++;
  }
  return { filled, total };
}