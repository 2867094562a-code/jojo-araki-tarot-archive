/**
 * Automatic SVG Asset Scanner & Registry
 * Uses Vite's `import.meta.glob` to eagerly import every `.svg` file in `src/assets/svg/`
 * as raw inline SVG markup.
 *
 * DROP-IN UNLOCK MECHANISM:
 * Simply drop a new `<character-id>.svg` (e.g. `hol_horse.svg`, `pet_shop.svg`) into
 * `src/assets/svg/` — Vite automatically discovers it and unlocks the character card!
 */
const rawSvgModules = import.meta.glob('../assets/svg/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const svgById: Record<string, string> = {};

for (const [path, rawSvg] of Object.entries(rawSvgModules)) {
  const match = path.match(/\/([^/]+)\.svg$/i);
  if (match && rawSvg) {
    const id = match[1].toLowerCase();
    svgById[id] = rawSvg;
  }
}

export function getSvgMarkup(assetId?: string): string | null {
  if (!assetId) return null;
  return svgById[assetId.toLowerCase()] ?? null;
}

export function hasSvgAsset(assetId?: string): boolean {
  return getSvgMarkup(assetId) !== null;
}

export function listDiscoveredSvgIds(): string[] {
  return Object.keys(svgById).sort();
}
