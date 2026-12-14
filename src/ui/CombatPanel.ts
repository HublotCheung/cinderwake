// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { t } from '../i18n/runtime';
import { WEAPONS, type Slot } from '../combat/loadout';
import { MUTATIONS, canEquipMutation } from '../combat/modifiers';
import { SCHOOLS, dominantSchool } from '../combat/scrolls';
import type { CombatView } from '../entities/player/CombatView';
import { state } from '../game/state';
export type CombatHud = ReturnType<CombatView['snapshot']>;
export function combatPanel(c?: CombatHud, seeded = false): string {
  if(!c)return '';
  const active=c.loadout[c.active];
  return `<details class="panel-section combat-equipment" open><summary>${t('combat.title')}</summary>
    <p>${t('combat.hint')}</p>
    <div class="panel-actions">${(['primary','secondary'] as const).map(slot=>`<button class="btn ${slot===c.active?'is-primary':''}" data-action="combatActive" data-slot="${slot}">${t(`combat.${slot}`)}${slot===c.active?` · ${t('combat.active')}`:''}</button>`).join('')}</div>
    ${(['primary','secondary','skill1','skill2'] as Slot[]).map(slot=>`<div class="panel-section-title">${t(`combat.${slot}`)}</div><div class="panel-actions">${WEAPONS.filter(w=>w.slot===slot && (!seeded || state.runState?.inventory.includes(w.id))).map(w=>`<button class="btn ${c.loadout[slot]===w.id?'is-primary':''}" data-action="combatEquip" data-slot="${slot}" data-id="${w.id}" aria-pressed="${c.loadout[slot]===w.id}">${t(w.nameKey)} · ${t(`school.${w.school}`)}</button>`).join('')}</div>`).join('')}
    <button class="btn" data-action="combatEquip" data-slot="charm" data-id="${c.loadout.charm?'':'lantern'}" aria-pressed="${!!c.loadout.charm}">${t('combat.charm')} · ${t(c.loadout.charm?'common.on':'common.off')}</button>
    <p>${t('combat.unspent')}: ${c.unspentScrolls}</p>
    <div class="panel-actions">${SCHOOLS.map(s=>`<button class="btn ${dominantSchool(c.scrolls)===s?'is-primary':''}" data-action="combatScroll" data-school="${s}" ${c.unspentScrolls?'':'disabled'}>${t(`school.${s}`)} ${c.scrolls[s]}${dominantSchool(c.scrolls)===s?' ◆':''}</button>`).join('')}</div>
    <p>${t('combat.mutations')} (${c.mutations.length}/3)</p>
    <div class="panel-actions">${MUTATIONS.map(m=>`<button class="btn ${c.mutations.includes(m.id)?'is-primary':''}" data-action="combatMutation" data-id="${m.id}" ${c.mutations.includes(m.id)||canEquipMutation(m.id,c.mutations,c.scrolls)?'':'disabled'} aria-pressed="${c.mutations.includes(m.id)}">${t(m.nameKey)}</button>`).join('')}</div>
    <span class="sr-only">${t(`weapon.${active}`)}</span></details>`;
}
export function combatHud(c?: CombatHud): string {
  if(!c)return '';
  return `<span>${t(`weapon.${c.loadout[c.active]}`)}</span>
    <span>${SCHOOLS.map(s=>`${t(`school.${s}`)} ${c.scrolls[s]}`).join(' / ')}</span>
    ${c.cooldowns.map((ms,i)=>`<span>${t(`combat.skill${i+1}`)} ${ms>0?`${(ms/1000).toFixed(1)}s`:t('combat.ready')}</span>`).join('')}`;
}
