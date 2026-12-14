// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { COMBAT } from '../../game/config';
import { bus } from '../../game/bus';
import type { Player } from '../../game/Player';
import type { EnemyView } from '../enemies/EnemyView';
import { runtimePools } from '../RuntimePools';

interface DefenseView {
  player: Player;
  sfx(name: string): void;
  sparks(x: number, y: number, count: number, tint: number): void;
  ringFx(x: number, y: number, tint: number, scale: number): void;
}
function reward(view: DefenseView): void {
  const { player } = view, cfg = COMBAT.parry;
  view.sfx('parry');
  view.sparks(player.x, player.body.center.y, cfg.sparks, cfg.tint);
  view.ringFx(player.x, player.body.center.y, cfg.tint, cfg.ringScale);
  bus.emit('combat:parried', { at: player.now, x: player.x, y: player.y });
}
export function parryEnemy(view: DefenseView, enemy: EnemyView): boolean {
  if (enemy.brain.stunned(view.player.now)) return true;
  if (enemy.brain.fsm.state !== 'active') return false;
  if (!view.player.combat.parry(view.player.now)) return false;
  enemy.brain.addStun(COMBAT.parry.stunAmount, view.player.now);
  enemy.breakShield();
  enemy.body.setVelocity(0, 0);
  reward(view);
  return true;
}
export function parryProjectile(view: DefenseView, projectile: Phaser.Physics.Arcade.Sprite,
  hostile: Phaser.Physics.Arcade.Group, friendly: Phaser.Physics.Arcade.Group): boolean {
  if (!view.player.combat.parry(view.player.now)) return false;
  const body = projectile.body as Phaser.Physics.Arcade.Body;
  const speed = Math.max(COMBAT.roll.speed, Math.abs(body.velocity.x)) * COMBAT.parry.reflectMultiplier;
  hostile.remove(projectile, false, false);
  friendly.add(projectile);
  projectile.scene.physics.world.add(body);
  runtimePools(projectile.scene).track(friendly);
  body.setAllowGravity(false).setVelocity(view.player.facing * speed, 0);
  projectile.setTint(COMBAT.parry.tint).setData('reflected', true);
  reward(view);
  return true;
}
