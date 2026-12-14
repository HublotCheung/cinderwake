// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { C } from './palette';
import { Ctx, dot, line, px, seeded, span } from './canvas';

/**
 * Auren — the ember courier (legacy texture identifiers retained).
 * 32x40 hand-built pixel figure, drawn parametrically so every pose shares
 * the same silhouette language: patched cloak, respirator mask, ember lamp.
 */

export const ROOK_W = 32;
export const ROOK_H = 40;

const CX = 15;
const GROUND = 37;

export interface RookPose {
  bob: number;
  lean: number;
  frontFoot: [number, number];
  backFoot: [number, number];
  frontHand: [number, number];
  backHand: [number, number];
  scarfPhase: number;
  scarfLift: number;
  crouch: number;
  headTilt: number;
  prone?: boolean;
}

function basePose(): RookPose {
  return {
    bob: 0,
    lean: 0,
    frontFoot: [19, GROUND],
    backFoot: [11, GROUND],
    frontHand: [21, 26],
    backHand: [9, 26],
    scarfPhase: 0,
    scarfLift: 0,
    crouch: 0,
    headTilt: 0,
  };
}

export const ROOK_POSES: Record<string, RookPose> = {
  windup0: { ...basePose(), lean: -1, frontHand: [19, 19], backHand: [9, 24], scarfPhase: 1 },
  windup1: { ...basePose(), lean: -2, crouch: 1, frontHand: [14, 14], backHand: [10, 22], scarfPhase: 2 },
  strike0: { ...basePose(), lean: 3, frontHand: [27, 17], backHand: [12, 22], frontFoot: [24, GROUND], scarfPhase: 3, scarfLift: 3 },
  strike1: { ...basePose(), lean: 4, frontHand: [29, 23], backHand: [13, 24], frontFoot: [25, GROUND], scarfPhase: 4, scarfLift: 2 },
  recover0: { ...basePose(), lean: 2, frontHand: [26, 28], backHand: [11, 25], scarfPhase: 5 },
  recover1: { ...basePose(), lean: 1, frontHand: [23, 27], backHand: [10, 26], scarfPhase: 6 },
  hurt1: { ...basePose(), lean: -4, bob: 1, frontHand: [22, 18], backHand: [6, 22], headTilt: -2, scarfPhase: 2, scarfLift: 3 },
  hurt2: { ...basePose(), lean: -1, frontHand: [23, 24], backHand: [8, 25], headTilt: -1, scarfPhase: 3 },
  roll0: { ...basePose(), bob: 8, crouch: 2, lean: 4, frontFoot: [24, GROUND], backFoot: [8, GROUND - 4], frontHand: [24, 32], backHand: [10, 29], scarfPhase: 1 },
  roll1: { ...basePose(), bob: 10, crouch: 2, lean: 1, frontFoot: [21, GROUND - 2], backFoot: [10, GROUND], frontHand: [21, 33], backHand: [12, 32], scarfPhase: 2 },
  roll2: { ...basePose(), bob: 9, crouch: 2, lean: -3, frontFoot: [17, GROUND], backFoot: [8, GROUND - 2], frontHand: [19, 30], backHand: [9, 33], scarfPhase: 3 },
  roll3: { ...basePose(), bob: 7, crouch: 3, lean: 3, frontFoot: [23, GROUND], backFoot: [12, GROUND - 2], frontHand: [24, 29], backHand: [12, 31], scarfPhase: 4 },
  crouch: { ...basePose(), bob: 7, crouch: 4, lean: 3, frontFoot: [24, GROUND], backFoot: [9, GROUND], frontHand: [26, 33], backHand: [12, 33], scarfPhase: 3.2 },
  idle0: { ...basePose(), bob: 0, scarfPhase: 0.2 },
  idle1: { ...basePose(), bob: -1, scarfPhase: 0.9, scarfLift: 1 },
  idle2: { ...basePose(), bob: -1, scarfPhase: 1.6 },
  idle3: { ...basePose(), bob: 0, scarfPhase: 2.2, scarfLift: -1 },
  run0: { ...basePose(), lean: 2, frontFoot: [23, GROUND], backFoot: [9, GROUND - 3], frontHand: [20, 24], backHand: [12, 28], scarfPhase: 0 },
  run1: { ...basePose(), lean: 2, bob: -1, frontFoot: [21, GROUND - 4], backFoot: [11, GROUND - 1], frontHand: [22, 22], backHand: [10, 27], scarfPhase: 0.8, scarfLift: 1 },
  run2: { ...basePose(), lean: 2, bob: -1, frontFoot: [17, GROUND - 3], backFoot: [13, GROUND], frontHand: [23, 21], backHand: [9, 25], scarfPhase: 1.5, scarfLift: 1 },
  run3: { ...basePose(), lean: 2, frontFoot: [16, GROUND], backFoot: [17, GROUND - 4], frontHand: [21, 24], backHand: [11, 23], scarfPhase: 2.2 },
  run4: { ...basePose(), lean: 2, frontFoot: [9, GROUND - 3], backFoot: [23, GROUND], frontHand: [18, 27], backHand: [12, 22], scarfPhase: 2.9, scarfLift: -1 },
  run5: { ...basePose(), lean: 2, bob: -1, frontFoot: [11, GROUND - 1], backFoot: [21, GROUND - 4], frontHand: [17, 28], backHand: [13, 21], scarfPhase: 3.6 },
  run6: { ...basePose(), lean: 2, bob: -1, frontFoot: [13, GROUND], backFoot: [17, GROUND - 3], frontHand: [19, 27], backHand: [13, 23], scarfPhase: 4.3, scarfLift: 1 },
  run7: { ...basePose(), lean: 2, frontFoot: [17, GROUND - 4], backFoot: [16, GROUND], frontHand: [22, 24], backHand: [10, 27], scarfPhase: 5 },
  jump0: { ...basePose(), lean: 1, bob: -1, frontFoot: [20, GROUND - 6], backFoot: [10, GROUND - 3], frontHand: [22, 18], backHand: [8, 21], scarfPhase: 0.5, scarfLift: 3 },
  jump1: { ...basePose(), lean: 1, bob: -2, frontFoot: [19, GROUND - 8], backFoot: [11, GROUND - 5], frontHand: [23, 19], backHand: [7, 20], scarfPhase: 1.4, scarfLift: 4 },
  fall0: { ...basePose(), lean: 0, bob: -1, frontFoot: [21, GROUND - 2], backFoot: [9, GROUND - 4], frontHand: [23, 23], backHand: [7, 22], scarfPhase: 2.4, scarfLift: 3 },
  fall1: { ...basePose(), lean: 0, bob: -1, frontFoot: [20, GROUND - 3], backFoot: [10, GROUND - 2], frontHand: [22, 25], backHand: [8, 24], scarfPhase: 3.1, scarfLift: 2 },
  land: { ...basePose(), bob: 3, lean: 2, crouch: 3, frontFoot: [21, GROUND], backFoot: [10, GROUND], frontHand: [23, 29], backHand: [8, 29], scarfPhase: 4.2 },
  hurt: { ...basePose(), bob: 0, lean: -3, headTilt: -1, frontFoot: [22, GROUND], backFoot: [10, GROUND - 1], frontHand: [24, 21], backHand: [7, 20], scarfPhase: 1.1, scarfLift: 2 },
  dead: { ...basePose(), prone: true },
  pound: { ...basePose(), bob: 1, lean: 1, frontFoot: [18, GROUND - 9], backFoot: [12, GROUND - 9], frontHand: [21, 16], backHand: [9, 16], scarfPhase: 0.2, scarfLift: 5 },
};

