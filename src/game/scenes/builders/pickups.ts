// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { collectibleTexture } from '../../../art/collectibles';
import { t } from '../../../i18n/runtime';
import { bus } from '../../bus';
import { TILE } from '../../config';
import { LEVELS } from '../../levels';
import { ATTACK_AMMO, INVINCIBLE_SECONDS, checkAchievements, collect } from '../../progression';
import { state } from '../../state';
import { type Area } from '../../submaps';

import type { GameScene } from '../GameScene';
import { META } from '../../../progression/meta';

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface PickupsContext {
  runView: GameScene['runView'];
  areaName: GameScene['areaName'];
  attackAmmo: GameScene['attackAmmo'];
  boss: GameScene['boss'];
  cameras: Phaser.Scene['cameras'];
  checkpoints: GameScene['checkpoints'];
  clueArt: GameScene['clueArt'];
  collectionFx: GameScene['collectionFx'];
  completeLevel: GameScene['completeLevel'];
  drawPassages: GameScene['drawPassages'];
  elapsed: GameScene['elapsed'];
  emitHud: GameScene['emitHud'];
  enemies: GameScene['enemies'];
  fragments: GameScene['fragments'];
  goalSprite: GameScene['goalSprite'];
  hearts: GameScene['hearts'];
  hp: GameScene['hp'];
  interactionHint: GameScene['interactionHint'];
  level: GameScene['level'];
  levelComplete: GameScene['levelComplete'];
  levelIndex: GameScene['levelIndex'];
  maxHp: GameScene['maxHp'];
  passageArt: GameScene['passageArt'];
  pendingInput: GameScene['pendingInput'];
  pickups: GameScene['pickups'];
  player: GameScene['player'];
  respawnPos: GameScene['respawnPos'];
  ringFx: GameScene['ringFx'];
  sealRecovered: GameScene['sealRecovered'];
  sealedToastTimer: GameScene['sealedToastTimer'];
  sfx: GameScene['sfx'];
  shards: GameScene['shards'];
  shieldTime: GameScene['shieldTime'];
  sparks: GameScene['sparks'];
  switchSprites: GameScene['switchSprites'];
  travel: GameScene['travel'];
  travelling: GameScene['travelling'];
  tweens: Phaser.Scene['tweens'];
  vaultProgress: GameScene['vaultProgress'];
}

