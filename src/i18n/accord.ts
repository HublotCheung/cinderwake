// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Dict, Lang } from './index';

// Every entry is deliberately authored in English, Simplified and Traditional Chinese.
const copy: Record<string, [string, string, string]> = {
  'route.title': ['Expedition route', '远征路线', '遠征路線'],
  'route.hint': ['Follow the route from departure to the next lantern. Upper and depths branches are optional detours.', '沿路线从启程走到下一盏灯。上层与深层支线为可选绕行。', '沿路線從啟程走到下一盞燈。上層與深層支線為可選繞行。'],
  'route.entry': ['Departure', '启程', '啟程'],
  'route.combat': ['Patrol', '巡逻', '巡邏'],
  'route.platforming': ['Gantry', '栈桥', '棧橋'],
  'route.reward': ['Supplies', '补给', '補給'],
  'route.shop': ['Field forge', '现场熔炉', '現場熔爐'],
  'route.rest': ['Rest', '休整', '休整'],
  'route.boss': ['Warden', '守望者', '守望者'],
  'route.exit': ['Next lantern', '下一盏灯', '下一盞燈'],
  'route.current': ['You are here', '当前位置', '目前位置'],
  'route.visited': ['Reached', '已到访', '已到訪'],
  'route.ahead': ['Ahead', '未到访', '未到訪'],
  'route.branchUpper': ['Upper branch · optional', '上层支线 · 可选', '上層支線 · 可選'],
  'route.branchDepths': ['Depths branch · optional', '深层支线 · 可选', '深層支線 · 可選'],
  'dock.build': ['Build', '构筑', '構築'],
  'dock.flask': ['Flask', '药瓶', '藥瓶'],
  'dock.loadout': ['Weapons, skills and status', '武器、技能与状态', '武器、技能與狀態'],
  'title.journey': ['Choose your journey', '选择你的旅途', '選擇你的旅途'],
  'title.information': ['Game information', '游戏信息', '遊戲資訊'],
  'title.keyboard': ['Keyboard', '键盘', '鍵盤'],
  'title.touch': ['Touch', '触屏', '觸控'],
  'title.controller': ['Controller', '手柄', '手把'],
  'title.touchHint': ['Use the on-screen stick and action buttons. Push down to crouch; down + Jump drops through platforms. Tap ✥ during play to arrange your controls.', '使用屏幕摇杆与动作按钮。摇杆下推可下蹲，下推＋跳跃可下跳平台。游玩中点击 ✥ 可调整按键布局。', '使用螢幕搖桿與動作按鈕。搖桿下推可蹲下，下推＋跳躍可下跳平臺。遊玩中點擊 ✥ 可調整按鍵配置。'],
  'notice.history': ['Recent notices · full details', '最近提示 · 完整说明', '最近提示 · 完整說明'],
  'notice.power.attackFound': ['Ember core · unlimited shots', '焰芯 · 无限焰弹', '焰芯 · 無限焰彈'],
  'notice.power.shieldFound': ['Aegis · invincible 10s', '灯火护佑 · 无敌 10 秒', '燈火護佑 · 無敵 10 秒'],
  'notice.combat.scroll': ['Scroll +1 · allocate in Equipment', '卷轴 +1 · 装备中分配', '卷軸 +1 · 裝備中分配'],
  'hero.name': ['Auren', '余晖', '餘暉'],
  'accord.title': ['THE LANTERN ACCORD', '灯网协议', '燈網協議'],
  'title.eyebrow': ['AUREN · THE LANTERN ACCORD', '余晖 · 灯网协议', '餘暉 · 燈網協議'],
  'title.tagline': ['One ember. Four broken promises.\nCarry warmth, voices and water home. Let the light belong to everyone.', '一枚余烬，四个破碎的约定。\n带回温暖、回声与清水，让灯火属于每一个人。', '一枚餘燼，四個破碎的約定。\n帶回溫暖、回聲與清水，讓燈火屬於每一個人。'],
  'common.bestPlayed': ['Keyboard or standard-mapped gamepad', '支持键盘与标准映射手柄', '支援鍵盤與標準映射手把'],
  'controls.attack': ['Ember shot', '余烬射击', '餘燼射擊'],
  'controls.hint': ['← → / A D move · Space jump · Shift run · ↓ pound · J / C shoot after a drop · Tab journal · Esc pause', '← → / A D 移动 · 空格跳跃 · Shift 奔跑 · ↓ 下砸 · J / C 拾取技能后射击 · Tab 手记 · Esc 暂停', '← → / A D 移動 · 空白鍵跳躍 · Shift 奔跑 · ↓ 下砸 · J / C 拾取技能後射擊 · Tab 手記 · Esc 暫停'],
  'controls.gamepad': ['Xbox / Nintendo / PlayStation · stick or D-pad: move · south: jump · east / RB: run · west / LB: shoot · Start: pause · View / − / Share: journal. Nintendo A confirms menus; B jumps. Press a button to connect.', 'Xbox / 任天堂 / PlayStation：摇杆或方向键移动；下键跳跃、右键 / RB 奔跑、左键 / LB 射击；Start 暂停；View / − / Share 手记。任天堂 A 确认菜单、B 跳跃。按手柄按键连接。', 'Xbox / 任天堂 / PlayStation：搖桿或方向鍵移動；下鍵跳躍、右鍵 / RB 奔跑、左鍵 / LB 射擊；Start 暫停；View / − / Share 手記。任天堂 A 確認選單、B 跳躍。按手把按鍵連接。'],
  'pad.off': ['Keyboard · press a controller button to connect', '键盘 · 按手柄按键连接', '鍵盤 · 按手把按鍵連接'],
  'pad.lost': ['Controller disconnected · game paused', '手柄已断开 · 游戏已暂停', '手把已斷開 · 遊戲已暫停'],
  'pad.xbox': ['Xbox · A jump / B run / X shoot', 'Xbox · A 跳跃 / B 奔跑 / X 射击', 'Xbox · A 跳躍 / B 奔跑 / X 射擊'],
  'pad.nintendo': ['Nintendo · B jump / A run / Y shoot', '任天堂 · B 跳跃 / A 奔跑 / Y 射击', '任天堂 · B 跳躍 / A 奔跑 / Y 射擊'],
  'pad.playstation': ['PlayStation · × jump / ○ run / □ shoot', 'PlayStation · × 跳跃 / ○ 奔跑 / □ 射击', 'PlayStation · × 跳躍 / ○ 奔跑 / □ 射擊'],
  'power.ammo': ['EMBER ∞', '焰弹 ∞', '焰彈 ∞'],
  'power.empty': ['STOMP TO FIND POWERS', '踩踏击败怪物寻找技能', '踩踏擊敗怪物尋找技能'],
  'power.shield': ['AEGIS {n}s', '无敌 {n}秒', '無敵 {n}秒'],
  'power.attackFound': ['Ember core · unlimited shots · J / C or west face button · crouch to aim low', '焰芯 · 无限焰弹 · J / C 或手柄左侧面键射击 · 下蹲低位瞄准', '焰芯 · 無限焰彈 · J / C 或手把左側面鍵射擊 · 下蹲低位瞄準'],
  'power.shieldFound': ['Lantern aegis · invincible for 10 seconds', '灯火护佑 · 无敌持续 10 秒', '燈火護佑 · 無敵持續 10 秒'],
  'journal.title': ['FIELD JOURNAL', '荒原手记', '荒原手記'],
  'journal.sub': ['Keep what the Long Ash tried to erase.', '留住长灰试图抹去的一切。', '留住長灰試圖抹去的一切。'],
  'journal.collection': ['Collection', '收藏', '收藏'],
  'journal.achievements': ['Achievements', '成就', '成就'],
  'journal.codex': ['Codex', '图鉴', '圖鑑'],
  'journal.locked': ['Undiscovered · explore to reveal', '尚未发现 · 探索后解锁', '尚未發現 · 探索後解鎖'],
  'journal.relicFound': ['Relic recovered · added to the field journal', '遗物已回收 · 已写入荒原手记', '遺物已回收 · 已寫入荒原手記'],
  'journal.earned': ['Achievement · {name}', '成就达成 · {name}', '成就達成 · {name}'],
  'journal.memory': ['Memory', '记忆', '記憶'],
  'journal.relic': ['Relic', '遗物', '遺物'],
  'journal.seal': ['Accord seal', '协议印记', '協議印記'],
  'journal.count': ['{n} / {total} recovered', '已收集 {n} / {total}', '已收集 {n} / {total}'],
  'story.intro.2.title': ['Auren, the ember courier', '余晖，送火的人', '餘暉，送火的人'],
  'story.intro.2.body': ['Auren repairs lamps for the settlements beyond the ash.\nInside a dead lantern, a message survives: the Lantern Accord once shared heat, voices and clean water between every town.', '余晖为灰原聚落修补灯盏。\n一盏死灯里残存着讯息：灯网协议曾让所有城镇共享热量、声音与清水。', '餘暉為灰原聚落修補燈盞。\n一盞死燈裡殘存著訊息：燈網協議曾讓所有城鎮共享熱量、聲音與清水。'],
  'story.intro.3.body': ['Four wardens sealed the network to save their own reserves. The towns went dark alone.\nAuren must recover four seals and bring one living ember to the Vigil Spire. A light is a promise to someone beyond it.', '四位看守为保住各自储备封闭了灯网，城镇在孤立中熄灭。\n余晖必须找回四枚印记，把活着的余烬送上守望尖塔。一盏灯，是向远方之人许下的约定。', '四位看守為保住各自儲備封閉了燈網，城鎮在孤立中熄滅。\n餘暉必須找回四枚印記，把活著的餘燼送上守望尖塔。一盞燈，是向遠方之人許下的約定。'],
  'story.outro.1.body': ['The Spire can keep one lamp burning forever, or spend its last ember restarting the entire network.\nAuren opens every relay. The tower goes dark. Across the horizon, a thousand windows answer.', '尖塔可以独留一盏永不熄灭的灯，也可以用最后的余烬重启整张灯网。\n余晖打开所有中继。塔顶暗了下去，地平线却亮起千扇窗。', '尖塔可以獨留一盞永不熄滅的燈，也可以用最後的餘燼重啟整張燈網。\n餘暉打開所有中繼。塔頂暗了下去，地平線卻亮起千扇窗。'],
  'story.outro.2.body': ['Warmth reaches the rail shelters. The marsh runs clear. Voices return along the wire.\nA child sends a new ember uphill. Auren smiles: no one has to be the last light again.', '热量抵达铁路避难所，沼泽流出清水，电线传来久违的声音。\n一个孩子把新的火种送上山。余晖笑了：从此不必有人独自做最后一盏灯。', '熱量抵達鐵路避難所，沼澤流出清水，電線傳來久違的聲音。\n一個孩子把新的火種送上山。餘暉笑了：從此不必有人獨自做最後一盞燈。'],
  'ending.body': ['Auren shared the last ember.\nThe settlements sent a thousand back.\n\nThe Lantern Accord lives in every open door,\nevery repaired wire, every cup of clean water.\n\nWe keep the light by passing it on.', '余晖分出了最后一枚余烬。\n聚落送回了千枚火种。\n\n灯网协议，存在于每扇敞开的门、\n每根修好的电线、每杯干净的水里。\n\n把光传下去，光才会留下来。', '餘暉分出了最後一枚餘燼。\n聚落送回了千枚火種。\n\n燈網協議，存在於每扇敞開的門、\n每根修好的電線、每杯乾淨的水裡。\n\n把光傳下去，光才會留下來。'],
  'toast.boss': ['A seal keeper awakens', '印记看守苏醒', '印記看守甦醒'],
  'toast.sealed': ['Defeat this chapter’s warden to open the relay', '击败本章看守，开启中继', '擊敗本章看守，開啟中繼'],
  'level.4.tip': ['Stomp a warden from above, or spend dropped ember shots. Read its windup before closing in.', '从上方踩踏看守，或使用掉落的焰弹；观察蓄力动作再靠近。', '從上方踩踏看守，或使用掉落的焰彈；觀察蓄力動作再靠近。'],
};

