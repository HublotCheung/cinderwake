// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type RuneAbility = 'vine' | 'ram';
/** Tile-space optional route. Never a required graph edge. */
export interface RuneGate {
  id: string;
  kind: RuneAbility;
  x: number;
  y: number;
  width: number;
  height: number;
}
export const RUNE = {
  climbSpeed: 112,
  reach: 5,
  hintDistance: 70,
  green: 0x88c9a0,
  amber: 0xd8ab72,
  particles: 14,
  topMargin: 5,
} as const;
export function runeAllowed(owned: readonly string[], ability: RuneAbility): boolean {
  return owned.includes(ability);
}
export function canBreak(owned: readonly string[], phase: string): boolean {
  return runeAllowed(owned, 'ram') && phase === 'roll';
}
export function canClimb(
  owned: readonly string[],
  jumpHeld: boolean,
  down: boolean,
  phase: string,
): boolean {
  return runeAllowed(owned, 'vine') && jumpHeld && !down && phase === 'idle';
}
