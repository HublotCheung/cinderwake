// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { state } from '../game/state';
import { t, formatTime } from '../i18n/runtime';
import { META } from '../progression/meta';
import { WEAPONS } from '../combat/loadout';
import { escapeAttribute } from './RunPanel';
export function furnacePanel(field = false): string {
  const m = state.metaProgression;
  const purchase = (kind: string, id: string, name: string, cost: number, owned: boolean) =>
    `<button class="btn furnace-item ${owned ? 'is-owned' : ''}" data-action="purchase" data-kind="${kind}" data-id="${id}" ${owned || m.ember < cost ? 'disabled' : ''}>
    <span>${name}</span><strong>${owned ? t('furnace.owned') : `${cost} ◈`}</strong></button>`;
  return `<div class="panel-screen"><div class="panel furnace-panel">
    <div class="kicker">${t('furnace.kicker')}</div><h2>${t('furnace.title')}</h2>
    <div class="furnace-balance">◈ ${m.ember} <small>${t('furnace.ember')}</small></div>
    <p>${t('furnace.hint')}</p>
    <h3>${t('furnace.weapons')}</h3><div class="furnace-grid">
    ${WEAPONS.map(w => purchase('weapon', w.id, t(w.nameKey), META.weaponCost, m.unlockPool.includes(w.id))).join('')}</div>
    <h3>${t('furnace.runes')}</h3><div class="furnace-grid">
    ${(['vine', 'ram'] as const).map(id => purchase('rune', id, t(`rune.${id}`), META.runeCost, m.runes.includes(id))).join('')}</div>
    <p>${t('rune.hint')}</p>
    <h3>${t('furnace.flask')} · ${m.flaskLevel}/${META.flaskCosts.length}</h3>
    <p>${t('furnace.flaskHint')}</p>
    ${purchase('flask', '', t('furnace.upgrade'), META.flaskCosts[m.flaskLevel] ?? 0, m.flaskLevel >= META.flaskCosts.length)}
    <div class="panel-actions"><button class="btn is-primary" data-action="${field ? 'resume' : 'seeded'}">${t(field ? 'common.back' : 'run.start')}</button>
    <button class="btn" data-action="back">${t('common.back')}</button></div></div></div>`;
}
export function settlementPanel(): string {
  const r = state.lastSettlement;
  if (!r) return '';
  return `<div class="panel-screen"><div class="panel settlement-panel">
    <div class="kicker">${t(r.cleared ? 'settlement.victory' : 'settlement.kicker')}</div>
    <h2>${t('settlement.title')}</h2>
    <div class="furnace-balance">+${r.ember} ◈</div><p>${t('settlement.retained')}</p>
    <div class="stats-grid">
    <div class="stat"><div class="k">${t('settlement.kills')}</div><div class="v">${r.kills}</div></div>
    <div class="stat"><div class="k">${t('results.time')}</div><div class="v">${formatTime(r.elapsed)}</div></div>
    <div class="stat"><div class="k">${t('run.chapter')}</div><div class="v">${r.chapter + 1}</div></div>
    <div class="stat"><div class="k">${t('furnace.ember')}</div><div class="v">${state.metaProgression.ember}</div></div></div>
    <p>${t('run.seed')}: <strong>${escapeAttribute(r.seed)}</strong></p>
    <p>${t('settlement.lost')}</p>
    <div class="panel-actions"><button class="btn is-primary" data-action="furnace">${t('furnace.title')}</button>
    <button class="btn" data-action="seeded">${t('run.start')}</button>
    <button class="btn" data-action="menu">${t('common.menu')}</button></div></div></div>`;
}
