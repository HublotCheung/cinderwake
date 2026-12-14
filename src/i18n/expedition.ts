// © 2026 Hublot_Cheung · English / 简体中文 / 繁體中文. Non-commercial only.
import type { Dict, Lang } from './index';
const copy: Record<string, [string,string,string]> = {
  'controls.drop': ['Drop through platform', '向下穿过平台', '向下穿過平臺'],
  'controls.hint': ['← → / A D move · Space jump · S / ↓ + Space drop through platform · Shift run · ↓ crouch · J / C shoot · E interact · Q map · Tab journal · Esc pause', '← → / A D 移动 · 空格跳跃 · S / ↓ + 空格下跳平台 · Shift 奔跑 · ↓ 下蹲 · J / C 射击 · E 互动 · Q 地图 · Tab 手记 · Esc 暂停', '← → / A D 移動 · 空白鍵跳躍 · S / ↓ + 空白鍵下跳平臺 · Shift 奔跑 · ↓ 蹲下 · J / C 射擊 · E 互動 · Q 地圖 · Tab 手記 · Esc 暫停'],
  'touch.title': ['TOUCH LAYOUT', '触屏布局', '觸控配置'],
  'touch.hint': ['Adjust each control independently. Positions use the control area shown below; your layout is saved on this device. Joystick down crouches; down + Jump drops through a platform. Hold » to run.', '可分别调整每个控件，位置对应下方操作区预览，设置保存在本机。摇杆下推为下蹲，下推 + 跳跃可下跳平台，按住 » 奔跑。', '可分別調整每個控件，位置對應下方操作區預覽，設定儲存在本機。搖桿下推為蹲下，下推 + 跳躍可下跳平臺，按住 » 奔跑。'],
  'touch.mode': ['Touch controls', '触屏控制', '觸控操作'],
  'touch.auto': ['Automatic', '自动', '自動'], 'touch.on': ['Always on','始终显示','持續顯示'], 'touch.off': ['Off','关闭','關閉'],
  'touch.stick': ['Joystick','摇杆','搖桿'], 'touch.jump': ['Jump','跳跃','跳躍'],
  'touch.attack': ['Attack','攻击','攻擊'], 'touch.interact': ['Use','交互','互動'], 'touch.run': ['Run','奔跑','奔跑'],
  'touch.size': ['Diameter','直径','直徑'], 'touch.x': ['Horizontal','水平位置','水平位置'], 'touch.y': ['Vertical','垂直位置','垂直位置'],
  'touch.reset': ['Reset touch layout','重置触屏布局','重設觸控配置'], 'touch.preview': ['Control area preview','操作区预览','操作區預覽'],
  'common.bestPlayed': ['Keyboard · gamepad · touch', '键盘 · 手柄 · 触屏', '鍵盤 · 手把 · 觸控'],
  'area.main': ['Surface route','地表路线','地表路線'],
  'area.upper': ['Upper sanctuary','上层秘境','上層秘境'],
  'area.depths': ['Buried archive','地下档案库','地下檔案庫'],
  'area.0.upper': ['The Chimney Gardens','烟囱花园','煙囪花園'],
  'area.0.depths': ['The Sleeping Foundry','沉眠铸造厂','沉眠鑄造廠'],
  'area.1.upper': ['The Signal Belfry','信号钟楼','訊號鐘樓'],
  'area.1.depths': ['The Lost Platforms','失落站台','失落月台'],
  'area.2.upper': ['The Canopy Wells','树冠之井','樹冠之井'],
  'area.2.depths': ['The Root Reservoir','根系蓄水池','根系蓄水池'],
  'area.3.upper': ['The Open Observatory','开放观测台','開放觀測臺'],
  'area.3.depths': ['The First Assembly','最初议事厅','最初議事廳'],
  'area.enter': ['Use E / Y / ◇ · {name}', 'E / Y / ◇ 进入 · {name}', 'E / Y / ◇ 進入 · {name}'],
  'area.arrived': ['{name} · passages return to the same chapter', '{name} · 通道可返回本章其他场景', '{name} · 通道可返回本章其他場景'],
  'map.overview': ['CHAPTER CONNECTIONS','章节区域连接','章節區域連接'],
  'map.detail': ['TERRAIN & PASSAGES','地形与通道','地形與通道'],
  'map.survey': ['GUARDIANS & MECHANISMS','守卫与机关','守衛與機關'],
  'map.hint': ['Choose a region. Zoom out for connections, in for terrain, guardians and vault mechanisms. Drag/scroll to pan.', '选择区域：缩小查看连接，放大查看地形、守卫与宝库机关。拖动或滚动平移。', '選擇區域：縮小查看連接，放大查看地形、守衛與寶庫機關。拖曳或捲動平移。'],
  'map.memory': ['Echo guardian','回声守卫','回聲守衛'], 'map.passage': ['Passage','通道','通道'],
  'collect.switch': ['E / Y / ◇ · tune the next lantern in the flowing trail', 'E / Y / ◇ · 调谐流光指向的下一盏灯', 'E / Y / ◇ · 調諧流光指向的下一盞燈'],
  'collect.locked': ['Follow the drifting motes. Tune all three lanterns to open this reliquary.', '跟随漂浮光点，调谐三盏灯以开启遗物匣。', '跟隨漂浮光點，調諧三盞燈以開啟遺物匣。'],
  'collect.relic': ['Hold E / Y / ◇ to restore · {n}%', '按住 E / Y / ◇ 修复 · {n}%', '按住 E / Y / ◇ 修復 · {n}%'],
  'collect.fragment': ['Echo recovered · {n}/3 pieces of this memory', '回声已找回 · 这份记忆已收集 {n}/3', '回聲已找回 · 這份記憶已收集 {n}/3'],
  'collect.restored': ['Memory restored · {name}', '完整记忆已复原 · {name}', '完整記憶已復原 · {name}'],
  'collect.pieces': ['{n}/3 echoes · one guardian in each region', '{n}/3 残片 · 每个区域各有一名守卫', '{n}/3 殘片 · 每個區域各有一名守衛'],
  'journal.fragment': ['Memory echo','记忆回声','記憶回聲'],
  'codex.memory.name': ['Restored memory','复原的记忆','復原的記憶'],
  'codex.relic.body': ['A salvaged mechanism in an upper sanctuary or buried archive. Follow the light to tune three lanterns in order, then hold Use beside the relic to restore it. A wrong lantern resets the sequence.', '上层秘境或地下档案库中的旧装置。沿流光依次调谐三盏灯，再在遗物旁按住交互完成修复。灯具顺序错误会重置。', '上層秘境或地下檔案庫中的舊裝置。沿流光依次調諧三盞燈，再在遺物旁按住互動完成修復。燈具順序錯誤會重設。'],
  'codex.memory.body': ['Each memory is split among three echo guardians: surface, upper sanctuary and buried archive. Defeat them and recover their echoes to reconstruct the object and its voice.', '每份记忆被分在地表、上层秘境和地下档案库的三名回声守卫身上。击败它们并拾取残片，复原物品与它的故事。', '每份記憶被分在地表、上層秘境和地下檔案庫的三名回聲守衛身上。擊敗牠們並拾取殘片，復原物品與它的故事。'],
  'codex.guardian.name': ['Echo guardian','回声守卫','回聲守衛'],
  'codex.guardian.body': ['A crowned keeper bound to one memory. Three hits break its shell. It gathers light before a short lunge; jump over it or fire from a safe ledge. Its echo waits where it first appeared.', '与一份记忆绑定的冠冕守卫。三次命中可破坏外壳。它会聚光后短距冲刺，可跳过或从安全平台射击。残片会留在它最初出现的位置。', '與一份記憶綁定的冠冕守衛。三次命中可破壞外殼。牠會聚光後短距衝刺，可跳過或從安全平臺射擊。殘片會留在牠最初出現的位置。'],
  'achievement.scavenger.body': ['Recover 180 distinct placed ember shards.', '找回 180 枚不同位置的余烬碎片。', '找回 180 枚不同位置的餘燼碎片。'],
  'achievement.hunter.body': ['Defeat 150 creatures.', '击败 150 只怪物。', '擊敗 150 隻怪物。'],
  'achievement.spark.body': ['Defeat 20 creatures while crouching with the ember ability.', '拥有余烬能力时，下蹲击败 20 只怪物。', '擁有餘燼能力時，蹲下擊敗 20 隻怪物。'],
  'achievement.aegis.body': ['Defeat 20 creatures during lantern aegis.', '灯火护佑期间击败 20 只怪物。', '燈火護佑期間擊敗 20 隻怪物。'],
  'achievement.relay.body': ['Recover all four warden seals.', '亲手收集四位看守的协作印记。', '親手收集四位看守的協作印記。'],
  'achievement.unbroken.body': ['Clear a chapter without taking damage or dying.', '不受伤且不死亡通关一个章节。', '不受傷且不死亡通關一個章節。'],
};
const names: [string,string,string][] = [
  ['Night-shift warmth','夜班的温暖','夜班的溫暖'],['Radiator sunrise','暖气上的日出','暖氣上的日出'],['The last shift log','最后的交班记录','最後的交班記錄'],
  ['Unsent arrival','未寄出的抵达','未寄出的抵達'],['A reserved seat','留给你的座位','留給你的座位'],['Emergency lullaby','紧急频道的摇篮曲','緊急頻道的搖籃曲'],
  ['The first filter','第一座滤水器','第一座濾水器'],['Roots remain','留下树根','留下樹根'],['A seed catalogue','种子目录','種子目錄'],
  ['A tower without a throne','没有王座的尖塔','沒有王座的尖塔'],['Ordinary signatures','普通人的签名','普通人的簽名'],['A shared ember','分享的余烬','分享的餘燼'],
];
const challenges: [string,[string,string,string],[string,string,string]][] = [
  ['echo-hunter',['Keepers of the past','往昔守望者','往昔守望者'],['Defeat 18 distinct echo guardians.','击败 18 名不同的回声守卫。','擊敗 18 名不同的回聲守衛。']],
  ['echo-master',['Every voice returns','回声归来','回聲歸來'],['Recover all 36 memory echoes.','收集全部 36 枚记忆残片。','收集全部 36 枚記憶殘片。']],
  ['wayfarer',['Above and below','天地之间','天地之間'],['Visit all 12 chapter regions.','到访全部 12 个章节区域。','到訪全部 12 個章節區域。']],
  ['cartographer',['A world remembered','荒原测绘师','荒原測繪師'],['Survey at least 80% of all traversable map regions.','探索全部地图可达区域的 80%。','探索全部地圖可達區域的 80%。']],
  ['untouched',['Quiet mastery','无伤协定','無傷協定'],['Defeat all four wardens without taking damage during each fight.','四位看守的战斗分别全程无伤完成。','四位看守的戰鬥分別全程無傷完成。']],
  ['courier',['Before the embers fade','余温尚在','餘溫尚在'],['Clear three distinct chapters within 6 minutes each, without dying.','在 6 分钟内无死亡通关三个不同章节。','在 6 分鐘內無死亡通關三個不同章節。']],
  ['full-accord',['Nothing left behind','一个也不落下','一個也不落下'],['Restore all 12 memories, recover 8 relics and 4 seals, and visit every region.','复原 12 份记忆，找回 8 件遗物与 4 枚印记，并到访所有区域。','復原 12 份記憶，找回 8 件遺物與 4 枚印記，並到訪所有區域。']],
];
export function applyExpedition(dicts: Record<Lang,Dict>): void {
  (['en','zh-CN','zh-TW'] as Lang[]).forEach((lang,i)=>dicts[lang]['controls.gamepad'] += [
    ' Down + Jump: drop through a platform.',
    ' 方向下 + 跳跃：向下穿过平台。',
    ' 方向下 + 跳躍：向下穿過平臺。',
  ][i]);
  names.forEach((v,i) => copy[`memory.${i}.name`] = v);
  challenges.forEach(([id,name,body]) => {copy[`achievement.${id}.name`]=name;copy[`achievement.${id}.body`]=body;});
  for(const [key,values] of Object.entries(copy)) (['en','zh-CN','zh-TW'] as Lang[]).forEach((lang,i)=>dicts[lang][key]=values[i]);
}
