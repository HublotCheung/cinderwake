<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Scene view modules

- `world`: terrain, platforms, decor and parallax.
- `entities`: enemy, collectible, checkpoint, goal and boss construction.
- `effects`: particles, ambience and collection presentation.
- `pickups`: proximity interactions, lantern puzzles, checkpoints and passages.
- `simulation`: fixed-step platform, projectile, enemy and power updates.

Each module has an explicit typed view port. GameScene binds the port once per
scene creation with live accessors and bound commands, so deferred callbacks
observe current state rather than stale primitive snapshots. State remains
private on the scene, preserving the existing campaign save and restart
semantics. These are Phaser view modules, not VM-testable pure logic. Enemy
decisions, boss transitions and damage calculations remain in their pure layers.

`GameScene` member references in port types are erased TypeScript contracts;
they do not create runtime imports of the scene. UI receives serializable
location/HUD events and sends commands through the bus; it cannot access ports.
