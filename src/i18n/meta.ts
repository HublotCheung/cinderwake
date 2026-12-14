// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Dict, Lang } from './index';
const rows: Record<string, [string, string, string]> = {
  'furnace.title': ['The lantern furnace', '灯炉', '燈爐'],
  'furnace.kicker': ['Carry a little light forward', '留下一点光，继续前行', '留下一點光，繼續前行'],
  'furnace.ember': ['Permanent embers', '永久余烬', '永久餘燼'],
  'furnace.hint': ['Weapon unlocks expand future expedition caches. Find a weapon during a run to equip it. Your current damage does not increase.',
    '武器解锁只扩充远征补给箱的掉落池，局内找到后才能装备，不直接提高伤害。', '武器解鎖只擴充遠征補給箱的掉落池，局內找到後才能裝備，不直接提高傷害。'],
  'furnace.weapons': ['Weapon drop pool', '武器掉落池', '武器掉落池'],
  'furnace.runes': ['Permanent runes', '永久符文', '永久符文'],
  'furnace.owned': ['Unlocked', '已解锁', '已解鎖'],
  'furnace.flask': ['Resting flask', '休息药瓶', '休息藥瓶'],
  'furnace.flaskHint': ['Each level restores two more health at expedition lanterns. Campaign checkpoints still fully heal.',
    '每级让远征灯盏额外恢复两点生命。固定战役检查点仍会回满。', '每級讓遠征燈盞額外恢復兩點生命。固定戰役檢查點仍會回滿。'],
  'furnace.upgrade': ['Improve flask', '升级药瓶', '升級藥瓶'],
  'furnace.failed': ['Not enough embers, or this upgrade is unavailable.', '余烬不足或无法继续升级。', '餘燼不足或無法繼續升級。'],
  'rune.vine': ['Vine · climb marked walls', '藤蔓 · 攀爬标记墙面', '藤蔓 · 攀爬標記牆面'],
  'rune.ram': ['Ram · roll through fragile walls', '冲撞 · 翻滚击碎脆墙', '衝撞 · 翻滾擊碎脆牆'],
  'rune.hint': ['Rune routes are optional. The main route always remains open.', '符文路线均为可选区域，主路线始终可通行。', '符文路線均為可選區域，主路線始終可通行。'],
  'rune.vineUse': ['Hold Jump beside the vine to climb', '贴近藤蔓，按住跳跃攀爬', '貼近藤蔓，按住跳躍攀爬'],
  'rune.ramUse': ['Roll into the cracked wall', '向裂纹墙翻滚冲撞', '向裂紋牆翻滾衝撞'],
  'rune.vineLocked': ['Optional route · unlock Vine at the furnace', '可选支路 · 在灯炉解锁藤蔓符文', '可選支路 · 在燈爐解鎖藤蔓符文'],
  'rune.ramLocked': ['Optional cache · unlock Ram at the furnace', '可选宝箱 · 在灯炉解锁冲撞符文', '可選寶箱 · 在燈爐解鎖衝撞符文'],
  'settlement.title': ['Embers return to the furnace', '余烬归炉', '餘燼歸爐'],
  'settlement.kicker': ['This expedition has ended', '本次远征已结束', '本次遠征已結束'],
  'settlement.victory': ['The final lantern is awake', '最后的灯盏已苏醒', '最後的燈盞已甦醒'],
  'settlement.kills': ['Enemies defeated', '击杀敌人', '擊殺敵人'],
  'settlement.retained': ['Your embers, runes, unlock pool, collection and achievements remain.',
    '余烬、符文、解锁池、收藏与成就永久保留。', '餘燼、符文、解鎖池、收藏與成就永久保留。'],
  'settlement.lost': ['The next run starts with a fresh build. Scrolls, mutations, found weapons and temporary powers are left behind.',
    '下一局重新构筑，卷轴、变异、局内武器与临时能力不保留。', '下一局重新構築，卷軸、變異、局內武器與臨時能力不保留。'],
  'run.resume': ['Resume saved expedition', '继续已保存的远征', '繼續已儲存的遠征'],
  'run.persistence': ['Expeditions save automatically. Death ends the run and banks embers; restarting or beginning a new run discards its unbanked build. Campaign checkpoints respawn normally.',
    '远征自动保存；死亡结算余烬并结束本局，重新开始会放弃未结算的构筑。固定战役仍在检查点复活。',
    '遠征自動儲存；死亡結算餘燼並結束本局，重新開始會放棄未結算的構築。固定戰役仍在檢查點復活。'],
};
export function applyMeta(dicts: Record<Lang, Dict>): void {
  for (const [key, values] of Object.entries(rows)) {
    dicts.en[key] = values[0]; dicts['zh-CN'][key] = values[1]; dicts['zh-TW'][key] = values[2];
  }
}
