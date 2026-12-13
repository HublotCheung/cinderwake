<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE 3.0 — The Lantern Atlas

## Systems

- Audio: music reverb is local to the active track and passes through the music bus. Effects reverb passes through the effects bus. Switching disconnects the old dry and wet output immediately, with a short fade-in on the replacement. Long melody phrases are no longer truncated at 64 steps. Chapters differ in tonal center, tempo, rhythm and instrument density.
- Combat: each colliding projectile is consumed once and deals one damage, independent of the stomp debounce. Stomps deal three damage and bounce the player. Damage flashes do not reset attack state or velocity. Warden health: 12 / 16 / 18 / 24.
- Crouch: held keyboard/controller down selects a new pose, reduces body height from 22 to 12 pixels, slows movement and lowers muzzle height from 16 to 7 pixels above the feet. Head clearance prevents standing into solid terrain. Airborne down has no slam effect.
- Ember core: a capability flag, represented as `attackAmmo = 1` for compatibility with the existing HUD event contract. Firing never decrements it. Chance remains 24% per creature defeat; aegis chance remains 12%. Death/chapter change removes powers.
- Collection: optional climbing loops contain ordered relay switches. Wrong order resets only that vault. Memories require uninterrupted grounded resonance; leaving range or releasing resets progress. Boss death records the fight but does not grant a seal. The delayed physical drop must be recovered to use the beacon.
- Art: all four wardens have original 112×96 artwork, six states and four frames per state. Each chapter also has three creature variants, altered ecology parameters, surface dressing and reactive props. Memory, relic and seal effects have different motion, color and geometry.
- Atlas: 8×4-tile regions around authored standing surfaces and moving routes define the exploration denominator. Physical visits discover regions; empty inaccessible sky is excluded. Visited terrain and markers appear, undiscovered routes stay obscured. Chapter/world percentages and region IDs persist in the existing save. This is a chapter-based world with replayable branches, not a continuous interconnected world or ability-gated Metroidvania.
- Save compatibility: original collection IDs are assigned before relocation; old saves keep their memories/relics/seals. Exploration defaults to empty for older saves. Puzzle progress is local to the current chapter attempt; collection and explored regions persist.
- Localization: English, Simplified Chinese and Traditional Chinese cover map legends, controls, collection prompts, power descriptions and original-work About copy.

## Validation

`npm run test:core` checks migration, collection deduplication, drop probabilities, stable IDs, vault landing surfaces, map counting and trilingual copy.

`npm run test:audio` instruments actual Web Audio connections in Chrome. It switches seven tracks, verifies old music nodes cannot reach the output, checks independent music/effects wet paths, and checks scheduler shutdown.

`npm run test:browser` exercises real keyboard/controller events and controlled game scenarios: directional jumps on four surface types, unlimited firing, crouch geometry, no airborne slam, temporary invulnerability, controller menus, map pause/zoom, all authored collection puzzles, four bosses, consecutive shots, physical seal recovery, ending and persistence.

`npm run test:traversal` positions Auren at each vault entrance, then uses real keyboard jumps to climb every three-relay route. It also checks real-time resonance on all twelve memory ledges, actual low shots against a crawler, map persistence and narrow-screen trilingual Atlas layout.

Browser scenarios use controlled positioning and forced random rolls where needed. They are regression tests, not a full unaided walkthrough. Controller input uses synthetic standard mappings; physical hardware remains untested. Audio topology tests verify routing rather than subjective listening quality.

Documentation captures use staged save/combat states and actual rendered scenes. Every screenshot includes the visible Hublot_Cheung watermark and PNG copyright metadata.

## Reference

[Xbox’s official Ori and the Blind Forest feature](https://news.xbox.com/en-us/2015/03/12/games-ori-and-the-blind-forest-is-a-sight-to-behold/) informed the exploration brief: layered scenery, area identity and exploration around traversal. No game assets, source code or map geometry were imported.
