// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import type { PlayerCombat } from '../../entities/player/PlayerCombat';

export interface Pickup {
  kind: 'shard' | 'memory' | 'fragment' | 'heart' | 'relic' | 'seal' | 'attack' | 'invincible' | 'scroll';
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  baseY: number;
  collected: boolean;
  resonance: number;
}

export interface Expedition {
  combat?: ReturnType<PlayerCombat['buildSnapshot']>;
  taken: string[];
  defeated: string[];
  vaults: [string, number][];
  bossDefeated: boolean;
  sealRecovered: boolean;
  hp: number;
  maxHp: number;
  hearts: number;
  shards: number;
  fragments: number;
  deaths: number;
  elapsed: number;
  attackAmmo: number;
  shieldTime: number;
  damage: number;
}

export interface Checkpoint {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  active: boolean;
  x: number;
  y: number;
}

export interface Crumble {
  sprite: Phaser.GameObjects.Image;
  body: Phaser.Physics.Arcade.StaticBody;
  state: 'idle' | 'shaking' | 'gone';
  timer: number;
}