function hipY(p: RookPose): number {
  return 27 + p.bob + p.crouch;
}

function shoulderY(p: RookPose): number {
  return 17 + p.bob + p.crouch * 0.7;
}

function headY(p: RookPose): number {
  return 11 + p.bob + p.crouch * 0.6 + p.headTilt;
}

function drawBoot(ctx: Ctx, x: number, y: number, back: boolean): void {
  const c = back ? C.ink2 : C.ink;
  px(ctx, x - 3, y - 4, 6, 5, C.ink);
  px(ctx, x - 2, y - 3, 5, 3, back ? '#1a2024' : '#232b30');
  px(ctx, x - 1, y - 2, 4, 2, back ? '#101518' : '#161c21');
  // toe + worn steel cap
  px(ctx, x + 2, y - 2, 2, 2, back ? '#2a2a26' : C.rust2);
  px(ctx, x - 2, y - 4, 3, 1, back ? '#262d30' : '#39444a');
  px(ctx, x - 3, y, 6, 1, c);
}

function drawLeg(
  ctx: Ctx,
  hip: [number, number],
  knee: [number, number],
  foot: [number, number],
  back: boolean,
): void {
  const outline = C.ink;
  const thigh = back ? '#1b2226' : '#252e33';
  const shin = back ? '#161c20' : '#1f272c';
  line(ctx, hip[0], hip[1], knee[0], knee[1], outline, 5);
  line(ctx, knee[0], knee[1], foot[0], foot[1], outline, 5);
  line(ctx, hip[0], hip[1], knee[0], knee[1], thigh, 3);
  line(ctx, knee[0], knee[1], foot[0], foot[1], shin, 3);
  // knee pad
  px(ctx, knee[0] - 1, knee[1] - 1, 3, 2, back ? '#2b3438' : '#3a464b');
  dot(ctx, knee[0], knee[1] - 1, back ? '#384347' : '#56656a');
  drawBoot(ctx, foot[0], foot[1], back);
}

