// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { drawRook, ROOK_ANIMS, ROOK_H, ROOK_POSES, ROOK_W } from './rook';
import {
  BOSS_H,
  BOSS_W,
  CRAWLER_H,
  CRAWLER_W,
  DRONE_H,
  DRONE_W,
  SPITTER_H,
  SPITTER_W,
  drawBeacon,
  drawBoss,
  drawCapsule,
  drawCrate,
  drawCrateShard,
  drawCrawler,
  drawCrumbling,
  drawDrone,
  drawEmberHeart,
  drawLantern,
  drawMemory,
  drawPlatform,
  drawShard,
  drawSpikes,
  drawSpit,
  drawSpitter,
} from './enemies';
import { buildTileAtlas, buildBackwall } from './tiles';
import { buildTitleBackdrop, buildBackgrounds } from './backgrounds';
import { PROP_KEYS, buildProp } from './props';
import { LevelThemeId, THEMES } from './palette';
import {
  buildAshTexture,
  buildDebrisTexture,
  buildDustTexture,
  buildEmberTexture,
  buildGlowTexture,
  buildPuff,
  buildRingTexture,
  buildSlashTexture,
  buildSmokeTexture,
  buildSparkTexture,
} from './fx';
import { Ctx, dot, ellipse, px, seeded, span } from './canvas';
import { makeRelicTexture } from './relics';
import { drawWarden, WARDEN_W, WARDEN_H, WARDEN_MOODS } from './wardens';
import { chapterFauna } from './fauna';
import { drawArtifact, drawGuardian } from './collectibles';
import { drawSpecial, SPECIAL_KINDS } from './special-enemies';

const THEME_IDS: LevelThemeId[] = ['rust', 'rail', 'marsh', 'spire'];

function addCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

function bakeHazard(themeId: LevelThemeId): HTMLCanvasElement[] {
  const theme = THEMES[themeId];
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 3; f++) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 56;
    const ctx = canvas.getContext('2d')!;
    const r = seeded(300 + f * 13 + themeId.length);
    // deep, slow liquid
    px(ctx, 0, 0, 16, 56, '#0c0e0b');
    for (let y = 6; y < 56; y++) {
      const t = (y - 6) / 50;
      const col = themeId === 'marsh' ? `rgba(38,44,22,${0.5 + t * 0.4})` : `rgba(32,22,16,${0.45 + t * 0.4})`;
      px(ctx, 0, y, 16, 1, col);
    }
    // suspended sediment
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(r() * 16);
      const y = 8 + Math.floor(r() * 42);
      dot(ctx, x, y, themeId === 'marsh' ? 'rgba(126,138,69,0.25)' : 'rgba(150,92,46,0.18)');
    }
    // surface wave
    for (let x = 0; x < 16; x++) {
      const y = 2 + Math.round(Math.sin((x / 16) * Math.PI * 2 + f * 2) * 1.4);
      px(ctx, x, y, 1, 3, theme.glows[1]);
      px(ctx, x, y + 3, 1, 1, theme.glows[0]);
      if ((x + f) % 5 === 0) dot(ctx, x, y - 1, theme.glows[0]);
      if ((x + f * 2) % 7 === 0) dot(ctx, x, y + 2, '#ffffff');
    }
    // rising bubbles
    for (let i = 0; i < 5; i++) {
      const bx = 1 + Math.floor(r() * 14);
      const by = 8 + Math.floor(r() * 30);
      px(ctx, bx, by, 2, 1, 'rgba(255,220,160,0.22)');
      dot(ctx, bx, by - 1, 'rgba(255,240,200,0.3)');
    }
    // dark lip below the surface
    px(ctx, 0, 6, 16, 2, 'rgba(0,0,0,0.35)');
    frames.push(canvas);
  }
  return frames;
}

function bakeAmbientRay(themeId: LevelThemeId): HTMLCanvasElement {
  const theme = THEMES[themeId];
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < 160; y++) {
    const w = Math.round(96 * (y / 160));
    const a = 0.05 * (1 - y / 160);
    span(ctx, 48 - w / 2, y, w, `rgba(${theme.glows[0] === '#e8a462' ? '240,167,94' : '180,200,190'},${a})`);
  }
  return canvas;
}

