// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import type { GameScene } from '../game/scenes/GameScene';
import { bakeExperience } from '../art/experience';
import { bus } from '../game/bus';
import { state, saveState } from '../game/state';
import { getLang, onLangChange } from '../i18n/runtime';
import { TILE } from '../game/config';

export function local(en: string, zh: string, traditional: string): string {
  return getLang() === 'zh-CN' ? zh : getLang() === 'zh-TW' ? traditional : en;
}
const promises = [
  ['Warmth for the last households', '为最后的住户送回温暖', '為最後的住戶送回溫暖'],
  ['Voices along the silent railway', '让寂静铁道重新传递声音', '讓寂靜鐵道重新傳遞聲音'],
  ['Clean water beneath the ash', '让灰烬下重新流淌清水', '讓灰燼下重新流淌清水'],
  ['Trust at the broken crown', '在破碎塔冠重建信任', '在破碎塔冠重建信任'],
];
/** Field actions are saved through the same consumed-ID protocol as pickups. */
export class WorldExperienceView {
  private relay: Phaser.GameObjects.Image;
  private settlement: Phaser.GameObjects.Image;
  private glow: Phaser.GameObjects.Image;
  private labels: Phaser.GameObjects.Text[] = [];
  private restored = false;
  private id: string;
  private forgeX: number;
  constructor(private scene: GameScene) {
    bakeExperience(scene);
    this.id = `relay:${scene.levelIndex}:${scene.area}`;
    this.restored = scene.runRequest?.mode === 'seeded' ?
      !!state.runState?.scenes[state.runState.sceneId]?.taken.includes(this.id) :
      state.journal.discovered.includes(this.id);
    const y = (scene.level.spawn.y + 1) * TILE;
    this.settlement = scene.add.image(12*TILE,y,`settlement-${scene.levelIndex}-${this.restored}`)
      .setOrigin(.5,1).setDepth(4).setAlpha(.8);
    this.relay = scene.add.image(12 * TILE, y, `relay-${scene.levelIndex}-${this.restored}`).setOrigin(0.5, 1).setDepth(6);
    this.glow = scene.add.image(12*TILE,y-24,'fx-glow').setDepth(7).setTint(0xffd78a)
      .setScale(1.6).setAlpha(.2).setBlendMode('ADD').setVisible(this.restored);
    const shop = scene.level.regions?.find(r => r.role === 'shop');
    this.forgeX = ((shop?.x ?? 26) + 6) * TILE;
    scene.add.image(this.forgeX, y, 'forge-keeper').setOrigin(0.5, 1).setDepth(6);
    const refresh = () => {
      this.labels.forEach(l => l.destroy()); this.labels = [];
      // World captions carry no panel: a soft outline keeps them legible over
      // scenery, and distance fades them so far rooms stay uncluttered.
      const text = (x: number, yy: number, value: string, landmark = false) =>
        this.labels.push(scene.add.text(x, yy, value, { fontFamily: 'monospace', fontSize: '8px', color: landmark ? '#f0dcb2' : '#cfc6b2',
          stroke: '#0b1014', strokeThickness: 2, padding: { x: 2, y: 1 } })
          .setOrigin(0.5, 1).setDepth(7).setData({ lx: x, ly: yy, landmark }).setAlpha(0));
      const promise = promises[scene.levelIndex];
      text(12 * TILE, y - 53, local(...promise as [string, string, string]), true);
      text(this.forgeX, y - 53, local('E · Forge keeper', 'E · 守炉人', 'E · 守爐人'), true);
      for (const r of scene.level.regions ?? []) {
        const names: Record<string, [string,string,string]> = {
          entry: ['DEPARTURE', '启程', '啟程'], combat: ['PATROL · gantry above / supplies ahead', '巡逻区 · 栈桥在上 / 补给在前', '巡邏區 · 棧橋在上 / 補給在前'],
          platforming: ['GANTRY · jump / drop', '栈桥 · 跳跃 / 下落', '棧橋 · 跳躍 / 下落'], reward: ['RUNE ALCOVE · optional', '符文密室 · 可选', '符文密室 · 可選'],
          shop: ['FIELD FORGE', '现场熔炉', '現場熔爐'], rest: ['REST · flask refill', '休息 · 补充药瓶', '休息 · 補充藥瓶'],
          boss: ['WARDEN', '守望者', '守望者'], exit: ['NEXT LANTERN', '下一盏灯', '下一盞燈'],
        };
        text((r.x + 14) * TILE, y - 95, local(...names[r.role]));
      }
    };
    refresh(); const off = onLangChange(refresh); scene.events.once('shutdown', off);
  }
  interact(pressed: boolean): void {
    const s = this.scene;
    if (s.dead || s.frozen) return;
    for (const l of this.labels) {
      const distance = Math.hypot(l.getData('lx') - s.player.x, l.getData('ly') - s.player.y);
      // Landmarks stay faintly visible as beacons; room names appear only nearby.
      const range = l.getData('landmark') ? 170 : 150;
      l.setAlpha(Math.max(l.getData('landmark') ? 0.42 : 0, Math.min(1, 1.35 - distance / range)));
    }
    const near = (x: number) => Math.abs(s.player.x - x) < 27 &&
      Math.abs(s.player.y - (s.level.spawn.y + 1) * TILE) < 35;
    if (near(this.relay.x)) {
      s.interactionHint.setText(this.restored ? local('The Accord remembers. Keep walking.', '灯网记得你。继续前行。', '燈網記得你。繼續前行。') :
        local('E · Restore relay · +5 shards', 'E · 修复灯网 · +5 碎片', 'E · 修復燈網 · +5 碎片'));
      if (pressed && !this.restored) {
        this.restored = true; this.relay.setTexture(`relay-${s.levelIndex}-true`); s.shards += 5;
        this.settlement.setTexture(`settlement-${s.levelIndex}-true`); this.glow.setVisible(true);
        bus.emit('run:consumed', this.id);
        if (!state.journal.discovered.includes(this.id)) state.journal.discovered.push(this.id);
        saveState(); s.ringFx(this.relay.x, this.relay.y - 20, 0xffd88b, 1);
        bus.emit('experience:toast', local(
          ['The windows glow again. Auren carries their warmth.', 'A distant voice answers the railway.', 'Water returns to the ash gardens.', 'The crown answers: we will keep the Accord.'][s.levelIndex],
          ['窗户重新亮起。余晖带着他们的温暖前行。', '远方的声音沿铁道传来回应。', '清水重新流进灰烬花园。', '塔冠传来回应：我们会守住灯网协议。'][s.levelIndex],
          ['窗戶重新亮起。餘暉帶著他們的溫暖前行。', '遠方的聲音沿鐵道傳來回應。', '清水重新流進灰燼花園。', '塔冠傳來回應：我們會守住燈網協議。'][s.levelIndex]));
      }
    }
    if (near(this.forgeX)) {
      s.interactionHint.setText(s.runView?.active ?
        local('E · Field forge · spend shards', 'E · 现场熔炉 · 消费碎片', 'E · 現場熔爐 · 消費碎片') :
        local('E · Forge · permanent unlocks', 'E · 熔炉 · 永久解锁', 'E · 熔爐 · 永久解鎖'));
      if (pressed) {
        if (s.runView?.active) bus.emit('experience:fieldForge');
        else { s.pauseGame(); bus.emit('experience:forge'); }
      }
    }
  }
}
