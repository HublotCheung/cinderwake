// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { ObjectPool } from '../core/pool';
import { POOL_LIMITS } from '../core/performance';

type Sprite = Phaser.Physics.Arcade.Sprite;
type Item = Sprite | Phaser.GameObjects.Image;
const scenes = new WeakMap<Phaser.Scene, RuntimePools>();
const owners = new WeakMap<Item, RuntimePools>();

/** Scene-local leases. Timers retain a generation, never just an object's active flag. */
export class RuntimePools {
  private pools = new Map<string, ObjectPool<Item>>();
  private leases = new Map<Item, { key: keyof typeof POOL_LIMITS; generation: number }>();
  private all = new Set<Item>();
  private groups = new Set<Phaser.Physics.Arcade.Group>();
  private generation = 0;
  created = 0;
  reused = 0;
  disposed = false;
  constructor(readonly scene: Phaser.Scene) {
    scene.events.once('shutdown', () => {
      this.disposed = true;
      for (const item of this.all) { scene.tweens.killTweensOf(item); item.destroy(); }
      this.all.clear(); this.leases.clear(); this.groups.clear(); this.pools.clear();
      scenes.delete(scene);
    });
  }
  get stats() { return { created: this.created, reused: this.reused, live: this.leases.size, retained: this.all.size }; }
  track(group: Phaser.Physics.Arcade.Group): void { this.groups.add(group); }
  private acquire(key: keyof typeof POOL_LIMITS, texture: string, x: number, y: number): Item {
    let pool = this.pools.get(key);
    if (!pool) {
      pool = new ObjectPool<Item>(() => {
        const item = key === 'effect' ? this.scene.add.image(0, 0, texture) : this.scene.physics.add.sprite(0, 0, texture);
        this.created++; this.all.add(item); owners.set(item, this);
        item.once('destroy', () => {
          this.pools.get(key)?.discard(item);
          this.leases.delete(item); this.all.delete(item); owners.delete(item);
        });
        return item;
      }, item => { item.setActive(false).setVisible(false); });
      this.pools.set(key, pool);
    }
    if (pool.size) this.reused++;
    const item = pool.acquire();
    item.setActive(true).setVisible(true).setTexture(texture).setPosition(x, y)
      .setOrigin(0.5).setScale(1).setAlpha(1).setRotation(0).setFlip(false, false)
      .clearTint().setBlendMode(Phaser.BlendModes.NORMAL);
    item.data?.reset();
    this.leases.set(item, { key, generation: ++this.generation });
    return item;
  }
  sprite(group: Phaser.Physics.Arcade.Group, x: number, y: number, texture: string, key: 'enemy' | 'projectile' = 'projectile'): Sprite {
    const item = this.acquire(key, texture, x, y) as Sprite;
    this.groups.add(group); group.add(item);
    const body = item.body as Phaser.Physics.Arcade.Body;
    this.scene.physics.world.add(body);
    body.enable = true; body.reset(x, y); body.setVelocity(0, 0).setAcceleration(0, 0)
      .setGravity(0, 0).setAllowGravity(true).setCollideWorldBounds(false).setBounce(0, 0)
      .setDrag(0, 0).setSize(item.width, item.height).setOffset(0, 0);
    return item;
  }
  image(x: number, y: number, texture: string): Phaser.GameObjects.Image {
    return this.acquire('effect', texture, x, y) as Phaser.GameObjects.Image;
  }
  release(item: Item): void {
    const lease = this.leases.get(item);
    if (!lease || this.disposed) return;
    this.scene.tweens.killTweensOf(item);
    if (item instanceof Phaser.Physics.Arcade.Sprite) {
      item.stop();
      for (const group of this.groups) if (group.contains(item)) group.remove(item, false, false);
      this.scene.physics.world.disableBody(item.body as Phaser.Physics.Arcade.Body);
    }
    this.leases.delete(item);
    const pool = this.pools.get(lease.key)!;
    // Retained idle capacity is bounded; active gameplay objects are never dropped.
    if (pool.size >= POOL_LIMITS[lease.key]) {
      pool.discard(item); this.all.delete(item); item.destroy();
    } else pool.release(item);
  }
  expire(item: Item, ms: number): void {
    const generation = this.leases.get(item)?.generation;
    this.scene.time.delayedCall(ms, () => {
      if (!this.disposed && generation === this.leases.get(item)?.generation) this.release(item);
    });
  }
}
export function runtimePools(scene: Phaser.Scene): RuntimePools {
  let pools = scenes.get(scene);
  if (!pools) { pools = new RuntimePools(scene); scenes.set(scene, pools); }
  return pools;
}
export function releaseSprite(item: Sprite): void {
  const owner = owners.get(item);
  if (owner) owner.release(item); else item.destroy();
}