export async function bakeAll(
  scene: Phaser.Scene,
  onProgress: (p: number, label: string) => void,
): Promise<void> {
  const steps: { label: string; run: () => void }[] = [];

  // --- Rook ---
  steps.push({
    label: 'CINDERWALKER',
    run: () => {
      for (const [name, pose] of Object.entries(ROOK_POSES)) {
        const canvas = document.createElement('canvas');
        canvas.width = ROOK_W;
        canvas.height = ROOK_H;
        const ctx = canvas.getContext('2d')!;
        drawRook(ctx, pose);
        addCanvas(scene, `rook-${name}`, canvas);
      }
    },
  });

  // --- enemies ---
  steps.push({
    label: 'SCAVENGERS',
    run: () => {
      for (let f = 0; f < 6; f++) {
        const canvas = document.createElement('canvas');
        canvas.width = CRAWLER_W;
        canvas.height = CRAWLER_H;
        drawCrawler(canvas.getContext('2d')!, (f / 6) * Math.PI * 2);
        addCanvas(scene, `crawler-${f}`, canvas);
      }
      const sq = document.createElement('canvas');
      sq.width = CRAWLER_W;
      sq.height = CRAWLER_H;
      drawCrawler(sq.getContext('2d')!, 0, true);
      addCanvas(scene, 'crawler-squash', sq);

      for (let f = 0; f < 4; f++) {
        const c = document.createElement('canvas');
        c.width = DRONE_W;
        c.height = DRONE_H;
        drawDrone(c.getContext('2d')!, f);
        addCanvas(scene, `drone-${f}`, c);
      }
      for (let f = 0; f < 4; f++) {
        const c = document.createElement('canvas');
        c.width = SPITTER_W;
        c.height = SPITTER_H;
        drawSpitter(c.getContext('2d')!, f);
        addCanvas(scene, `spitter-${f}`, c);
      }
      const ch = document.createElement('canvas');
      ch.width = SPITTER_W;
      ch.height = SPITTER_H;
      drawSpitter(ch.getContext('2d')!, 2, true);
      addCanvas(scene, 'spitter-charge', ch);

      const spit = document.createElement('canvas');
      spit.width = 10;
      spit.height = 10;
      drawSpit(spit.getContext('2d')!);
      addCanvas(scene, 'spit', spit);
      for (let chapter = 0; chapter < 4; chapter++) for (const kind of SPECIAL_KINDS) {
        for (let f = 0; f < 6; f++) {
          const c = document.createElement('canvas'); c.width = 32; c.height = 32;
          drawSpecial(c.getContext('2d')!, kind, chapter, f);
          addCanvas(scene, `${kind}-${chapter}-${f}`, c);
        }
        scene.anims.create({key:`${kind}-${chapter}-idle`,
          frames:Array.from({length:6},(_,f)=>({key:`${kind}-${chapter}-${f}`})),frameRate:8,repeat:-1});
      }
      for (let chapter = 0; chapter < 4; chapter++) for (const kind of ['crawler', 'drone', 'spitter']) {
        const count = kind === 'crawler' ? 6 : 4;
        for (let f = 0; f < count; f++) {
          const base = scene.textures.get(`${kind}-${f}`).getSourceImage() as HTMLCanvasElement;
          const c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
          const ctx = c.getContext('2d')!; ctx.drawImage(base, 0, 0);
          chapterFauna(ctx, chapter, kind, f);
          addCanvas(scene, `${kind}-${chapter}-${f}`, c);
        }
        const suffix = kind === 'crawler' ? 'walk' : kind === 'drone' ? 'hover' : 'idle';
        scene.anims.create({ key: `${kind}-${chapter}-${suffix}`, frames: Array.from({ length: count }, (_, f) => ({ key: `${kind}-${chapter}-${f}` })), frameRate: kind === 'spitter' ? 4 : 10, repeat: -1 });
      }

      const bossFrames: [string, Parameters<typeof drawBoss>[1]][] = [
        ['boss-idle-0', { crouch: 0, armRaise: 0, phase: 0, hurt: false }],
        ['boss-idle-1', { crouch: 0, armRaise: 1, phase: 1, hurt: false }],
        ['boss-slam', { crouch: 7, armRaise: 0, phase: 2, hurt: false }],
        ['boss-charge', { crouch: 0, armRaise: 2, phase: 1, hurt: false }],
        ['boss-hurt', { crouch: 2, armRaise: 0, phase: 0, hurt: true }],
        ['boss-dead', { crouch: 0, armRaise: 0, phase: 0, hurt: false, dead: true }],
      ];
      for (const [key, opts] of bossFrames) {
        const c = document.createElement('canvas');
        c.width = BOSS_W;
        c.height = BOSS_H;
        drawBoss(c.getContext('2d')!, opts);
        addCanvas(scene, key, c);
      }
      for (let chapter = 0; chapter < 4; chapter++) for (const mood of WARDEN_MOODS) {
        for (let frame = 0; frame < 4; frame++) {
          const c = document.createElement('canvas'); c.width = WARDEN_W; c.height = WARDEN_H;
          drawWarden(c.getContext('2d')!, chapter, frame, mood);
          addCanvas(scene, `warden-${chapter}-${mood}-${frame}`, c);
          if (mood === 'idle' && frame === 0) addCanvas(scene, `warden-${chapter}-0`, c);
        }
        scene.anims.create({ key: `warden-${chapter}-${mood}`, frames: [0, 1, 2, 3].map(f => ({ key: `warden-${chapter}-${mood}-${f}` })), frameRate: mood === 'walk' ? 10 : 6, repeat: mood === 'dead' ? 0 : -1 });
      }
    },
  });

  // --- pickups & props ---
  steps.push({
    label: 'RELICS',
    run: () => {
      for (const kind of ['memory', 'relic', 'seal'] as const)
        for (let n = 0; n < (kind === 'memory' ? 12 : kind === 'relic' ? 8 : 4); n++)
          addCanvas(scene, `artifact-${kind}-${n}`, drawArtifact(kind, n));
      for (let chapter = 0; chapter < 4; chapter++) {
        for (let f = 0; f < 4; f++) addCanvas(scene, `guardian-${chapter}-${f}`, drawGuardian(chapter, f));
        scene.anims.create({ key: `guardian-${chapter}`, frames: [0,1,2,3].map(f => ({ key: `guardian-${chapter}-${f}` })), frameRate: 5, repeat: -1 });
      }
      for (const kind of ['relic', 'seal', 'attack', 'invincible', 'bolt'] as const) {
        addCanvas(scene, `power-${kind}`, makeRelicTexture(kind));
      }
      for (let f = 0; f < 4; f++) {
        const c = document.createElement('canvas');
        c.width = 12;
        c.height = 14;
        drawShard(c.getContext('2d')!, f);
        addCanvas(scene, `shard-${f}`, c);
      }
      for (let f = 0; f < 2; f++) {
        const c = document.createElement('canvas');
        c.width = 16;
        c.height = 16;
        drawMemory(c.getContext('2d')!, f);
        addCanvas(scene, `memory-${f}`, c);
        const h = document.createElement('canvas');
        h.width = 16;
        h.height = 16;
        drawEmberHeart(h.getContext('2d')!, f);
        addCanvas(scene, `heart-${f}`, h);
      }
      for (let f = 0; f < 2; f++) {
        const c = document.createElement('canvas');
        c.width = 16;
        c.height = 16;
        drawCapsule(c.getContext('2d')!, f, false);
        addCanvas(scene, `capsule-${f}`, c);
        const u = document.createElement('canvas');
        u.width = 16;
        u.height = 16;
        drawCapsule(u.getContext('2d')!, f, true);
        addCanvas(scene, `capsule-used-${f}`, u);
        const cr = document.createElement('canvas');
        cr.width = 16;
        cr.height = 16;
        drawCrate(cr.getContext('2d')!, f);
        addCanvas(scene, `crate-${f}`, cr);
      }
      for (let v = 0; v < 3; v++) {
        const c = document.createElement('canvas');
        c.width = 8;
        c.height = 8;
        drawCrateShard(c.getContext('2d')!, v);
        addCanvas(scene, `crate-shard-${v}`, c);
      }
      const sp = document.createElement('canvas');
      sp.width = 16;
      sp.height = 10;
      drawSpikes(sp.getContext('2d')!);
      addCanvas(scene, 'spikes', sp);

      const lant = document.createElement('canvas');
      lant.width = 24;
      lant.height = 42;
      drawLantern(lant.getContext('2d')!, false);
      addCanvas(scene, 'lantern-off', lant);
      const lantOn = document.createElement('canvas');
      lantOn.width = 24;
      lantOn.height = 42;
      drawLantern(lantOn.getContext('2d')!, true);
      addCanvas(scene, 'lantern-on', lantOn);

      const beacon = document.createElement('canvas');
      beacon.width = 44;
      beacon.height = 96;
      drawBeacon(beacon.getContext('2d')!, false);
      addCanvas(scene, 'beacon-off', beacon);
      const beaconOn = document.createElement('canvas');
      beaconOn.width = 44;
      beaconOn.height = 96;
      drawBeacon(beaconOn.getContext('2d')!, true);
      addCanvas(scene, 'beacon-on', beaconOn);
    },
  });

  // --- platforms ---
  steps.push({
    label: 'GIRDERS',
    run: () => {
      const g = document.createElement('canvas');
      g.width = 48;
      g.height = 12;
      drawPlatform(g.getContext('2d')!, 48, 'girder');
      addCanvas(scene, 'platform-girder', g);
      const d = document.createElement('canvas');
      d.width = 48;
      d.height = 12;
      drawPlatform(d.getContext('2d')!, 48, 'drift');
      addCanvas(scene, 'platform-drift', d);
      for (let s = 0; s < 3; s++) {
        const c = document.createElement('canvas');
        c.width = 32;
        c.height = 12;
        drawCrumbling(c.getContext('2d')!, s);
        addCanvas(scene, `crumble-${s}`, c);
      }
    },
  });

  // --- fx textures ---
  steps.push({
    label: 'EMBERS',
    run: () => {
      addCanvas(scene, 'fx-glow', buildGlowTexture(64));
      addCanvas(scene, 'fx-glow-sm', buildGlowTexture(24));
      addCanvas(scene, 'fx-ash', buildAshTexture());
      addCanvas(scene, 'fx-ember', buildEmberTexture());
      addCanvas(scene, 'fx-dust', buildDustTexture(16));
      addCanvas(scene, 'fx-smoke', buildSmokeTexture());
      addCanvas(scene, 'fx-spark', buildSparkTexture());
      addCanvas(scene, 'fx-ring', buildRingTexture(64));
      addCanvas(scene, 'fx-puff', buildPuff(24));
      addCanvas(scene, 'fx-slash', buildSlashTexture());
      for (let v = 0; v < 3; v++) addCanvas(scene, `fx-debris-${v}`, buildDebrisTexture(v));
      addCanvas(scene, 'fx-white', (() => {
        const c = document.createElement('canvas');
        c.width = 2;
        c.height = 2;
        px(c.getContext('2d')!, 0, 0, 2, 2, '#ffffff');
        return c;
      })());
    },
  });

  // --- themes ---
  for (const themeId of THEME_IDS) {
    steps.push({
      label: `SECTOR ${themeId.toUpperCase()}`,
      run: () => {
        addCanvas(scene, `tiles-${themeId}`, buildTileAtlas(themeId));
        addCanvas(scene, `backwall-${themeId}`, buildBackwall(themeId));
        const bg = buildBackgrounds(themeId, themeId.length);
        addCanvas(scene, `bg-sky-${themeId}`, bg.sky);
        addCanvas(scene, `bg-far-${themeId}`, bg.far);
        addCanvas(scene, `bg-mid-${themeId}`, bg.mid);
        addCanvas(scene, `bg-near-${themeId}`, bg.near);
        addCanvas(scene, `bg-fore-${themeId}`, bg.fore);
        addCanvas(scene, `bg-fog-${themeId}`, bg.fog);
        const hazardFrames = bakeHazard(themeId);
        hazardFrames.forEach((c, i) => addCanvas(scene, `hazard-${themeId}-${i}`, c));
        addCanvas(scene, `ray-${themeId}`, bakeAmbientRay(themeId));
        for (const key of PROP_KEYS) {
          const variants = key === 'tree' || key === 'rubble' ? 2 : 1;
          for (let v = 0; v < variants; v++) {
            addCanvas(scene, `prop-${themeId}-${key}-${v}`, buildProp(themeId, key, v));
          }
        }
      },
    });
  }

  // --- title vista ---
  steps.push({
    label: 'THE VIGIL',
    run: () => {
      addCanvas(scene, 'bg-title', buildTitleBackdrop('rust'));
    },
  });

  // Run steps with yields so the loading bar can paint.
  for (let i = 0; i < steps.length; i++) {
    onProgress(i / steps.length, steps[i].label);
    await new Promise((resolve) => setTimeout(resolve, 16));
    steps[i].run();
  }
  onProgress(1, 'READY');
  await new Promise((resolve) => setTimeout(resolve, 40));
  createAnimations(scene);
}

