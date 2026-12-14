// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Dict, Lang } from './index';
const rows: Record<string, [string,string,string]> = {
  'settings.autoHit':['Auto-hit aim assist','辅助攻击瞄准','輔助攻擊瞄準'],
  'settings.autoHitHint':['When you attack, face the nearest visible enemy in range. Off by default; works with touch, keyboard and controller.',
    '攻击时自动朝向范围内最近的可见敌人。默认关闭，支持触控、键盘和手柄。',
    '攻擊時自動朝向範圍內最近的可見敵人。預設關閉，支援觸控、鍵盤和手把。'],
  'combat.title':['Equipment & mutations','装备与变异','裝備與變異'],
  'combat.hint':['Attack: J / C · Skills: U / I, LT / RT · Select your active weapon below.',
    '攻击：J / C · 技能：U / I、LT / RT · 在下方选择当前武器。',
    '攻擊：J / C · 技能：U / I、LT / RT · 在下方選擇當前武器。'],
  'combat.primary':['Melee','近战','近戰'],
  'combat.secondary':['Ranged','远程','遠程'],
  'combat.skill1':['Skill I','技能一','技能一'],
  'combat.skill2':['Skill II','技能二','技能二'],
  'combat.charm':['Lantern charm','灯盏护符','燈盞護符'],
  'combat.none':['Unequip','卸下','卸下'],
  'combat.active':['Active','当前使用','目前使用'],
  'combat.ready':['Ready','就绪','就緒'],
  'combat.scroll':['Scroll recovered — choose a school in Equipment.','已获得卷轴——在装备中选择系别。','已獲得卷軸——在裝備中選擇系別。'],
  'combat.unspent':['Unspent scrolls','未分配卷轴','未分配卷軸'],
  'combat.mutations':['Three mutation slots · Requires 2 scrolls in its school.','三个变异槽 · 需要对应系别投入 2 个卷轴。','三個變異槽 · 需要對應系別投入 2 個卷軸。'],
  'school.ember':['Ember','灼','灼'],
  'school.echo':['Echo','回声','回聲'],
  'school.bulwark':['Bulwark','磐','磐'],
  'weapon.cinderblade':['Cinderblade','烬刃','燼刃'],
  'weapon.maul':['Bell maul','钟锤','鐘錘'],
  'weapon.thorn':['Rot thorn','蚀棘','蝕棘'],
  'weapon.emberwand':['Ember wand','灼杖','灼杖'],
  'weapon.frostbow':['Frost bow','霜弓','霜弓'],
  'weapon.rotorb':['Rot orb','蚀珠','蝕珠'],
  'weapon.flare':['Flare burst','烈焰迸发','烈焰迸發'],
  'weapon.nova':['Frost nova','霜环','霜環'],
  'mutation.desperation':['Desperation · +35% damage below half HP','背水 · 半血以下伤害 +35%','背水 · 半血以下傷害 +35%'],
  'mutation.reprieve':['Reprieve · Parry restores 1 HP','喘息 · 招架回复 1 点生命','喘息 · 招架回復 1 點生命'],
  'mutation.quake':['Quake · Pound radius +50%','震荡 · 下砸范围 +50%','震盪 · 下砸範圍 +50%'],
  'mutation.focus':['Focus · Ranged damage +20%','凝神 · 远程伤害 +20%','凝神 · 遠程傷害 +20%'],
  'mutation.tempo':['Tempo · Recovery time −20%','节拍 · 收招时间 −20%','節拍 · 收招時間 −20%'],
  'mutation.bark':['Bark · Incoming damage −25%','树皮 · 受到伤害 −25%','樹皮 · 受到傷害 −25%'],
  'touch.skill1':['Skill I','技能一','技能一'],
  'touch.skill2':['Skill II','技能二','技能二'],
};
export function applyCombat(dicts: Record<Lang,Dict>): void {
  for(const [key,text] of Object.entries(rows)) {
    dicts.en[key]=text[0];dicts['zh-CN'][key]=text[1];dicts['zh-TW'][key]=text[2];
  }
}
