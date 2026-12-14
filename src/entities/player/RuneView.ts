// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../../game/scenes/GameScene';
import type { InputState } from '../../input/types';
import { RUNE, canBreak, canClimb, runeAllowed, type RuneGate } from '../../level/runes';
import { state } from '../../game/state';
import { bus } from '../../game/bus';
import { DEPTH, TILE } from '../../game/config';
import { t } from '../../i18n/runtime';

interface GateView {
  gate: RuneGate;
  art: Phaser.GameObjects.Graphics;
  zone?: Phaser.GameObjects.Zone;
  broken: boolean;
}
/** Scene adapter for optional climbing and destructible rune barriers. */
export class RuneView {
  readonly gates: GateView[] = [];
  private hint: Phaser.GameObjects.Text;
  constructor(private scene: GameScene, taken: readonly string[] = []) {
    for (const gate of scene.level.runeGates ?? []) {
      const art = scene.add.graphics().setDepth(DEPTH.platform + 1);
      const view: GateView = { gate, art, broken: taken.includes(gate.id) };
      this.gates.push(view);
      if (view.broken) continue;
      const x = gate.x * TILE, y = gate.y * TILE, w = gate.width * TILE, h = gate.height * TILE;
      if (gate.kind === 'vine') {
        art.lineStyle(2, RUNE.green, 0.9);
        art.lineBetween(x + w - 3, y, x + w - 3, y + h);
        for (let n = 0; n < h; n += 12) {
          art.lineBetween(x + w - 3, y + n, x + w - 12, y + n + 5);
          art.fillStyle(RUNE.green, 0.8).fillEllipse(x + w - 12, y + n + 5, 8, 4);
        }
      } else {
        art.fillStyle(0x59483a).fillRect(x, y, w, h);
        art.lineStyle(2, RUNE.amber).strokeRect(x + 1, y + 1, w - 2, h - 2);
        for (let n = 6; n < h; n += 16) {
          art.lineBetween(x + 4, y + n, x + 11, y + n + 6);
          art.lineBetween(x + 11, y + n + 6, x + 5, y + n + 12);
        }
        view.zone = scene.add.zone(x + w / 2, y + h / 2, w, h);
        scene.physics.add.existing(view.zone, true);
        scene.physics.add.collider(scene.player.sprite, view.zone, undefined, () => {
          if (!canBreak(state.metaProgression.runes, scene.player.combat.rollAction.phase(scene.player.now))) return true;
          view.broken = true;
          (view.zone!.body as Phaser.Physics.Arcade.StaticBody).enable = false;
          art.clear();
          scene.sparks(x + w / 2, scene.player.body.center.y, RUNE.particles, RUNE.amber);
          scene.sfx('pound');
          bus.emit('run:consumed', gate.id);
          return false;
        });
      }
    }
    this.hint = scene.add.text(0, 0, '', {
      fontFamily: 'sans-serif', fontSize: '9px', color: '#d4efd7',
      backgroundColor: '#111a20e8', padding: { x: 4, y: 3 },
    }).setOrigin(0.5, 1).setDepth(DEPTH.fx).setVisible(false);
  }
  update(input: InputState): void {
    const p = this.scene.player, body = p.body, owned = state.metaProgression.runes;
    this.hint.setVisible(false);
    if (!p.active || this.scene.frozen) return;
    let nearest = Infinity;
    for (const view of this.gates) {
      if (view.broken) continue;
      const g = view.gate, left = g.x * TILE, right = (g.x + g.width) * TILE;
      const top = g.y * TILE, bottom = (g.y + g.height) * TILE;
      const distance = Math.abs(body.center.x - (left + right) / 2);
      if (body.bottom >= top && body.top <= bottom && distance < RUNE.hintDistance && distance < nearest) {
        nearest = distance;
        this.hint.setText(t(runeAllowed(owned, g.kind) ? `rune.${g.kind}Use` : `rune.${g.kind}Locked`))
          .setPosition(p.x, body.top - 12).setVisible(true);
      }
      if (g.kind === 'vine' && body.right >= left && body.left <= right + RUNE.reach &&
        body.bottom > top + RUNE.topMargin && body.top < bottom &&
        canClimb(owned, input.jumpDown, input.down, p.combat.rollAction.phase(p.now))) {
        p.pounding = false; p.jumpBuffer = 0; p.coyote = 0;
        this.scene.poundTrail(false);
        body.setVelocityY(-RUNE.climbSpeed);
        p.play('rook-jump');
      }
    }
  }
}
