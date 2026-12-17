// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { t } from '../i18n/runtime';
import { WEAPONS, type Slot } from '../combat/loadout';
import { MUTATIONS, canEquipMutation } from '../combat/modifiers';
import { SCHOOLS, dominantSchool, weaponScaling } from '../combat/scrolls';
import { local } from '../entities/WorldExperienceView';
import { COMBAT } from '../game/config';
import type { CombatView } from '../entities/player/CombatView';
import { state } from '../game/state';
export type CombatHud = ReturnType<CombatView['snapshot']>;
export function combatPanel(c?: CombatHud, seeded = false): string {
  if(!c)return '';
  const active=c.loadout[c.active];
  return `<details class="panel-section combat-equipment" open><summary>${t('combat.title')}</summary>
    <p>${local('Allocate a scroll below. Matching the dominant school boosts weapon damage; Bulwark also adds maximum HP. Patrol supplies lend new weapons for this run. Permanent forge unlocks enter your starting pack. V switches weapons in combat.', '下方分配卷轴。主流派强化同系武器伤害；壁垒同时提升生命上限。巡逻补给提供本局新武器；营地永久解锁的武器会进入出发背包。V 可在战斗中切换武器。', '下方分配卷軸。主流派強化同系武器傷害；壁壘同時提升生命上限。巡邏補給提供本局新武器；營地永久解鎖的武器會進入出發背包。V 可在戰鬥中切換武器。')}</p>
    <div class="panel-actions">${(['primary','secondary'] as const).map(slot=>`<button class="btn ${slot===c.active?'is-primary':''}" data-action="combatActive" data-slot="${slot}">${t(`combat.${slot}`)}${slot===c.active?` · ${t('combat.active')}`:''}</button>`).join('')}</div>
    ${(['primary','secondary','skill1','skill2'] as Slot[]).map(slot=>`<div class="panel-section-title">${t(`combat.${slot}`)}</div><div class="panel-actions">${WEAPONS.filter(w=>w.slot===slot && (!seeded || state.runState?.inventory.includes(w.id))).map(w=>`<button class="btn equipment-card ${c.loadout[slot]===w.id?'is-primary':''}" data-action="combatEquip" data-slot="${slot}" data-id="${w.id}" aria-pressed="${c.loadout[slot]===w.id}"><canvas width="78" height="66" data-texture="equipment-${w.id}"></canvas><span>${t(w.nameKey)} · ${t(`school.${w.school}`)}<br>${local('Base × school','基础 × 流派','基礎 × 流派')} ${(w.baseDamage*weaponScaling(w,c.scrolls)).toFixed(2)} · ${w.element}<br>${local('Windup / recovery','前摇 / 后摇','前搖 / 後搖')} ${w.windupMs}/${w.recoverMs}ms<br>${local('Range','范围','範圍')} ${w.range}px · ${local('Crit','暴击','暴擊')} ${local(({lowHp:'HP ≤ 50%',afterParry:'after parry',bleeding:'corroded target',never:'none',always:'always'})[w.critRule.type], ({lowHp:'生命 ≤ 50%',afterParry:'招架后',bleeding:'腐蚀目标',never:'无',always:'必定'})[w.critRule.type], ({lowHp:'生命 ≤ 50%',afterParry:'招架後',bleeding:'腐蝕目標',never:'無',always:'必定'})[w.critRule.type])}</span></button>`).join('')}</div>`).join('')}
    <button class="btn" data-action="combatEquip" data-slot="charm" data-id="${c.loadout.charm?'':'lantern'}" aria-pressed="${!!c.loadout.charm}">${t('combat.charm')} · ${t(c.loadout.charm?'common.on':'common.off')}</button>
    <p>${t('combat.unspent')}: ${c.unspentScrolls}</p>
    <p>HP ${c.hp}/${c.maxHp} · ${local('Active damage multiplier','当前伤害倍率','當前傷害倍率')} ×${c.modifiers.damage.toFixed(2)} · ${local('Incoming','承受','承受')} ×${c.modifiers.incoming.toFixed(2)} · ${local('Recovery','后摇','後搖')} ×${c.modifiers.recovery.toFixed(2)}</p>
    <div class="panel-actions">${SCHOOLS.map(s=>`<button class="btn ${dominantSchool(c.scrolls)===s?'is-primary':''}" data-action="combatScroll" data-school="${s}" ${c.unspentScrolls?'':'disabled'}>${t(`school.${s}`)} ${c.scrolls[s]}${dominantSchool(c.scrolls)===s?' ◆':''}</button>`).join('')}</div>
    <p>${t('combat.mutations')} (${c.mutations.length}/3) · ${local(`Requires ${COMBAT.growth.mutationThreshold} scrolls in its school`, `需同流派 ${COMBAT.growth.mutationThreshold} 卷轴`, `需同流派 ${COMBAT.growth.mutationThreshold} 卷軸`)}</p>
    <div class="panel-actions">${MUTATIONS.map(m=>`<button class="btn equipment-card ${c.mutations.includes(m.id)?'is-primary':''}" data-action="combatMutation" data-id="${m.id}" ${c.mutations.includes(m.id)||canEquipMutation(m.id,c.mutations,c.scrolls)?'':'disabled'} aria-pressed="${c.mutations.includes(m.id)}"><canvas width="78" height="66" data-texture="mutation-${m.id}"></canvas><span>${t(m.nameKey)} · ${t(`school.${m.school}`)}<br>${mutationEffect(m.id)}</span></button>`).join('')}</div>
    <span class="sr-only">${t(`weapon.${active}`)}</span></details>`;
}
function mutationEffect(id: string): string {
  const g=COMBAT.growth;
  const effects: Record<string,[string,string,string]> = {
    desperation:[`Low HP: damage +${g.lowHpBonus*100}%`,`低生命：伤害 +${g.lowHpBonus*100}%`,`低生命：傷害 +${g.lowHpBonus*100}%`],
    reprieve:[`Parry heals ${g.parryHeal} HP`,`招架回复 ${g.parryHeal} HP`,`招架回復 ${g.parryHeal} HP`],
    quake:[`Pound radius ×${g.poundRadius}`,`重击半径 ×${g.poundRadius}`,`重擊半徑 ×${g.poundRadius}`],
    focus:[`Ranged damage +${g.rangedBonus*100}%`,`远程伤害 +${g.rangedBonus*100}%`,`遠程傷害 +${g.rangedBonus*100}%`],
    tempo:[`Recovery ×${g.recoveryScale}`,`后摇 ×${g.recoveryScale}`,`後搖 ×${g.recoveryScale}`],
    bark:[`Incoming damage −${g.armorReduction*100}%`,`承受伤害 −${g.armorReduction*100}%`,`承受傷害 −${g.armorReduction*100}%`],
  };
  return local(...effects[id]);
}
export function combatHud(c?: CombatHud): string {
  if(!c)return '';
  return `<button class="btn" data-action="swap" aria-label="${local('Switch weapon', '切换武器', '切換武器')}">V ⇄ ${t(`weapon.${c.loadout[c.active]}`)}</button>
    <span>${SCHOOLS.map(s=>`${t(`school.${s}`)} ${c.scrolls[s]}`).join(' / ')}</span>
    ${c.cooldowns.map((ms,i)=>`<span>${t(`combat.skill${i+1}`)} ${ms>0?`${(ms/1000).toFixed(1)}s`:t('combat.ready')}</span>`).join('')}`;
}