export function updatePickups(this: PickupsContext): void {
  this.runView?.curse?.update(this.pendingInput);
  const interacting = this.pendingInput.interactHeld;
  const pressed = this.pendingInput.interactPressed;
  this.interactionHint.setText('');
  this.drawPassages(pressed);
  this.clueArt.clear();
  for (const enemy of this.enemies)
    if (
      enemy.alive &&
      enemy.config.hp > 1 &&
      Math.abs(enemy.sprite.x - this.player.x) < 180
    ) {
      enemy.drawHealth(this.clueArt);
    }
  for (const sw of this.switchSprites) {
    const progress = this.vaultProgress.get(sw.id) ?? 0;
    sw.sprite.setTexture(sw.ordinal < progress ? 'lantern-on' : 'lantern-off');
    sw.sprite.setTint(sw.ordinal === progress ? 0xffe2aa : 0x7fa5b0);
    if (sw.ordinal === progress) {
      const r = 9 + Math.sin(this.elapsed * 3) * 2;
      this.clueArt.lineStyle(1, 0xe2bf78, 0.55).strokeCircle(sw.sprite.x, sw.sprite.y - 12, r);
    }
    if (progress === 3) continue;
    if (
      Math.abs(sw.sprite.x - this.player.x) < 26 &&
      Math.abs(sw.sprite.y - this.player.y + 12) < 25
    ) {
      this.interactionHint.setText(t('collect.switch', { n: progress + 1 }));
      if (pressed) {
        const next = sw.ordinal === progress ? progress + 1 : 0;
        this.vaultProgress.set(sw.id, next);
        this.sfx(next ? 'checkpoint' : 'uiBack');
        this.ringFx(sw.sprite.x, sw.sprite.y, next ? 0xf5d393 : 0xbb6258, 0.6);
        if (next === 3) bus.emit('toast', { key: 'collect.unlocked', duration: 3200 });
      }
    }
  }
  for (const p of this.pickups) {
    if (p.collected) continue;
    if (p.kind === 'memory' || p.kind === 'relic') {
      const near =
        Math.abs(p.sprite.x - this.player.x) < 95 && Math.abs(p.sprite.y - this.player.y + 12) < 70;
      p.sprite.setAlpha(near ? 1 : 0.12);
      p.glow.setAlpha(near ? 0.35 : 0.04);
      if (near && p.kind === 'relic') {
        for (let i = 0; i < 7; i++) {
          const a = this.elapsed * 0.7 + (i * Math.PI * 2) / 7;
          this.clueArt
            .fillStyle(0xb6d3e5, 0.65)
            .fillCircle(p.sprite.x + Math.cos(a) * 21, p.sprite.y + Math.sin(a) * 11, 1);
        }
        const next = this.switchSprites.find(
          (s) => s.id === p.id && s.ordinal === (this.vaultProgress.get(p.id) ?? 0),
        );
        if (next)
          for (let i = 0; i < 8; i++) {
            const q = (i / 8 + this.elapsed * 0.18) % 1;
            this.clueArt
              .fillStyle(0xd1b983, 0.35)
              .fillCircle(
                Phaser.Math.Linear(p.sprite.x, next.sprite.x, q),
                Phaser.Math.Linear(p.sprite.y, next.sprite.y - 12, q) - Math.sin(q * Math.PI) * 20,
                1,
              );
          }
      }
    }
    const nearby =
      Math.abs(p.sprite.x - this.player.x) < 20 && Math.abs(p.sprite.y - (this.player.y - 10)) < 26;
    if (p.kind === 'memory') {
      p.resonance =
        nearby && interacting && this.player.onGround ? Math.min(1.4, p.resonance + 1 / 60) : 0;
      if (nearby)
        this.interactionHint.setText(
          t('collect.resonate', { n: Math.floor((p.resonance / 1.4) * 100) }),
        );
      p.glow.setScale(0.6 + p.resonance * 0.3);
      if (p.resonance < 1.4) continue;
    }
    if (p.kind === 'relic' && (this.vaultProgress.get(p.id) ?? 0) < 3) {
      if (nearby) this.interactionHint.setText(t('collect.locked'));
      continue;
    }
    if (p.kind === 'relic') {
      p.resonance = nearby && interacting ? Math.min(1.2, p.resonance + 1 / 60) : 0;
      if (nearby)
        this.interactionHint.setText(
          t('collect.relic', { n: Math.floor((p.resonance / 1.2) * 100) }),
        );
      this.clueArt
        .lineStyle(1.5, 0xcce8ed, 0.8)
        .beginPath()
        .arc(
          p.sprite.x,
          p.sprite.y,
          20,
          -Math.PI / 2,
          -Math.PI / 2 + (p.resonance / 1.2) * Math.PI * 2,
        )
        .strokePath();
      if (p.resonance < 1.2) continue;
    }
    if (p.kind === 'seal' && nearby) {
      this.interactionHint.setText(t('collect.seal'));
      if (!pressed) continue;
    }
    if (
      Math.abs(p.sprite.x - this.player.x) < 16 &&
      Math.abs(p.sprite.y - (this.player.y - 10)) < 22
    ) {
      p.collected = true;
      if (p.kind === 'fragment') {
        if (!state.journal.fragments.includes(p.id)) state.journal.fragments.push(p.id);
        const memory = p.id.slice(9).replace(/:(main|upper|depths)$/, '');
        const n = state.journal.fragments.filter((id) =>
          id.startsWith(`fragment:${memory}:`),
        ).length;
        if (n === 3 && !state.journal.collected.includes(memory)) {
          collect('memory', memory);
          this.fragments++;
          const ordinal = LEVELS[this.levelIndex].entities
            .filter((e) => e.type === 'memory')
            .findIndex((e) => e.id === memory);
          bus.emit('toast', {
            key: 'collect.restored',
            vars: { name: t(`memory.${this.levelIndex * 3 + ordinal}.name`) },
            teal: true,
            duration: 4800,
          });
          this.collectionFx('memory', p.sprite.x, p.sprite.y, collectibleTexture(memory, true));
        } else
          bus.emit('toast', { key: 'collect.fragment', vars: { n }, teal: true, duration: 3000 });
        checkAchievements();
      } else if (p.kind !== 'scroll') collect(p.kind, p.id);
      if (['fragment', 'relic', 'seal'].includes(p.kind))
        this.collectionFx(p.kind, p.sprite.x, p.sprite.y, p.sprite.texture.key);
      if (p.kind === 'scroll') {
        this.player.combat.unspentScrolls++;
        this.sfx('fragment');
        this.ringFx(p.sprite.x,p.sprite.y,0xae8ed5,0.7);
        bus.emit('toast',{key:'combat.scroll',duration:4000});
      } else if (p.kind === 'shard') {
        this.shards += 1;
        this.sfx('shard');
        this.sparks(p.sprite.x, p.sprite.y, 5, 0xffd9a3);
      } else if (p.kind === 'fragment') {
        this.sfx('fragment');
        this.sparks(p.sprite.x, p.sprite.y, 12, 0xa5d9d3);
      } else if (p.kind === 'memory') {
        this.fragments += 1;
        this.sfx('fragment');
        this.ringFx(p.sprite.x, p.sprite.y, 0x82aca2, 0.9);
        this.sparks(p.sprite.x, p.sprite.y, 16, 0x9fd8cc);
        this.cameras.main.flash(160, 110, 170, 160);
        bus.emit('toast', {
          key: 'toast.fragment',
          vars: { n: this.fragments },
          teal: true,
          duration: 2600,
        });
      } else if (p.kind === 'heart') {
        this.hearts += 1;
        this.maxHp = Math.min(5 + this.player.combat.scrolls.bulwark, this.maxHp + 1);
        this.hp = this.maxHp;
        this.sfx('powerup');
        this.ringFx(p.sprite.x, p.sprite.y, 0xffc27a, 1);
        this.sparks(p.sprite.x, p.sprite.y, 22, 0xffd9a3);
        bus.emit('toast', { key: 'toast.emberHeart' });
      } else if (p.kind === 'relic') {
        this.sfx('fragment');
        this.ringFx(p.sprite.x, p.sprite.y, 0xa6cced, 1);
        bus.emit('toast', { key: 'journal.relicFound', teal: true });
      } else if (p.kind === 'attack') {
        this.attackAmmo = ATTACK_AMMO;
        this.sfx('powerup');
        bus.emit('toast', { key: 'power.attackFound', duration: 3600 });
      } else if (p.kind === 'seal') {
        this.sealRecovered = true;
        this.sfx('victory');
        bus.emit('toast', { key: 'collect.sealFound', duration: 4500, teal: true });
      } else if (p.kind === 'invincible') {
        this.shieldTime = INVINCIBLE_SECONDS;
        this.sfx('powerup');
        this.ringFx(this.player.x, this.player.y - 12, 0xa1ead3, 1);
        bus.emit('toast', { key: 'power.shieldFound', duration: 3000 });
      }
      p.glow.destroy();
      p.sprite.destroy();
      this.emitHud();
    }
  }
}