function drawArm(
  ctx: Ctx,
  shoulder: [number, number],
  elbow: [number, number],
  hand: [number, number],
  back: boolean,
): void {
  line(ctx, shoulder[0], shoulder[1], elbow[0], elbow[1], C.ink, 5);
  line(ctx, elbow[0], elbow[1], hand[0], hand[1], C.ink, 5);
  line(ctx, shoulder[0], shoulder[1], elbow[0], elbow[1], back ? '#202a2e' : '#2b373d', 3);
  line(ctx, elbow[0], elbow[1], hand[0], hand[1], back ? '#1b2428' : '#263136', 3);
  // glove
  px(ctx, hand[0] - 1, hand[1] - 1, 3, 3, back ? C.rust0 : C.rust1);
  dot(ctx, hand[0], hand[1] - 1, C.rust2);
}

function drawScarf(ctx: Ctx, p: RookPose, behind: boolean): void {
  if (!behind) return;
  const sx = CX + p.lean * 1.1 - 3;
  const sy = 15 + p.bob + p.crouch * 0.7;
  const len = 12;
  let prevX = sx;
  let prevY = sy;
  for (let i = 1; i <= len; i++) {
    const t = i / len;
    const wave = Math.sin(p.scarfPhase + t * 4.2) * (1.4 + t * 1.6);
    const x = sx - i;
    const y = sy + t * 1.5 - p.scarfLift * t - wave * 0.6;
    const th = t > 0.72 ? 1 : 2;
    line(ctx, prevX, prevY, x, y, C.ink, th + 2);
    line(ctx, prevX, prevY, x, y, t > 0.55 ? C.rust1 : C.rust2, th);
    if (i % 4 === 2) dot(ctx, x, y - 1, C.rust3);
    prevX = x;
    prevY = y;
  }
  // ragged tails
  for (let i = 0; i < 3; i++) {
    const tx = prevX + 1 + i * 2;
    const ty = prevY + i;
    line(ctx, prevX, prevY, tx, ty + 2 + (i % 2), C.rust0, 1);
  }
}