function createAnimations(scene: Phaser.Scene): void {
  const add = (
    key: string,
    textures: string[],
    frameRate: number,
    repeat: number,
  ): void => {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: textures.map((texture) => ({ key: texture })),
      frameRate,
      repeat,
    });
  };

  for (const anim of ROOK_ANIMS) {
    add(`rook-${anim.key}`, anim.frames.map((f) => `rook-${f}`), anim.frameRate, anim.repeat);
  }
  add('crawler-walk', [0, 1, 2, 3, 4, 5].map((i) => `crawler-${i}`), 9, -1);
  add('drone-hover', [0, 1, 2, 3].map((i) => `drone-${i}`), 11, -1);
  add('spitter-idle', [0, 1, 2, 3].map((i) => `spitter-${i}`), 4, -1);
  add('boss-idle', ['boss-idle-0', 'boss-idle-1'], 2.5, -1);
  add('shard-spin', [0, 1, 2, 3].map((i) => `shard-${i}`), 10, -1);
  add('memory-pulse', ['memory-0', 'memory-1'], 2.4, -1);
  add('heart-pulse', ['heart-0', 'heart-1'], 3, -1);
  add('capsule-pulse', ['capsule-0', 'capsule-1'], 2, -1);
  add('crate-idle', ['crate-0', 'crate-1'], 1.4, -1);
  for (const themeId of THEME_IDS) {
    add(`hazard-${themeId}`, [0, 1, 2].map((i) => `hazard-${themeId}-${i}`), 6, -1);
  }
  add('platform-drift-idle', ['platform-drift'], 1, -1);
}
