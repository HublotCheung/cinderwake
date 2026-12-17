<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE 5.2 — expedition design

This is the implementation-facing revision to the supplied GDD. Evidence and
known limits live in [ACCORD-INTEGRATION.md](ACCORD-INTEGRATION.md); availability
in a menu is not evidence that the whole experience has been verified.

## Promise and repeatable loop

A courier restores useful warmth through a damaged lantern network. Each chapter
expresses one promise: warmth, voices, clean water, trust. Relay restoration makes
the setting respond and supplies the currency for that chapter's field decision.

Discover a threatened route → read ground and elevated opponents → choose an
attack position → earn a supply choice → invest in the current build → defeat
the warden → recover its seal and move on. After failure or victory, spend Ember
on knowledge and access that change the next departure.

Dead Cells informs readable commitment, recovery, optional danger, equipment
choices and renewed motivation after loss. CINDERWAKE retains forgiving jumps,
gantries, lantern restoration and optional memory/vault exploration. No new
currency, crafting tree or copied biome is required for this revision.

## Decision economy

| Player-facing decision | Cost / gate | Immediate effect | Later use |
| --- | --- | --- | --- |
| Restore relay | Walk nearby, Interact | Lit settlement, voice, 5 shards | One field service or retained settlement value |
| Claim patrol supply | Defeat original members, Interact | Pick unowned weapon, active-school scroll, or +1 max HP / heal 2 / 3 shards | Different attack profile, scaling or survivability |
| Temper at keeper | 5 run shards, one service per chapter | Two active-school scrolls; preview exact base × school and HP change | Subsequent patrol and warden |
| Recover at keeper | 3 run shards, same shared service limit | Full HP and one flask charge | Alternative to extra damage |
| Allocate scrolls | Collected scroll, B/HUD | School point; Bulwark also adds HP | Dominant school scales matching weapons; mutations have two-scroll requirements |
| Accept curse | Explicit nearby Interact | Three spawned foes; three kills within 30 seconds, effective hit is fatal | Unowned run weapon + two scrolls; 8 shards substitute if every weapon is carried |
| Buy permanent weapon | 12 settlement Ember | Add to known equipment | Next departure backpack; equip deliberately in B |
| Buy Vine / Ram | 18 Ember each | Persistent traversal capability | Hold Jump on vine; roll through inner wall; retrieve protected scrolls/cache |

Equal school totals preserve the school that first reached that total. The
preview is explicit because investing in a different school can temporarily
leave damage unchanged. Cards display school-only base damage; crits and mutations
can further modify actual hits.

There are six ordinary weapons and two skills. Supply weapons last one run.
Ordinary cache duplicates yield three extra shards and never auto-switch an
expedition loadout. Permanent weapons make the starting backpack useful; they
do not automatically override the player's selected slot.

## Level and art contract

Main routes use intact authored 28×20-tile rooms, with a safe ground spine.
Combat rooms contain elevated gantries and a drone at a hittable relative height.
The supply case stays locked until the room's original enemies are dead; enemies
cannot unlock it by walking out of bounds. Moving optional scrolls above ground
gives climbing and jumping a reason to exist without blocking the main objective.
Existing entity ordinals remain stable for save compatibility.

Rune rooms have an eight-tile raised ledge, a sealed roof/back and an inner Ram
wall. Vine reaches two scrolls; Ram reaches the final scroll and cache. Branch
sanctuaries and archives retain their tall, authored memory/vault routes.
Their complete native route certification is separate from the new main loop.

The uploaded kit establishes cool silhouettes, copper light, amber settlements
and a rust scarf at 480×270 logical resolution, 16px tiles, 32×40 player frames.
The 522 runtime PNGs keep names, sizes, origins and animation ordering.
Four sky images receive opaque background compositing; 48 shield/spiker frames
receive scanning/pressure-lamp variation. These edits preserve original geometry.
New 32px supply cases distinguish locked crossbars, lit ready lantern and open
lid by shape as well as color. These are loaded/rendered gameplay assets.

## Scope decisions

- Consolidate the two forge purposes by location: field shards for this journey,
  title/settlement Ember for future journeys.
- Retain fixed campaign and expedition as separate modes. Do not claim the
  expedition reward loop has been retrofitted into every authored campaign scene.
- Keep optional curse, vaults, memory collection and rune exploration. Do not
  require all of them to complete a chapter.
- Preserve the direct touch editor and local save migration.
- Do not describe all builds, high cells, controller hardware or all optional
  branches as balanced/certified based on one representative route.