function drawBody(ctx: Ctx, p: RookPose): void {
  const sh = shoulderY(p);
  const hy = hipY(p);
  const rows = Math.round(hy - sh);
  const lean = p.lean;

  // ink silhouette
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const half = 5 + t * 3.4;
    const cx = CX + lean * (1 - t * 0.5);
    span(ctx, cx - half - 1, sh + i, half * 2 + 2, C.ink);
  }
  // tattered hem silhouette
  for (let i = 0; i < 5; i++) {
    const x = CX - 7 + i * 3;
    const h = i % 2 === 0 ? 4 : 2;
    px(ctx, x, hy, 3, h, C.ink);
  }

  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const half = 5 + t * 3.4;
    const cx = CX + lean * (1 - t * 0.5);
    const x = cx - half;
    span(ctx, x, sh + i, half * 2, i < 2 ? C.coat2 : i > rows - 4 ? C.coat0 : C.coat1);
    // right-side rim light
    if (i > 1) span(ctx, cx + half - 1, sh + i, 1, i < rows * 0.6 ? C.coatRim : C.coat2);
    // front fold shading
    if (i > rows * 0.45) span(ctx, x + half * 0.72, sh + i, 2, C.coat0);
  }

  // shoulder mantle
  for (let i = 0; i < 4; i++) {
    const w = 13 - i * 2;
    span(ctx, CX + lean - w / 2, sh - 1 + i, w, i === 0 ? C.coat2 : C.coat1);
  }
  px(ctx, CX + lean - 5, sh - 2, 10, 1, C.ink);

  // belt + buckle
  px(ctx, CX - 6 + lean * 0.4, hy - 4, 12, 2, C.ink);
  px(ctx, CX - 6 + lean * 0.4, hy - 3, 12, 1, C.rust0);
  px(ctx, CX + 3 + lean * 0.4, hy - 4, 2, 2, C.rust2);
  dot(ctx, CX + 3 + lean * 0.4, hy - 4, C.ember);

  // chest strap
  line(ctx, CX + lean + 4, sh + 2, CX - 1, hy - 5, C.rust0, 2);
  line(ctx, CX + lean + 4, sh + 2, CX - 1, hy - 5, C.rust1, 1);

  // patches & stitches
  const r = seeded(77 + Math.round(p.lean));
  for (let i = 0; i < 9; i++) {
    const x = CX - 5 + Math.floor(r() * 10);
    const y = sh + 4 + Math.floor(r() * (rows - 6));
    if (r() > 0.55) {
      px(ctx, x, y, 2, 1, C.coat0);
      dot(ctx, x + 1, y + 1, C.rust0);
    }
  }
  // hem dust
  for (let i = 0; i < 6; i++) {
    dot(ctx, CX - 7 + Math.floor(r() * 15), hy + 1 + Math.floor(r() * 3), C.rust0);
  }
}

function drawBackpack(ctx: Ctx, p: RookPose): void {
  const x = CX - 12 + Math.round(p.lean * 0.5);
  const y = 17 + p.bob + p.crouch * 0.6;
  // pack
  px(ctx, x, y, 8, 10, C.ink);
  px(ctx, x + 1, y + 1, 6, 8, C.rust0);
  px(ctx, x + 1, y + 1, 6, 3, '#5f3827');
  px(ctx, x + 1, y + 4, 6, 1, C.ink2);
  // lamp cage
  px(ctx, x, y + 4, 8, 6, C.ink);
  px(ctx, x + 1, y + 5, 6, 4, '#3a2a1c');
  px(ctx, x + 2, y + 6, 4, 2, C.emberDeep);
  px(ctx, x + 3, y + 6, 2, 2, C.ember);
  dot(ctx, x + 4, y + 6, C.emberHot);
  // straps
  line(ctx, x + 7, y + 2, x + 11, y - 2, C.ink, 2);
  line(ctx, x + 7, y + 8, x + 11, y + 11, C.ink, 2);
  line(ctx, x + 7, y + 2, x + 11, y - 2, C.rust1, 1);
  line(ctx, x + 7, y + 8, x + 11, y + 11, C.rust1, 1);
  // small tools
  px(ctx, x + 6, y - 3, 1, 4, C.steel1);
  dot(ctx, x + 6, y - 4, C.steel2);
  px(ctx, x + 2, y - 2, 2, 2, C.rust2);
}

