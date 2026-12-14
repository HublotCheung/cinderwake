// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type BossState = 'sleep' | 'intro' | 'idle' | 'walk' | 'windup' | 'slam' | 'recover' | 'volley' | 'dashwindup' | 'charge' | 'summon' | 'hurt' | 'dead';
export const BOSS_TIMING = {
  intro: 1.5, firstWalk: 1.1, walk: .9, idle: .35, slam: 3,
  slamRecover: .75, slamRecoverVariance: .3, volleyRecover: .9,
  charge: .6, chargeRecover: .7, edgeRecover: .6, summonRecover: 1, hurtRecover: .8,
  walkSpeed: [34, 44, 58], chargeSpeed: [180, 180, 230],
  slamVelocity: -330, slamGravity: 1500, arenaMargin: 40, closeDistance: 120,
} as const;
export interface BossPattern { state: BossState; duration: number; chapterCue: boolean; roar: boolean }
export function choosePattern(chapter: number, phase: number, count: number, close: boolean, roll: number): BossPattern {
  let state: BossState = 'windup', duration = .65;
  if (chapter === 1) { state = count % 2 === 0 ? 'dashwindup' : 'volley'; duration = .7; }
  if (chapter === 2) { state = count % 2 ? 'summon' : 'volley'; duration = .8; }
  if (chapter === 3) {
    if (phase === 1) duration = .36;
    else if (phase === 2) { state = roll < .45 ? 'windup' : 'volley'; duration = roll < .45 ? .32 : .5; }
    else if (roll < .3) duration = .28;
    else if (roll < .58) { state = 'volley'; duration = .4; }
    else if (roll < .75 && close) { state = 'dashwindup'; duration = .55; }
    else { state = 'summon'; duration = .5; }
  }
  return { state, duration, chapterCue: chapter < 3, roar: chapter === 3 && count % 4 === 0 };
}
export function bossPhase(hp: number, maxHp: number): number {
  return hp <= Math.ceil(maxHp / 3) ? 3 : hp <= Math.ceil(maxHp * 2 / 3) ? 2 : 1;
}
export function bossMood(state: BossState): string {
  return state === 'walk' ? 'walk' : ['windup', 'dashwindup', 'volley', 'summon'].includes(state) ? 'windup'
    : ['slam', 'charge'].includes(state) ? 'attack' : ['recover', 'hurt'].includes(state) ? 'recover' : 'idle';
}
