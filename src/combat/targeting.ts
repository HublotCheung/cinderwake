// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface AimTarget {
  x: number;
  y: number;
  alive: boolean;
}
/** Stable nearest-first selection; view supplies terrain visibility. */
export function nearestTarget<T extends AimTarget>(
  origin: { x: number; y: number },
  targets: readonly T[],
  range: number,
  vertical: number,
  visible: (target: T) => boolean,
): T | null {
  let nearest: T | null = null;
  let distance = range;
  for (const target of targets) {
    const d = Math.hypot(target.x - origin.x, target.y - origin.y);
    if (!target.alive || Math.abs(target.y - origin.y) > vertical || d > distance) continue;
    if (nearest && d === distance) continue;
    if (!visible(target)) continue;
    nearest = target;
    distance = d;
  }
  return nearest;
}