function drawHead(ctx: Ctx, p: RookPose): void {
  const hx = CX + p.lean * 1.2;
  const hy = headY(p);

  // hood ink
  const rows = [
    [-6, 3],
    [-5, 5],
    [-4, 6],
    [-3, 6.5],
    [-2, 7],
    [-1, 7],
    [0, 7],
    [1, 7],
    [2, 6.5],
    [3, 6],
    [4, 5],
    [5, 4],
    [6, 3],
  ];
  for (const [dy, half] of rows) {
    span(ctx, hx - half - 1, hy + dy, half * 2 + 2, C.ink);
  }
  // back hood point
  for (let i = 0; i < 6; i++) {
    span(ctx, hx - 7 - i, hy + 1 + i, 3, C.ink);
  }

  // hood fill
  for (const [dy, half] of rows) {
    const h = half - 0.5;
    const tone = dy <= -4 ? C.coat2 : dy < 2 ? C.coat1 : C.coat0;
    span(ctx, hx - h, hy + dy, h * 2, tone);
    if (dy < 4) span(ctx, hx + h - 1, hy + dy, 1, C.coatRim);
  }
  for (let i = 0; i < 5; i++) {
    span(ctx, hx - 7 - i, hy + 2 + i, 2, i === 4 ? C.ink : C.coat0);
  }
  // hood fold
  line(ctx, hx - 5, hy - 3, hx - 7, hy + 3, C.ink2, 1);

  // respirator mask (bone plate)
  px(ctx, hx + 1, hy - 2, 5, 7, C.ink);
  px(ctx, hx + 1, hy - 1, 5, 6, C.boneMid);
  px(ctx, hx + 2, hy - 1, 4, 3, C.bone);
  px(ctx, hx + 2, hy + 2, 4, 2, C.boneMid);
  px(ctx, hx + 3, hy + 3, 2, 1, C.boneDark);
  // filter vents
  px(ctx, hx + 3, hy + 1, 1, 3, C.ink2);
  px(ctx, hx + 5, hy + 1, 1, 3, C.ink2);
  // side strap
  px(ctx, hx - 2, hy, 3, 1, C.rust0);
  px(ctx, hx - 1, hy - 1, 1, 1, C.rust2);

  // goggle lens
  px(ctx, hx + 1, hy - 5, 5, 3, C.ink);
  px(ctx, hx + 2, hy - 5, 4, 2, C.emberDeep);
  px(ctx, hx + 3, hy - 4, 3, 1, C.ember);
  dot(ctx, hx + 4, hy - 4, C.emberHot);
  dot(ctx, hx + 2, hy - 5, C.rust2);
  // hood brim
  span(ctx, hx - 3, hy - 6, 8, C.coat2);
  span(ctx, hx - 4, hy - 5, 2, C.ink);

  // scarf wrap at neck
  px(ctx, hx - 5, hy + 5, 10, 3, C.ink);
  px(ctx, hx - 5, hy + 6, 10, 1, C.rust0);
  px(ctx, hx - 3, hy + 5, 7, 2, C.rust2);
  px(ctx, hx - 1, hy + 7, 4, 1, C.rust1);
  // clasp
  px(ctx, hx + 3, hy + 6, 2, 2, C.steel2);
  dot(ctx, hx + 4, hy + 6, C.emberHot);

  // rim light along hood
  for (let i = 0; i < 6; i++) {
    dot(ctx, hx + 6 - (i > 3 ? i - 3 : 0), hy - 4 + i, C.coatRim);
  }
}

