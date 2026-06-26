import type { PartType } from './types';

// Final part catalog for the current scenarios. Icons are emoji placeholders
// until artwork is added. See src/assets/parts/README.md.
export const PART_TYPES: Record<string, PartType> = {
  // Easy — home PC cables
  'cable-pc-power': { key: 'cable-pc-power', icon: '🔌', labelKey: 'part.cable-pc-power', category: 'power' },
  'cable-monitor-power': { key: 'cable-monitor-power', icon: '🔌', labelKey: 'part.cable-monitor-power', category: 'power' },
  'cable-hdmi': { key: 'cable-hdmi', icon: '🖥️', labelKey: 'part.cable-hdmi', category: 'video' },
  'cable-network': { key: 'cable-network', icon: '🌐', labelKey: 'part.cable-network', category: 'network' },
  'cable-typec': { key: 'cable-typec', icon: '🔌', labelKey: 'part.cable-typec', category: 'video' },
  'cable-audio': { key: 'cable-audio', icon: '🎧', labelKey: 'part.cable-audio', category: 'video' },

  // Medium — server chassis modules
  'riser-dongle': { key: 'riser-dongle', icon: '🟪', labelKey: 'part.riser-dongle', category: 'expansion' },
  'psu': { key: 'psu', icon: '⚡', labelKey: 'part.psu', category: 'power' },
  'fan': { key: 'fan', icon: '🌀', labelKey: 'part.fan', category: 'cooling' },
  'cpu': { key: 'cpu', icon: '🟫', labelKey: 'part.cpu', category: 'cpu', scale: 1.6 },
  'mid-cpu': { key: 'mid-cpu', icon: '🟫', labelKey: 'part.cpu', category: 'cpu' },

  // Shared / Hard — motherboard
  'dimm-ecc': { key: 'dimm-ecc', icon: '🟩', labelKey: 'part.dimm-ecc', category: 'memory' },
  'pstore': { key: 'pstore', icon: '💽', labelKey: 'part.pstore', category: 'storage' },
};

export function partType(key: string): PartType {
  const t = PART_TYPES[key];
  if (!t) throw new Error(`Unknown part type: ${key}`);
  const image = PART_IMAGES[key];
  const boardImage = PART_BOARD_IMAGES[key];
  if (image || boardImage) return { ...t, image, boardImage };
  return t;
}

// Auto-load artwork from src/assets/parts/.
//   <key>.png        → spare-bin image (front view)
//   <key>-board.png  → on-board image (realistic top-view); falls back to <key>.png
const loaded = import.meta.glob('./assets/parts/*.{png,jpg,jpeg,svg,webp,gif}', {
  eager: true,
  as: 'url',
}) as Record<string, string>;

const PART_IMAGES: Record<string, string> = {};
const PART_BOARD_IMAGES: Record<string, string> = {};
for (const [path, url] of Object.entries(loaded)) {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  if (name.endsWith('-board')) PART_BOARD_IMAGES[name.slice(0, -6)] = url;
  else PART_IMAGES[name] = url;
}