const chapters: [string, string, string][][] = [
  [
    ['I · WARMTH', '第一章 · 温暖', '第一章 · 溫暖'],
    ['Rust-red furnaces still burn while the workers’ homes freeze. Kilnback hoards the heat under its iron shell. Cross the foundry, recover the warmth seal, and reconnect the shelters.', '锈红熔炉仍在燃烧，工人的家却结着冰。炉背兽把热量锁在铁壳之下。穿越铸造厂，取回温暖印记，重新接通避难所。', '鏽紅熔爐仍在燃燒，工人的家卻結著冰。爐背獸把熱量鎖在鐵殼之下。穿越鑄造廠，取回溫暖印記，重新接通避難所。'],
    ['The furnace opens. Warm pipes reach the homes beyond the wall.', '熔炉敞开了，温热的管道终于通往墙外的家。', '熔爐敞開了，溫熱的管道終於通往牆外的家。'],
    ['KILNBACK', '炉背兽', '爐背獸'],
    ['A furnace beetle that leaps and slams. Jump its ground shockwaves; stomp its cooling shell.', '跃起重砸的熔炉甲兽。跳过地面冲击波，在冷却时踩踏甲壳。', '躍起重砸的熔爐甲獸。跳過地面衝擊波，在冷卻時踩踏甲殼。'],
  ],
  [
    ['II · VOICES', '第二章 · 回声', '第二章 · 回聲'],
    ['Cold teal rails hang above a silent city. Switchblade rejects every signal as a threat. Follow the broken line and return the voice seal so separated families can hear each other again.', '冷青色轨道悬在沉默之城上空。断轨裁决者把每个信号都当成威胁。沿断裂线路找回回声印记，让离散的人重新听见彼此。', '冷青色軌道懸在沉默之城上空。斷軌裁決者把每個訊號都當成威脅。沿斷裂線路找回回聲印記，讓離散的人重新聽見彼此。'],
    ['The first message is not an order. It is a name, spoken by someone who waited.', '第一条消息不是命令，而是等待之人轻声喊出的名字。', '第一條訊息不是命令，而是等待之人輕聲喊出的名字。'],
    ['SWITCHBLADE', '断轨裁决者', '斷軌裁決者'],
    ['A rail sentinel alternating aimed volleys and a locked-direction charge. Move after its warning ring.', '铁路哨兵交替使用瞄准齐射和锁定方向的冲锋。看到预警光环后改变位置。', '鐵路哨兵交替使用瞄準齊射和鎖定方向的衝鋒。看到預警光環後改變位置。'],
  ],
  [
    ['III · WATER', '第三章 · 清水', '第三章 · 清水'],
    ['Jade spores drift above poisoned water. The Mire Choir grew around the last filter, protecting it from everyone. Free the water seal without forgetting why the marsh learned to fear us.', '碧色孢子飘在毒水之上。沼泽合唱盘踞最后的滤水器，把所有人拒之门外。取回清水印记，也记住沼泽为何曾惧怕人类。', '碧色孢子飄在毒水之上。沼澤合唱盤踞最後的濾水器，把所有人拒之門外。取回清水印記，也記住沼澤為何曾懼怕人類。'],
    ['The filter runs again. Auren leaves the roots intact: sharing is also care.', '滤水器重新运转。余晖留下了树根：共享，也意味着照料。', '濾水器重新運轉。餘暉留下了樹根：共享，也意味著照料。'],
    ['MIRE CHOIR', '沼泽合唱', '沼澤合唱'],
    ['A living root colony. Summons crawlers and fans of spores; keep space for a landing.', '活着的根系群落。召唤爬行者与扇形孢子；为落脚留出空间。', '活著的根系群落。召喚爬行者與扇形孢子；為落腳留出空間。'],
  ],
  [
    ['IV · TRUST', '终章 · 信任', '終章 · 信任'],
    ['At the violet edge of dawn, the Ash Warden guards one perfect, solitary flame. Carry the three restored promises up the Spire. The final seal asks whether survival can be shared.', '紫色黎明边缘，灰烬看守守着一团完美却孤独的火。带着三个修复的约定登上尖塔。最后一枚印记在问：生存能否与他人分享？', '紫色黎明邊緣，灰燼看守守著一團完美卻孤獨的火。帶著三個修復的約定登上尖塔。最後一枚印記在問：生存能否與他人分享？'],
    ['Four seals, one open network. The last light no longer belongs to a tower.', '四枚印记，一张开放的灯网。最后的光不再只属于一座塔。', '四枚印記，一張開放的燈網。最後的光不再只屬於一座塔。'],
    ['ASH WARDEN', '灰烬看守', '灰燼看守'],
    ['The last keeper combines slams, volleys, charges and summons across three phases. Every pattern leaves a recovery window.', '最后的看守在三个阶段组合重砸、齐射、冲锋与召唤；每种攻击之后都有恢复间隙。', '最後的看守在三個階段組合重砸、齊射、衝鋒與召喚；每種攻擊之後都有恢復間隙。'],
  ],
];
const achievements: [string, string, string, string, string, string, string][] = [
  ['first-light', 'First light', '第一盏灯', '第一盞燈', 'Complete any chapter.', '完成任一章节。', '完成任一章節。'],
  ['scavenger', 'Ash scavenger', '拾烬者', '拾燼者', 'Find 50 distinct placed shards.', '收集 50 枚不同位置的碎片。', '收集 50 枚不同位置的碎片。'],
  ['archivist', 'No voice forgotten', '回声不灭', '回聲不滅', 'Recover all 12 memories.', '找回全部 12 份记忆。', '找回全部 12 份記憶。'],
  ['collector', 'Keeper of small things', '微物守护者', '微物守護者', 'Recover all 8 relics.', '找回全部 8 件遗物。', '找回全部 8 件遺物。'],
  ['hunter', 'Clear the path', '开路者', '開路者', 'Defeat 25 creatures.', '击败 25 只怪物。', '擊敗 25 隻怪物。'],
  ['spark', 'Borrowed fire', '借来的火', '借來的火', 'Fire your first dropped ember shot.', '使用掉落技能射出第一发焰弹。', '使用掉落技能射出第一發焰彈。'],
  ['aegis', 'Held by the light', '光的护佑', '光的護佑', 'Pick up a lantern aegis.', '拾取一次限时无敌。', '拾取一次限時無敵。'],
  ['relay', 'Two promises', '两个约定', '兩個約定', 'Defeat two different wardens.', '击败两位不同的看守。', '擊敗兩位不同的看守。'],
  ['unbroken', 'Unbroken ember', '不熄的余烬', '不熄的餘燼', 'Finish a chapter without dying.', '无死亡完成一章。', '無死亡完成一章。'],
  ['dawn', 'Light belongs to everyone', '灯火属于每个人', '燈火屬於每個人', 'Defeat all four wardens and complete the Accord.', '击败四位看守并完成灯网协议。', '擊敗四位看守並完成燈網協議。'],
];
const codex: [string, [string, string, string], [string, string, string]][] = [
  ['rook', ['Auren · ember courier', '余晖 · 送火人', '餘暉 · 送火人'], ['A lamp repairer who carries the last ember to reconnect four settlements.', '带着最后余烬连接四方聚落的修灯人。', '帶著最後餘燼連接四方聚落的修燈人。']],
  ['crawler', ['Rust crawler', '锈壳爬行者', '鏽殼爬行者'], ['Patrols ledges. Stomp from above; side contact hurts.', '沿平台巡逻。从上方踩踏，侧面接触会受伤。', '沿平台巡邏。從上方踩踏，側面接觸會受傷。']],
  ['drone', ['Rustwing', '锈翼', '鏽翼'], ['A hovering scavenger. Time your landing with its flight.', '悬浮拾荒者，配合它的飞行节奏落脚。', '懸浮拾荒者，配合牠的飛行節奏落腳。']],
  ['spitter', ['Ash spitter', '吐灰者', '吐灰者'], ['A rooted creature that spits projectiles. Approach between volleys.', '扎根的喷吐生物，在齐射间隙靠近。', '扎根的噴吐生物，在齊射間隙靠近。']],
  ['shard', ['Ember shard', '余烬碎片', '餘燼碎片'], ['A tiny stored warmth. Unique placed shards count toward the scavenger achievement.', '储存着微弱热量。不同位置的碎片计入拾烬者成就。', '儲存著微弱熱量。不同位置的碎片計入拾燼者成就。']],
  ['memory', ['Memory fragment', '记忆残片', '記憶殘片'], ['Three per chapter. Voices of the people behind the Accord.', '每章三份，记录灯网背后普通人的声音。', '每章三份，記錄燈網背後普通人的聲音。']],
  ['heart', ['Ember heart', '余烬之心', '餘燼之心'], ['Refills health and raises its maximum for this chapter, up to five.', '恢复生命，并提高本章生命上限，最多五格。', '恢復生命，並提高本章生命上限，最多五格。']],
  ['relic', ['Accord relic', '灯网遗物', '燈網遺物'], ['Two hidden relics per chapter, plus one seal from each warden. Collection persists across replays.', '每章两件隐藏遗物，每位看守一枚印记。收藏在重玩后保留。', '每章兩件隱藏遺物，每位看守一枚印記。收藏在重玩後保留。']],
  ['attack', ['Ember core', '焰芯', '焰芯'], ['24% chance after a creature defeat. Adds unlimited ember shots to your attacks. Crouch to aim low. This power is lost on death.', '击败怪物后有 24% 概率掉落。攻击附带无限焰弹，下蹲可低位瞄准。死亡后失去此能力。', '擊敗怪物後有 24% 機率掉落。攻擊附帶無限焰彈，下蹲可低位瞄準。死亡後失去此能力。']],
  ['invincible', ['Lantern aegis', '灯火护佑', '燈火護佑'], ['12% chance after a creature defeat. Protects from damage for 10 seconds; another pickup refreshes it. Pauses freeze its timer. Bottomless falls still respawn you.', '击败怪物后有 12% 概率掉落。免伤 10 秒，再次拾取刷新时长，暂停时计时冻结。坠入深渊仍会重生。', '擊敗怪物後有 12% 機率掉落。免傷 10 秒，再次拾取刷新時長，暫停時計時凍結。墜入深淵仍會重生。']],
];
const memories: [string, string, string][] = [
  ['“Leave a pipe open for the night shift.”', '“给夜班留一根热管。”', '「給夜班留一根熱管。」'],
  ['A child drew a sun on a cold radiator.', '孩子在冰冷的暖气上画了太阳。', '孩子在冰冷的暖氣上畫了太陽。'],
  ['The final shift log says: share the reserve.', '最后的交班记录写着：共享储备。', '最後的交班記錄寫著：共享儲備。'],
  ['An unsent message: “I reached the station.”', '未发出的消息：“我到车站了。”', '未發出的訊息：「我到車站了。」'],
  ['A conductor saved a seat for every missing name.', '列车员给每个失踪的名字留了座位。', '列車員給每個失蹤的名字留了座位。'],
  ['The emergency channel carried lullabies.', '紧急频道里曾传来摇篮曲。', '緊急頻道裡曾傳來搖籃曲。'],
  ['The first filter was built by both settlements.', '第一座滤水器由两个聚落共同建成。', '第一座濾水器由兩個聚落共同建成。'],
  ['“Take water. Leave the roots.”', '“取水，留下树根。”', '「取水，留下樹根。」'],
  ['A seed catalogue survived the flood.', '一本种子目录熬过了洪水。', '一本種子目錄熬過了洪水。'],
  ['The architect left no throne in the Spire.', '设计师没有在尖塔留下王座。', '設計師沒有在尖塔留下王座。'],
  ['The first Accord was signed by ordinary hands.', '最初的灯网协议由普通人共同签署。', '最初的燈網協議由普通人共同簽署。'],
  ['“If this lamp goes out, light your neighbour’s.”', '“若这盏灯熄了，请点亮邻人的灯。”', '「若這盞燈熄了，請點亮鄰人的燈。」'],
];
const relics: [string, string, string][] = [
  ['Night-shift badge · a name worn smooth', '夜班工牌 · 名字已被磨平', '夜班工牌 · 名字已被磨平'],
  ['Brass valve · warmth was meant to flow', '黄铜阀门 · 热量本应流动', '黃銅閥門 · 熱量本應流動'],
  ['Return ticket · the promise of going home', '返程车票 · 回家的约定', '返程車票 · 回家的約定'],
  ['Signal bell · a voice across the gap', '信号铜铃 · 越过断口的声音', '訊號銅鈴 · 越過斷口的聲音'],
  ['Glass vial · the first clean water', '玻璃试管 · 第一滴清水', '玻璃試管 · 第一滴清水'],
  ['Seed locket · a future small enough to carry', '种子吊坠 · 可以随身携带的未来', '種子吊墜 · 可以隨身攜帶的未來'],
  ['Open key · made to unlock, never to rule', '开放之钥 · 为开启而非统治打造', '開放之鑰 · 為開啟而非統治打造'],
  ['Empty lantern · waiting for a shared ember', '空灯盏 · 等待一枚分享的余烬', '空燈盞 · 等待一枚分享的餘燼'],
];
export function applyAccord(dicts: Record<Lang, Dict>): void {
  chapters.forEach((c, i) => {
    ['title', 'body', 'resolved', 'boss', 'strategy'].forEach((key, n) => copy[`chapter.${i}.${key}`] = c[n]);
    copy[`level.${i + 1}.objective`] = c[0];
    copy[`codex.boss${i}.name`] = c[3];
    copy[`codex.boss${i}.body`] = c[4];
  });
  achievements.forEach(([id, en, cn, tw, ed, cd, td]) => {
    copy[`achievement.${id}.name`] = [en, cn, tw];
    copy[`achievement.${id}.body`] = [ed, cd, td];
  });
  codex.forEach(([id, name, body]) => { copy[`codex.${id}.name`] = name; copy[`codex.${id}.body`] = body; });
  memories.forEach((v, i) => copy[`memory.${i}`] = v);
  relics.forEach((v, i) => copy[`relic.${i}`] = v);
  (['en', 'zh-CN', 'zh-TW'] as Lang[]).forEach((lang, i) => {
    for (const [key, values] of Object.entries(copy)) dicts[lang][key] = values[i];
    for (const key of Object.keys(dicts[lang])) dicts[lang][key] = dicts[lang][key].split('HublotCheung').join('Hublot_Cheung');
    dicts[lang]['about.copyrightEn'] = '© 2026 Hublot_Cheung. Non-commercial study, exchange and collaborative development are welcome with attribution and this notice preserved. Commercial use requires prior written permission. Infringement will be pursued. Third-party dependencies retain their own licenses.';
    dicts[lang]['about.copyrightZhCN'] = '© 2026 Hublot_Cheung。欢迎署名并保留本声明，进行非商业学习、交流、修改与共同开发；禁止未经书面许可的商业使用，侵权必究。第三方依赖保留各自许可证。';
    dicts[lang]['about.copyrightZhTW'] = '© 2026 Hublot_Cheung。歡迎署名並保留本聲明，進行非商業學習、交流、修改與共同開發；禁止未經書面許可的商業使用，侵權必究。第三方依賴保留各自授權條款。';
  });
}