export function drawRook(ctx: Ctx, pose: RookPose): void {
  ctx.clearRect(0, 0, ROOK_W, ROOK_H);

  if (pose.prone) {
    // fallen silhouette
    px(ctx, 5, 30, 23, 6, C.ink);
    px(ctx, 7, 31, 19, 4, C.coat1);
    px(ctx, 20, 29, 7, 5, C.ink);
    px(ctx, 21, 30, 5, 3, C.coat2);
    px(ctx, 8, 33, 5, 2, C.rust0);
    px(ctx, 13, 33, 2, 2, C.rust2);
    px(ctx, 9, 27, 4, 3, C.emberDeep);
    dot(ctx, 10, 28, C.ember);
    dot(ctx, 24, 30, C.boneMid);
    return;
  }

  drawScarf(ctx, pose, true);
  const hy = hipY(pose);
  const sh = shoulderY(pose);

  // back leg
  const backHip: [number, number] = [CX - 2, hy - 1];
  drawLeg(
    ctx,
    backHip,
    [Math.round((backHip[0] + pose.backFoot[0]) / 2) - 1, Math.round((hy + pose.backFoot[1]) / 2)],
    pose.backFoot,
    true,
  );
  // back arm
  const backShoulder: [number, number] = [CX - 3 + pose.lean, sh + 1];
  drawArm(
    ctx,
    backShoulder,
    [backShoulder[0] - 2, (backShoulder[1] + pose.backHand[1]) / 2],
    pose.backHand,
    true,
  );

  drawBackpack(ctx, pose);
  drawBody(ctx, pose);
  drawHead(ctx, pose);

  // front leg
  const frontHip: [number, number] = [CX + 2, hy - 1];
  drawLeg(
    ctx,
    frontHip,
    [Math.round((frontHip[0] + pose.frontFoot[0]) / 2) + 1, Math.round((hy + pose.frontFoot[1]) / 2) - 1],
    pose.frontFoot,
    false,
  );

  // front arm
  const frontShoulder: [number, number] = [CX + 3 + pose.lean, sh + 1];
  drawArm(
    ctx,
    frontShoulder,
    [frontShoulder[0] + 2, (frontShoulder[1] + pose.frontHand[1]) / 2],
    pose.frontHand,
    false,
  );

  // lamp spill on cloak
  dot(ctx, CX - 6, hy - 2, C.emberDeep);
  dot(ctx, CX - 5, hy - 3, C.rust2);

  // dust on boots
  const r = seeded(31);
  for (let i = 0; i < 4; i++) {
    dot(ctx, 8 + Math.floor(r() * 14), GROUND - Math.floor(r() * 2), C.ink3);
  }
}

export const ROOK_ANIMS: { key: string; frames: string[]; frameRate: number; repeat: number }[] = [
  { key: 'attack-windup', frames: ['windup0', 'windup1'], frameRate: 16, repeat: 0 },
  { key: 'attack-active', frames: ['strike0', 'strike1'], frameRate: 20, repeat: 0 },
  { key: 'attack-recover', frames: ['recover0', 'recover1'], frameRate: 12, repeat: 0 },
  { key: 'roll', frames: ['roll0', 'roll1', 'roll2', 'roll3'], frameRate: 16, repeat: -1 },
  { key: 'crouch', frames: ['crouch'], frameRate: 1, repeat: -1 },
  { key: 'idle', frames: ['idle0', 'idle1', 'idle2', 'idle3'], frameRate: 5, repeat: -1 },
  { key: 'run', frames: ['run0', 'run1', 'run2', 'run3', 'run4', 'run5', 'run6', 'run7'], frameRate: 15, repeat: -1 },
  { key: 'jump', frames: ['jump0', 'jump1'], frameRate: 8, repeat: -1 },
  { key: 'fall', frames: ['fall0', 'fall1'], frameRate: 6, repeat: -1 },
  { key: 'land', frames: ['land'], frameRate: 8, repeat: 0 },
  { key: 'hurt', frames: ['hurt', 'hurt1', 'hurt2'], frameRate: 15, repeat: 0 },
  { key: 'dead', frames: ['dead'], frameRate: 8, repeat: 0 },
  { key: 'pound', frames: ['pound'], frameRate: 8, repeat: 0 },
];
