// © 2026 Hublot_Cheung · Complete original trilingual exploration copy.
import type { Dict, Lang } from './index';
const copy: Record<string, [string, string, string]> = {
  'map.title': ['THE LANTERN ATLAS', '灯网探索地图', '燈網探索地圖'],
  'map.kicker': ['FIELD CARTOGRAPHY / 03', '荒原测绘 / 03', '荒原測繪 / 03'],
  'map.hint': ['Follow the light into uncharted layers. Markers appear only in visited regions.', '沿着微光探索未知层级。仅在已到访区域显示标记。', '沿著微光探索未知層級。僅在已到訪區域顯示標記。'],
  'map.explored': ['CHAPTER EXPLORED', '本章探索度', '本章探索度'],
  'map.total': ['World explored · {n}%', '世界探索度 · {n}%', '世界探索度 · {n}%'],
  'map.saved': ['Exploration saved · Q opens map · Tab opens journal', '探索已保存 · Q 地图 · Tab 手记', '探索已儲存 · Q 地圖 · Tab 手記'],
  'map.pan': ['Scrollable map; use arrow keys to pan', '可滚动地图；用方向键平移', '可捲動地圖；用方向鍵平移'],
  'map.zoomIn': ['Zoom in', '放大', '放大'],
  'map.zoomOut': ['Zoom out', '缩小', '縮小'],
  'map.memory': ['Memory resonance', '记忆共鸣', '記憶共鳴'],
  'map.relic': ['Relay vault', '中继密室', '中繼密室'],
  'map.checkpoint': ['Lantern checkpoint', '灯火存档点', '燈火存檔點'],
  'map.boss': ['Warden', '守卫', '守衛'],
  'map.goal': ['Beacon', '信标', '信標'],
  'map.movingH': ['Moving crossing', '移动渡桥', '移動渡橋'],
  'map.movingV': ['Lift', '升降平台', '升降平台'],
  'map.recovered': ['Recovered', '已完成', '已完成'],
  'collect.resonate': ['Hold E / north button · resonate {n}%', '按住 E / 手柄上侧面键 · 共鸣 {n}%', '按住 E / 手把上側面鍵 · 共鳴 {n}%'],
  'collect.switch': ['E / north button · relay sequence Ⅰ → Ⅱ → Ⅲ · next {n}', 'E / 手柄上侧面键 · 顺序 Ⅰ → Ⅱ → Ⅲ · 下一枚 {n}', 'E / 手把上側面鍵 · 順序 Ⅰ → Ⅱ → Ⅲ · 下一枚 {n}'],
  'collect.locked': ['Find the three numbered relays below.', '寻找下方三枚带编号的中继机关。', '尋找下方三枚帶編號的中繼機關。'],
  'collect.unlocked': ['Relay restored · climb to recover the relic.', '中继已修复 · 登上支线高台回收遗物。', '中繼已修復 · 登上支線高台回收遺物。'],
  'collect.sealDrop': ['An Accord seal has fallen. Return to the warden and recover it.', '协议印记已掉落。回到守卫倒下的位置回收。', '協議印記已掉落。回到守衛倒下的位置回收。'],
  'collect.seal': ['E / north button · recover Accord seal', 'E / 手柄上侧面键 · 回收协议印记', 'E / 手把上側面鍵 · 回收協議印記'],
  'collect.sealFound': ['Accord seal recovered · the beacon awaits.', '协议印记已回收 · 前往信标。', '協議印記已回收 · 前往信標。'],
  'controls.pound': ['Crouch / low shot', '下蹲 / 低位射击', '下蹲 / 低位射擊'],
  'controls.hint': ['← → / A D move · Space jump · Shift run · ↓ crouch · J / C shoot · E interact · Q map · Tab journal · Esc pause', '← → / A D 移动 · 空格跳跃 · Shift 奔跑 · ↓ 下蹲 · J / C 射击 · E 互动 · Q 地图 · Tab 手记 · Esc 暂停', '← → / A D 移動 · 空白鍵跳躍 · Shift 奔跑 · ↓ 下蹲 · J / C 射擊 · E 互動 · Q 地圖 · Tab 手記 · Esc 暫停'],
  'power.ammo': ['EMBER ∞', '焰弹 ∞', '焰彈 ∞'],
  'power.attackFound': ['Ember core acquired · unlimited shots · crouch to aim low', '焰芯已获得 · 无限焰弹 · 下蹲可低位瞄准', '焰芯已獲得 · 無限焰彈 · 下蹲可低位瞄準'],
  'codex.attack.name': ['Ember core', '焰芯', '焰芯'],
  'codex.attack.body': ['24% drop chance from defeated creatures. Grants unlimited shots until death or chapter change. Crouch to hit short enemies.', '击败怪物有 24% 概率掉落。获得无限焰弹，死亡或切换章节后失去。下蹲可击中矮小敌人。', '擊敗怪物有 24% 機率掉落。獲得無限焰彈，死亡或切換章節後失去。下蹲可擊中矮小敵人。'],
  'codex.memory.body': ['A voice suspended in a hidden alcove. Find a resting ledge and hold E / north button to resonate without moving away.', '藏在隐蔽角落的回声。找到落脚平台，按住 E / 手柄上侧面键持续共鸣，中途离开会重置。', '藏在隱蔽角落的回聲。找到落腳平台，按住 E / 手把上側面鍵持續共鳴，中途離開會重置。'],
  'codex.relic.body': ['A salvaged relay mechanism. Follow the numbered switches Ⅰ → Ⅱ → Ⅲ on an optional climbing route to release it. A wrong switch resets the sequence.', '回收的中继装置。沿可选攀爬支线依次激活 Ⅰ → Ⅱ → Ⅲ，解锁后拾取；顺序错误会重置。', '回收的中繼裝置。沿可選攀爬支線依次啟動 Ⅰ → Ⅱ → Ⅲ，解鎖後拾取；順序錯誤會重置。'],
  'about.body.1': ['CINDERWAKE is an original pixel-art wasteland adventure by Hublot_Cheung. Auren carries the last ember across four settlements to restore the Lantern Accord.', '《烬醒》是 Hublot_Cheung 的原创废土像素冒险。余晖携最后的火种穿越四个聚落，重建灯网协议。', '《燼醒》是 Hublot_Cheung 的原創廢土像素冒險。餘暉攜最後的火種穿越四個聚落，重建燈網協議。'],
  'about.body.2': ['Original characters, chapter ecosystems, articulated wardens, hidden memories and relay puzzles. Pixel art and distinct chapter scores are created procedurally at runtime.', '原创角色、章节生态、守卫动作、隐藏记忆与中继谜题。像素美术与各章独立主题配乐均在运行时生成。', '原創角色、章節生態、守衛動作、隱藏記憶與中繼謎題。像素美術與各章獨立主題配樂均在執行時生成。'],
  'footer.disclaimer': ['An original work by Hublot_Cheung · non-commercial study and collaboration.', 'Hublot_Cheung 原创作品 · 仅供非商业学习交流与共同开发。', 'Hublot_Cheung 原創作品 · 僅供非商業學習交流與共同開發。'],
};
export function applyExploration(dicts: Record<Lang, Dict>): void {
  (['en', 'zh-CN', 'zh-TW'] as Lang[]).forEach((lang, i) => {
    for (const [key, values] of Object.entries(copy)) dicts[lang][key] = values[i];
    delete dicts[lang]['about.noNintendo'];
    dicts[lang]['controls.gamepad'] += [
      ' Down: crouch. North face button: interact. Open the Atlas from the pause menu.',
      ' 方向下：下蹲。上侧面键：互动。暂停菜单可打开地图。',
      ' 方向下：下蹲。上側面鍵：互動。暫停選單可開啟地圖。',
    ][i];
  });
}
