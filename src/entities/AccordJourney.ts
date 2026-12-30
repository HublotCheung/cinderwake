// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import type { GameScene } from '../game/scenes/GameScene';
import type { EnemyView } from './enemies/EnemyView';
import { local } from './WorldExperienceView';
import { bus } from '../game/bus';
import { state } from '../game/state';
import { TILE, COMBAT } from '../game/config';
import { equip, weapon } from '../combat/loadout';
import { addScroll, weaponScaling } from '../combat/scrolls';
import { t } from '../i18n/runtime';

export interface FieldChoice { id: string; title: string; detail: string; texture: string; disabled?: boolean }
export interface FieldOffer { title: string; detail: string; choices: FieldChoice[] }
interface Patrol {
  id: string; x: number; enemies: EnemyView[]; image: Phaser.GameObjects.Image;
  ready: boolean; claimed: boolean;
}

/** Player-reachable offers only. Every claim is checked again and persisted atomically. */
export class AccordJourney {
  private patrols: Patrol[] = [];
  private pending: { id: string; offer: FieldOffer; patrol?: Patrol } | null = null;
  private objective: Phaser.GameObjects.Text;
  constructor(private scene: GameScene, enemies: EnemyView[]) {
    const y = (scene.level.spawn.y + 1) * TILE;
    // Screen-fixed objective, seated just below the notice row and outlined
    // instead of boxed so it reads as a caption rather than a debug label.
    this.objective = scene.add.text(9, 40, '', {
      fontFamily: 'monospace', fontSize: '8px', color: '#eedbb7',
      stroke: '#0b1014', strokeThickness: 2, padding: { x: 2, y: 1 },
    }).setScrollFactor(0).setDepth(90);
    if (scene.runView?.active && scene.area === 'main') {
      for (const r of scene.level.regions ?? []) {
        if (r.role !== 'combat') continue;
        const id = `accord:patrol:${r.x}`;
        const claimed = this.taken(id);
        this.patrols.push({
          id, x: (r.x + 25) * TILE, claimed, ready: false,
          enemies: enemies.filter(e => e.baseX >= r.x * TILE && e.baseX < (r.x + r.width) * TILE),
          image: scene.add.image((r.x + 25) * TILE, y, `route-cache-${claimed ? 'claimed' : 'locked'}`)
            .setOrigin(.5, 1).setDepth(7),
        });
      }
    }
    const off = bus.on('command:fieldChoice', value => this.choose(String(value)));
    const forge = bus.on('experience:fieldForge', () => this.forge());
    scene.events.once('shutdown', () => { off(); forge(); });
  }
  private taken(id: string): boolean {
    const r = state.runState;
    return id.startsWith('accord:forge:') ?
      !!r && Object.values(r.scenes).some(s => s.taken.includes(id)) :
      !!r?.scenes[r.sceneId]?.taken.includes(id);
  }
  private near(x: number): boolean {
    return Math.abs(this.scene.player.x - x) < 35 &&
      Math.abs(this.scene.player.y - (this.scene.level.spawn.y + 1) * TILE) < 38;
  }
  update(pressed: boolean): void {
    const s = this.scene;
    if (!s.runView?.active || s.area !== 'main') { this.objective.setVisible(false); return; }
    const next = this.patrols.find(p => !p.claimed);
    const remaining = next?.enemies.filter(e => e.alive) ?? [];
    const flyingOnly = remaining.length > 0 && remaining.every(e => e.config.flying);
    this.objective.setText(next ? flyingOnly ? local(
      'PATROL ABOVE · Jump onto the gantry; fire at their height',
      '空中巡逻 · 跳上栈桥，在同一高度射击', '空中巡邏 · 跳上棧橋，在同一高度射擊') : local(
      `LANTERN ROUTE · Patrol ${remaining.length} remaining → cache`,
      `灯路巡逻 · 剩余 ${remaining.length} 名 → 补给箱`,
      `燈路巡邏 · 剩餘 ${remaining.length} 名 → 補給箱`) :
      local('LANTERN ROUTE · Rest, defeat the warden, reach the next lantern',
        '灯路巡逻 · 休整后击败守望者，前往下一盏灯', '燈路巡邏 · 休整後擊敗守望者，前往下一盞燈'));
    if (s.boss?.dead && !s.sealRecovered) this.objective.setText(local(
      'WARDEN DEFEATED · E beside the dropped seal, then reach the exit',
      '守望者已败 · 在掉落印记旁按 E，再前往出口', '守望者已敗 · 在掉落印記旁按 E，再前往出口'));
    for (const p of this.patrols) {
      if (p.claimed) continue;
      if (!p.ready && p.enemies.every(e => !e.alive)) {
        p.ready = true; p.image.setTexture('route-cache-ready');
        if (Math.abs(s.player.x - p.x) < 500) {
          s.ringFx(p.x, p.image.y - 16, 0xa6d7c0, 1);
          bus.emit('experience:toast', local('Patrol cleared. Claim one supply at the green lantern.',
            '巡逻区已清理。在绿灯补给箱选择一项奖励。', '巡邏區已清理。在綠燈補給箱選擇一項獎勵。'));
        }
      }
      if (this.near(p.x)) {
        s.interactionHint.setText(p.ready ? local('E · Route supplies · choose one', 'E · 灯路补给 · 三选一', 'E · 燈路補給 · 三選一') :
          local('Clear this patrol to open the supplies', '清理本区巡逻敌人后开启补给', '清理本區巡邏敵人後開啟補給'));
        if (pressed && p.ready) this.open(p.id, this.reward(), p);
      }
    }
  }
  private reward(): FieldOffer {
    const id = ['frostbow', 'maul', 'thorn', 'rotorb'].find(id => !state.runState?.inventory.includes(id));
    const def = id ? weapon(id) : null;
    return {
      title: local('Route secured · choose one', '灯路畅通 · 选择一项', '燈路暢通 · 選擇一項'),
      detail: local('Equipment lasts this expedition. The next patrol and warden await.',
        '装备在本次远征内有效。用新构筑迎战下一处巡逻与守望者。', '裝備在本次遠征內有效。用新構築迎戰下一處巡邏與守望者。'),
      choices: [
        def ? { id: `weapon:${id}`, title: t(def.nameKey), texture: `equipment-${id}`,
          detail: local(`Equip now · ${def.baseDamage} base damage · ${def.windupMs}ms windup · ${def.element}`,
            `立即装备 · 基础伤害 ${def.baseDamage} · 前摇 ${def.windupMs}ms · ${def.element}`,
            `立即裝備 · 基礎傷害 ${def.baseDamage} · 前搖 ${def.windupMs}ms · ${def.element}`) } :
          { id: 'shards', title: local('+8 shards', '+8 碎片', '+8 碎片'), texture: 'shard-0',
            detail: local('Spend at the field forge or retain for Ember.', '在现场熔炉消费，或留至结算转为余烬。', '在現場熔爐消費，或留至結算轉為餘燼。') },
        { id: 'power', title: local('Temper active weapon', '强化当前武器', '強化當前武器'), texture: 'accord-scroll',
          detail: this.powerDetail(1) },
        { id: 'sustain', title: local('Carry the warmth', '携带灯火', '攜帶燈火'), texture: 'accord-cache',
          detail: local('+1 maximum HP, heal 2, +3 shards.', '+1 生命上限，恢复 2 生命，+3 碎片。', '+1 生命上限，恢復 2 生命，+3 碎片。') },
      ],
    };
  }
  private powerDetail(count: number): string {
    const c = this.scene.player.combat, def = weapon(c.loadout[c.activeSlot]);
    const after = { ...c.scrolls, order: [...c.scrolls.order] };
    for (let n = 0; n < count; n++) addScroll(after, def.school);
    const damage = `${(def.baseDamage * weaponScaling(def, c.scrolls)).toFixed(2)} → ${(def.baseDamage * weaponScaling(def, after)).toFixed(2)}`;
    const hp = def.school === 'bulwark' ? count * COMBAT.growth.hpPerScroll : 0;
    return local(
      `+${count} ${t(`school.${def.school}`)} · base × school ${damage} · max HP +${hp}. Ties keep the school that reached the total first.`,
      `+${count} ${t(`school.${def.school}`)} · 基础 × 流派 ${damage} · 生命上限 +${hp}。同数时，先达到该数量的流派优先。`,
      `+${count} ${t(`school.${def.school}`)} · 基礎 × 流派 ${damage} · 生命上限 +${hp}。同數時，先達到該數量的流派優先。`);
  }
  forge(): void {
    const s = this.scene;
    const id = `accord:forge:${s.levelIndex}`;
    const used = this.taken(id);
    this.open(id, {
      title: local('Field forge · journey shards', '现场熔炉 · 本局碎片', '現場熔爐 · 本局碎片'),
      detail: used ? local('Service used for this chapter. Keep unused shards for settlement.',
        '本章服务已使用。剩余碎片可留至结算。', '本章服務已使用。剩餘碎片可留至結算。') :
        local(`${s.shards} shards · one service per chapter. Unspent shards also yield Ember on settlement.`,
        `${s.shards} 碎片 · 每章一次服务。未消费碎片也会在结算时转为余烬。`,
        `${s.shards} 碎片 · 每章一次服務。未消費碎片也會在結算時轉為餘燼。`),
      choices: [
        { id: 'forge:power', title: local('Temper · 5 shards', '强化 · 5 碎片', '強化 · 5 碎片'), texture: 'accord-scroll',
          detail: this.powerDetail(2), disabled: used || s.shards < 5 },
        { id: 'forge:heal', title: local('Recover · 3 shards', '恢复 · 3 碎片', '恢復 · 3 碎片'), texture: 'accord-cache',
          detail: local('Restore full HP and refill one flask.', '恢复全部生命并补充 1 瓶药。', '恢復全部生命並補充 1 瓶藥。'),
          disabled: used || s.shards < 3 ||
            (s.hp >= s.maxHp && (state.runState?.flasks ?? 0) >= 1 + state.metaProgression.flaskLevel) },
      ],
    });
  }
  private open(id: string, offer: FieldOffer, patrol?: Patrol): void {
    this.pending = { id, offer, patrol };
    this.scene.pauseGame();
    bus.emit('experience:offer', offer);
  }
  private choose(id: string): void {
    const p = this.pending, s = this.scene, r = state.runState;
    const choice = p?.offer.choices.find(c => c.id === id);
    if (!r || !p || !s.scene.isPaused() || !choice || choice.disabled || this.taken(p.id)) return;
    if (p.patrol && (!this.near(p.patrol.x) || p.patrol.enemies.some(e => e.alive))) return;
    const cost = id === 'forge:power' ? 5 : id === 'forge:heal' ? 3 : 0;
    if (s.shards < cost) return;
    s.shards -= cost;
    const c = s.player.combat;
    if (id.startsWith('weapon:')) {
      const def = weapon(id.slice(7));
      if (!r.inventory.includes(def.id)) r.inventory.push(def.id);
      equip(c.loadout, def.slot, def.id);
      if (def.slot === 'primary' || def.slot === 'secondary') c.activeSlot = def.slot;
    } else if (id === 'power' || id === 'forge:power') {
      const def = weapon(c.loadout[c.activeSlot]);
      const before = def.baseDamage * weaponScaling(def, c.scrolls);
      for (let n = 0; n < (cost ? 2 : 1); n++) {
        addScroll(c.scrolls, def.school);
        if (def.school === 'bulwark') { s.maxHp += COMBAT.growth.hpPerScroll; s.hp += COMBAT.growth.hpPerScroll; }
      }
      bus.emit('experience:toast', `${t(def.nameKey)} · ${before.toFixed(2)} → ${(def.baseDamage * weaponScaling(def, c.scrolls)).toFixed(2)}`);
    } else if (id === 'sustain') {
      s.maxHp++; s.hp = Math.min(s.maxHp, s.hp + 2); s.shards += 3;
    } else if (id === 'shards') s.shards += 8;
    else if (id === 'forge:heal') {
      s.hp = s.maxHp; r.flasks = Math.min(1 + state.metaProgression.flaskLevel, r.flasks + 1);
    }
    if (p.patrol) { p.patrol.claimed = true; p.patrol.image.setTexture('route-cache-claimed'); }
    bus.emit('run:consumed', p.id);
    s.runView?.sync(true);
    this.pending = null;
    s.sfx('heart');
    bus.emit('experience:chosen');
  }
}
