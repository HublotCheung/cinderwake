// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Dict, Lang } from './index';
const rows: Record<string, [string, string, string]> = {
  'run.title': ['Seeded expedition', '种子远征', '種子遠征'],
  'run.sub': ['Scrolls, branches, flasks and permanent embers.', '卷轴、支线、药瓶与永久余烬。', '卷軸、支線、藥瓶與永久餘燼。'],
  'run.seed': ['World seed', '世界种子', '世界種子'],
  'run.hint': ['The same seed and chapter reproduce the same rooms. Leave blank for a new seed.',
    '相同种子与章节会生成相同房间。留空可创建新种子。', '相同種子與章節會生成相同房間。留空可建立新種子。'],
  'run.chapter': ['Starting chapter', '起始章节', '起始章節'],
  'run.cell': ['Ember cell', '灯烬等级', '燈燼等級'],
  'run.cellHint': ['0–4: stronger enemies, fewer healing points. Cell 2 adds boss projectiles; 3 adds dual-affix elites; 4 removes map healing. Your choice is saved with the run.',
    '0–4：敌人更强、治疗点更少。2级增加首领弹幕，3级出现双词缀精英，4级移除地图治疗。等级随本次远征保存。',
    '0–4：敵人更強、治療點更少。2級增加首領彈幕，3級出現雙詞綴精英，4級移除地圖治療。等級隨本次遠征儲存。'],
  'run.start': ['Begin expedition', '开始远征', '開始遠征'],
  'curse.wonShards': ['Curse lifted: 8 shards + {scrolls} scrolls. All weapons already carried.',
    '诅咒解除：8 碎片 + {scrolls} 卷轴。已持有全部武器。', '詛咒解除：8 碎片 + {scrolls} 卷軸。已持有全部武器。'],
  'curse.offer': ['Interact: accept the curse\nDefeat {kills} foes in {seconds}s. One hit kills.\nReward: new weapon (or 8 shards) + 2 scrolls.',
    '互动键：接受诅咒\n{seconds}秒内击败{kills}名敌人，受击即死。\n奖励：新武器（或8碎片）+ 2张卷轴。',
    '互動鍵：接受詛咒\n{seconds}秒內擊敗{kills}名敵人，受擊即死。\n獎勵：新武器（或8碎片）+ 2張卷軸。'],
  'curse.started': ['Crouch + fire at the low crawlers, or use skills. Any unblocked hit is fatal; timeout forfeits the reward.',
    '蹲下射击低矮爬行者，或使用技能。未抵挡的伤害致死，超时失去奖励。', '蹲下射擊低矮爬行者，或使用技能。未抵擋的傷害致死，逾時失去獎勵。'],
  'curse.active': ['CURSED · {kills}/{goal} · {seconds}s', '诅咒 · {kills}/{goal} · {seconds}秒', '詛咒 · {kills}/{goal} · {seconds}秒'],
  'curse.won': ['Curse lifted: {weapon} + {scrolls} scrolls. Equip at pause.',
    '诅咒解除：{weapon} + {scrolls}张卷轴。暂停后装备。', '詛咒解除：{weapon} + {scrolls}張卷軸。暫停後裝備。'],
  'curse.failed': ['Curse expired. Reward forfeited.', '诅咒已结束，奖励作废。', '詛咒已結束，獎勵作廢。'],
  'run.copy': ['Copy seed link', '复制种子链接', '複製種子連結'],
  'run.copied': ['Seed link copied', '种子链接已复制', '種子連結已複製'],
  'run.copyFailed': ['Copy unavailable. Select the seed shown above.', '无法复制，请选择上方种子文本。', '無法複製，請選擇上方種子文字。'],
  'run.fallback': ['A verified fallback route is active.', '已启用经过验证的保底路线。', '已啟用經過驗證的保底路線。'],
  'run.weapon': ['Weapon cache: {weapon}', '武器补给：{weapon}', '武器補給：{weapon}'],
  'run.salvaged': ['Owned equipment salvaged: +3 extra shards.', '已有装备回收：额外 +3 碎片。', '已有裝備回收：額外 +3 碎片。'],
};
export function applyRun(dicts: Record<Lang, Dict>): void {
  for (const [key, values] of Object.entries(rows)) {
    dicts.en[key] = values[0]; dicts['zh-CN'][key] = values[1]; dicts['zh-TW'][key] = values[2];
  }
}
