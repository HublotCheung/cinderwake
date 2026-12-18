<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.2.4 · Title layout redesign

The title menu could grow from eight to ten entries as saves became available.
The desktop footer still used absolute positioning, while several independent
responsive rules resized or rearranged the menu. Credits could consequently
occupy the same space as the controls and legal text. The earlier phone-only
layout correction did not address this structure across all window/save states.

## What changed

The entire title now uses a content-sized grid: header, main content and footer.
The footer follows the complete main area, and the screen scrolls when needed.
No menu or instruction area is pinned over another region.

- Header: the lantern emblem, edition and language selector.
- Main: game identity, short story text and chapter progress, alongside a
  clearly emphasized journey action. A saved expedition becomes the highlighted
  Resume action. Starting a new expedition and the authored campaign remain
  available. Furnace, chapters and journal sit below the journey actions.
- Footer: Settings, About and Credits, with a separate Controls disclosure.
  Keyboard, touch and controller help is available on every viewport; expanding
  it increases document height. Attribution stays in document flow.
- Portrait: one column, with reduced decorative text on short phones.
  Landscape and desktop: two columns, with reduced spacing on short windows.
- Interaction: minimum 44×44px buttons, visible focus, keyboard disclosure,
  reduced-motion support and primary-action default for controller confirmation.

The design keeps the existing pixel-art scene, warm gold accents, condensed
title lettering and subtle rules. Obsolete title overrides were removed from
the general responsive rules and expedition stylesheet. Gameplay and the 5.2.3
pickup notification row are unchanged.

## Verification

- Production TypeScript/Vite build passes; ESLint has 0 errors and the same
  eight pre-existing unused-variable warnings.
- The existing `test:fix-522` browser regression also passes for mobile title
  reachability, coin clearance and ground/rising/falling melee. Its output was
  redirected to a temporary directory to preserve the historical 5.2.2 captures.
- 78 layout combinations: English, Simplified Chinese and Traditional Chinese;
  fresh and expanded save menus; 320×568, 360×640, 390×844, 568×320, 667×375,
  844×390, 852×393, 860×560, 861×561, 1024×600, 1280×720, 1440×900 and 1920×1080.
- Each combination checks control bounds, pairwise button overlap, touch target
  sizes, horizontal overflow, header/main/footer order, expanded-help flow and
  hit-testing of Credits after scrolling.
- Native interaction creates an expedition save, pauses and returns to title.
  The maximum menu case additionally uses a controlled unlocked-chapter fixture;
  it is a layout stress test, not evidence of completing chapter one.
- Credits, About, Settings, Journal, Chapters and Furnace are opened and exited
  through their actual buttons. Keyboard Enter opens/closes help. The controller
  action handler is exercised for help and default Resume; no physical controller
  hardware is claimed.
- Screenshots cover English/Chinese desktop, portrait and landscape, plus
  Chinese expanded-save and expanded-controls states.

The browser audit used the project's existing Playwright/Chrome environment.
Its temporary driver and logs live outside the repository. The existing
`test:fix-522` title checks now permit intentional scrolling and verify Credits
is hit-testable, instead of requiring all content to fit on one screen.

Evidence: [title-layout-524-evidence.json](title-layout-524-evidence.json).
Browser viewports are not physical-phone certification; hardware notch insets
and real-device input latency remain outside this check.

## 中文说明

标题页的主要问题是：菜单会随存档增加内容，操作和版权区域却固定在底部，
部分窗口尺寸下两者重叠。本版将页面统一为按内容排列的顶部、主体、底栏三部分，
把「制作名单」与「操作」放进独立底栏，操作说明按需展开。矮窗口自然滚动，
不会为了塞下所有内容而压小触控区域。

桌面和横屏采用左右分栏，竖屏采用上下排布；保留暖金、细线和废土场景，
突出开始或继续旅途。三种语言、13 种尺寸、两种菜单状态共 78 组布局检查通过。
存档入口通过正常进入远征与退出生成，已解锁章节的最大菜单组合使用受控数据。
