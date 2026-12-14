// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Area } from './submaps';

/** Serializable presentation data; UI never receives a live Phaser scene. */
export interface GameLocation {
  chapter: number;
  area: Area;
  x: number;
  y: number;
  active: boolean;
}
