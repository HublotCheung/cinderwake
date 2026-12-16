// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type Control =
  'stick' | 'jump' | 'attack' | 'interact' | 'run' | 'roll' | 'guard' | 'skill1' | 'skill2';
export interface Placement {
  x: number;
  y: number;
  size: number;
}
export const TOUCH_LAYOUT = {
  minSize: 44,
  maxSize: 150,
  gap: 8,
  grid: 8,
  portraitHeight: 0.49,
  minPercent: 8,
  maxPercent: 92,
  minOpacity: 0.3,
  maxOpacity: 1,
  defaultOpacity: 0.72,
};
export const clampTouchOpacity = (value: number): number =>
  Math.max(
    TOUCH_LAYOUT.minOpacity,
    Math.min(TOUCH_LAYOUT.maxOpacity, Number.isFinite(value) ? value : TOUCH_LAYOUT.defaultOpacity),
  );
/** Apply a drag delta in percentage points without letting a control leave the surface. */
export function movePlacement(start: Placement, dxPercent: number, dyPercent: number): Placement {
  const clamp = (value: number) =>
    Math.max(TOUCH_LAYOUT.minPercent, Math.min(TOUCH_LAYOUT.maxPercent, value));
  return {
    ...start,
    x: clamp(start.x + (Number.isFinite(dxPercent) ? dxPercent : 0)),
    y: clamp(start.y + (Number.isFinite(dyPercent) ? dyPercent : 0)),
  };
}
/** A diagonal corner drag changes diameter; preview scale keeps finger motion proportional. */
export function resizePlacement(start: Placement, dx: number, dy: number, scale = 1): Placement {
  const delta = (Number.isFinite(dx) ? dx : 0) + (Number.isFinite(dy) ? dy : 0);
  return {
    ...start,
    size: Math.round(
      Math.max(TOUCH_LAYOUT.minSize, Math.min(TOUCH_LAYOUT.maxSize, start.size + delta / scale)),
    ),
  };
}
export const defaultLayout = (): Record<Control, Placement> => ({
  stick: { x: 15, y: 74, size: 112 },
  jump: { x: 88, y: 72, size: 66 },
  attack: { x: 76, y: 82, size: 58 },
  interact: { x: 88, y: 46, size: 48 },
  run: { x: 38, y: 83, size: 46 },
  roll: { x: 64, y: 83, size: 50 },
  guard: { x: 76, y: 54, size: 46 },
  skill1: { x: 50, y: 64, size: 44 },
  skill2: { x: 60, y: 49, size: 44 },
});
/** Mirror positions, keeping control identities and independent sizes intact. */
export function presetLayout(hand: 'right' | 'left'): Record<Control, Placement> {
  const layout = defaultLayout();
  if (hand === 'left')
    Object.values(layout).forEach((p) => {
      p.x = 100 - p.x;
    });
  return layout;
}
export type ResolvedControl = Control | 'more';
/** Preserve requested placement where possible; resolve overlaps in screen pixels.
 * Requested settings remain intact when a narrow screen needs smaller controls. */
export function resolveTouchLayout(
  saved: Record<Control, Placement>,
  width: number,
  height: number,
  portrait: boolean,
  expanded: boolean,
  includeMore = true,
): Partial<Record<ResolvedControl, Placement>> {
  const cfg = TOUCH_LAYOUT;
  const ids: ResolvedControl[] = ['stick', 'jump', 'attack', 'roll', 'guard'];
  if (portrait && includeMore) ids.push('more');
  if (!portrait || expanded) ids.push('interact', 'run', 'skill1', 'skill2');
  const preferences = { ...saved, more: { x: 88, y: 22, size: 44 } };
  for (let reduction = 0; reduction <= cfg.maxSize - cfg.minSize; reduction += 2) {
    const placed: Partial<Record<ResolvedControl, Placement>> = {};
    for (const id of ids) {
      const p = preferences[id],
        size = Math.max(cfg.minSize, Math.min(cfg.maxSize, p.size) - reduction);
      const margin = size / 2 + cfg.gap;
      const desired = {
        x: Math.max(margin, Math.min(width - margin, (p.x * width) / 100)),
        y: Math.max(margin, Math.min(height - margin, (p.y * height) / 100)),
        size,
      };
      const candidates = [desired];
      for (let y = margin; y <= height - margin; y += cfg.grid)
        for (let x = margin; x <= width - margin; x += cfg.grid) candidates.push({ x, y, size });
      candidates.sort(
        (a, b) =>
          Math.hypot(a.x - desired.x, a.y - desired.y) -
          Math.hypot(b.x - desired.x, b.y - desired.y),
      );
      const pick = candidates.find((c) =>
        Object.values(placed).every(
          (other) =>
            Math.abs(c.x - other.x) >= (c.size + other.size) / 2 + cfg.gap ||
            Math.abs(c.y - other.y) >= (c.size + other.size) / 2 + cfg.gap,
        ),
      );
      if (!pick) break;
      placed[id] = pick;
    }
    if (Object.keys(placed).length === ids.length) return placed;
  }
  // Supported mobile viewports (>=320px wide) always fit the compact arrangement.
  throw new Error('Touch surface is too small for accessible controls');
}
