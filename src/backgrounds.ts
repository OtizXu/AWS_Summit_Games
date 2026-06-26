// Auto-loads panel background art from src/assets/backgrounds/.
// Name the file after the panel's `bg` key, e.g. "monitor.png", "mb-16dimm.svg".
// Images are inlined into the single-file build, so offline use still works.
const loaded = import.meta.glob('./assets/backgrounds/*.{png,jpg,jpeg,svg,webp,gif}', {
  eager: true,
  as: 'url',
}) as Record<string, string>;

const BACKGROUNDS: Record<string, string> = {};
for (const [path, url] of Object.entries(loaded)) {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  BACKGROUNDS[name] = url;
}

/** Returns the inlined URL for a background key, or undefined if not provided yet. */
export function backgroundUrl(key: string | undefined): string | undefined {
  return key ? BACKGROUNDS[key] : undefined;
}
