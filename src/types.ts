// Core domain types for the troubleshooting game.
// The whole game is data-driven: a Scenario describes a machine (panels + slots)
// and a pool of parts. The boot engine evaluates the current placement.

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Lang = 'zh' | 'en';

/** Diagnostic categories used to phrase POST/boot feedback without revealing the exact faulty slot. */
export type Category =
  | 'power'
  | 'video'
  | 'memory'
  | 'cpu'
  | 'graphics'
  | 'storage'
  | 'cooling'
  | 'network'
  | 'accelerator'
  | 'expansion';

/** A part type definition (catalog entry). */
export interface PartType {
  /** stable key, e.g. "dimm-ddr4" */
  key: string;
  /** placeholder icon (emoji) — used when no image is provided */
  icon: string;
  /** optional real artwork shown in the spare bin / block layout (front view) */
  image?: string;
  /** optional realistic artwork shown when installed on a background panel
   *  (e.g. top-view to match a motherboard). Falls back to `image`. */
  boardImage?: string;
  /** scale factor for the artwork (e.g. 1.3 to enlarge de-backgrounded art by 30%) */
  scale?: number;
  /** i18n label key */
  labelKey: string;
  /** diagnostic category */
  category: Category;
}

/** Where a part instance currently sits. */
export type PartLocation =
  | { kind: 'slot'; slotId: string }
  | { kind: 'spare' }
  | { kind: 'broken' };

/** A concrete part instance placed in a scenario. */
export interface PartDef {
  id: string;
  type: string; // PartType.key
  faulty?: boolean; // this specific instance is broken
  location: PartLocation; // initial location
}

/** A slot on the machine that can hold a part. */
export interface SlotDef {
  id: string;
  accepts: string[]; // allowed PartType.key values
  /** must be filled with a working part for the machine to boot */
  required?: boolean;
  labelKey?: string; // optional short label, else derived from accepts
  /** any-of group id: the group counts as satisfied when ANY member slot is
   *  filled with a working part (used for "plug into any of the router LAN ports"). */
  group?: string;
  /** hotspot position over a panel background image, in percent (0-100).
   *  `rotate` (deg) and `scale` adjust the placed part image to fit the socket. */
  pos?: { x: number; y: number; w: number; h: number; rotate?: number; scale?: number; imgW?: number };
}

/** A visual grouping of slots on the machine diagram. */
export interface PanelDef {
  id: string;
  titleKey: string;
  slotIds: string[];
  /** grid columns for the slot cells (default auto) — used when no `bg` */
  columns?: number;
  /** background image key (file in src/assets/backgrounds/<bg>.png|svg|...).
   *  When set, slots are overlaid as hotspots using their `pos`. */
  bg?: string;
  /** rotate the whole stage 90° clockwise (portrait art shown landscape).
   *  Hotspot coords stay authored against the original portrait image.
   *  Ignored in ?calibrate mode so coordinates keep printing un-rotated. */
  rot90?: boolean;
  /** decorative scene images (non-interactive) composed on the stage, in %. */
  props?: Array<{ image: string; x: number; y: number; w: number; h: number; rotate?: number }>;
  /** zoom-in detail views: a magnifier on the scene opens an enlarged image
   *  (e.g. a device's rear I/O) whose `slotIds` hotspots live in the popup.
   *  `width` caps the popup width in px. */
  insets?: Array<{ id: string; image: string; trigger: { x: number; y: number }; slotIds: string[]; width?: number }>;
  /** named connection points (no slot), in %, for drawing power/data wires. */
  anchors?: Record<string, { x: number; y: number }>;
  /** black/colored right-angle wires drawn on the scene as a polyline through
   *  `points`. Drawn only when ALL `whenFilled` slots and AT LEAST ONE
   *  `whenAnyFilled` slot hold a working part. `color` overrides the default. */
  wires?: Array<{
    points: Array<{ x: number; y: number }>;
    whenFilled?: string[];
    whenAnyFilled?: string[];
    /** end the polyline at whichever of these slots is filled (and require one). */
    toAnyFilled?: string[];
    color?: string;
  }>;
}

export interface ScenarioDef {
  id: string;
  difficulty: Difficulty;
  titleKey: string;
  symptomKey: string;
  hintKey?: string;
  /** Boot evaluation style. 'staged' (default) walks the POST stages and reports
   *  the first failing category. 'iso' hides categories entirely: the machine
   *  only boots from a minimal config (1 CPU + 1 DIMM) with no faulty part
   *  installed — forcing a real isolation (ISO) test. 'desktop' models the
   *  home-PC display chain (PC power → monitor power → HDMI → network) with
   *  friendly, cable-specific feedback. */
  bootMode?: 'staged' | 'iso' | 'desktop';
  panels: PanelDef[];
  slots: SlotDef[];
  parts: PartDef[];
  /** Areas to highlight with a breathing glow as a visual hint. Each entry is
   *  either a slot id (uses that slot's hotspot) or an explicit rect in %. */
  hints?: Array<string | { x: number; y: number; w: number; h: number }>;
}

/** A single diagnostic line produced by the boot engine. */
export interface Diagnostic {
  /** i18n key for the message */
  key: string;
  /** severity drives styling */
  level: 'error' | 'warn' | 'info' | 'ok';
  /** optional params for interpolation */
  params?: Record<string, string | number>;
}

export interface BootResult {
  /** machine powered on to OS (scenario solved) */
  booted: boolean;
  /** finer-grained outcome for ISO mode: 'ok' (booted), 'partial' (POSTs at
   *  minimal config but not fully populated), 'fail' (won't POST). Undefined
   *  for staged mode — callers fall back to `booted`. */
  status?: 'ok' | 'partial' | 'fail';
  diagnostics: Diagnostic[];
}

export interface LeaderboardEntry {
  nickname: string;
  difficulty: Difficulty;
  scenarioId: string;
  /** completion time in milliseconds */
  timeMs: number;
  /** epoch ms when recorded */
  recordedAt: number;
}