export function updateCheckpoints(this: PickupsContext): void {
  for (const c of this.checkpoints) {
    if (c.active) continue;
    if (Math.abs(c.x - this.player.x) < 24 && Math.abs(c.y - 20 - (this.player.y - 10)) < 44) {
      c.active = true;
      c.sprite.setTexture('lantern-on');
      c.glow.setVisible(true);
      this.tweens.add({
        targets: c.glow,
        alpha: { from: 0.2, to: 0.7 },
        scale: { from: 0.7, to: 1.15 },
        duration: 1300,
        yoyo: true,
        repeat: -1,
      });
      this.respawnPos = { x: c.x, y: c.y };
      this.hp = this.runView?.active ? Math.min(this.maxHp, this.hp + META.flaskHealing * (1 + state.metaProgression.flaskLevel)) : this.maxHp;
      bus.emit('run:rest');
      this.sfx('checkpoint');
      this.sparks(c.x, c.y - 24, 14, 0xffd9a3);
      this.ringFx(c.x, c.y - 20, 0xffc27a, 0.8);
      bus.emit('toast', { key: 'toast.checkpoint' });
      this.emitHud();
    }
  }
}

export function updateGoal(this: PickupsContext): void {
  if (!this.goalSprite || this.levelComplete) return;
  const dist = Phaser.Math.Distance.Between(
    this.player.x,
    this.player.y - 16,
    this.goalSprite.x,
    this.goalSprite.y - 40,
  );
  if (dist > 58) return;
  if (this.boss?.dead && !this.sealRecovered) {
    if (this.sealedToastTimer <= 0) {
      this.sealedToastTimer = 3;
      bus.emit('toast', { key: 'collect.sealDrop' });
    }
    return;
  }
  if (this.boss && !this.boss.dead) {
    if (this.sealedToastTimer <= 0) {
      this.sealedToastTimer = 2.5;
      bus.emit('toast', { key: 'toast.sealed' });
    }
    return;
  }
  this.completeLevel();
}

export function drawPassages(this: PickupsContext, pressed: boolean): void {
  this.passageArt.clear();
  for (const gate of this.level.passages) {
    const x = gate.x * TILE + 8,
      y = (gate.y + 1) * TILE;
    const g = this.passageArt,
      hue = gate.to === 'upper' ? 0xc6b88c : 0x8bbdc6;
    g.fillStyle(0x0b1b23, 0.92).fillRoundedRect(x - 15, y - 40, 30, 40, 14);
    g.lineStyle(2, hue, 0.8).strokeRoundedRect(x - 15, y - 40, 30, 40, 14);
    g.lineStyle(1, hue, 0.25).strokeRoundedRect(x - 20, y - 45, 40, 45, 18);
    for (let i = 0; i < 5; i++) {
      const a = this.elapsed * 0.6 + (i * Math.PI * 2) / 5;
      g.fillStyle(hue, 0.75).fillCircle(x + Math.cos(a) * 10, y - 20 + Math.sin(a) * 13, 1);
    }
    g.lineStyle(1, hue, 0.8);
    const dy = gate.to === 'upper' ? -5 : 5;
    g.lineBetween(x - 4, y - 21, x, y - 21 + dy);
    g.lineBetween(x, y - 21 + dy, x + 4, y - 21);
    if (Math.abs(this.player.x - x) < 26 && Math.abs(this.player.y - y) < 30) {
      this.interactionHint.setText(t('area.enter', { name: this.areaName(gate.to) }));
      if (pressed && !this.travelling) this.travel(gate);
    }
  }
}

export function areaName(this: PickupsContext, area: Area): string {
  return t(area === 'main' ? 'area.main' : `area.${this.levelIndex}.${area}`);
}
