// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Dict, Lang } from './index';
const rows: Record<string, [string, string, string]> = {
  'run.title': ['Seeded expedition', '种子远征', '種子遠征'],
  'run.sub': ['A new route. A seed to share.', '新的路线，共享同一种子。', '新的路線，共享同一種子。'],
  'run.seed': ['World seed', '世界种子', '世界種子'],
  'run.hint': ['The same seed and chapter reproduce the same rooms. Leave blank for a new seed.',
    '相同种子与章节会生成相同房间。留空可创建新种子。', '相同種子與章節會生成相同房間。留空可建立新種子。'],
  'run.chapter': ['Starting chapter', '起始章节', '起始章節'],
  'run.cell': ['Ember cell', '灯烬等级', '燈燼等級'],
  'run.cellHint': ['0–4: stronger enemies, fewer healing points. Cell 2 adds boss projectiles; 3 adds dual-affix elites; 4 removes map healing. Your choice is saved with the run.',
    '0–4：敌人更强、治疗点更少。2级增加首领弹幕，3级出现双词缀精英，4级移除地图治疗。等级随本次远征保存。',
    '0–4：敵人更強、治療點更少。2級增加首領彈幕，3級出現雙詞綴精英，4級移除地圖治療。等級隨本次遠征儲存。'],
  'run.start': ['Begin expedition', '开始远征', '開始遠征'],
  'run.copy': ['Copy seed link', '复制种子链接', '複製種子連結'],
  'run.copied': ['Seed link copied', '种子链接已复制', '種子連結已複製'],
  'run.copyFailed': ['Copy unavailable. Select the seed shown above.', '无法复制，请选择上方种子文本。', '無法複製，請選擇上方種子文字。'],
  'run.fallback': ['A verified fallback route is active.', '已启用经过验证的保底路线。', '已啟用經過驗證的保底路線。'],
  'run.weapon': ['Weapon cache: {weapon}', '武器补给：{weapon}', '武器補給：{weapon}'],
};
export function applyRun(dicts: Record<Lang, Dict>): void {
  for (const [key, values] of Object.entries(rows)) {
    dicts.en[key] = values[0]; dicts['zh-CN'][key] = values[1]; dicts['zh-TW'][key] = values[2];
  }
}
