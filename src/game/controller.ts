// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { bus } from './bus';

export type ControllerFamily = 'xbox' | 'nintendo' | 'playstation';
export interface PadState {
  connected: boolean;
  family: ControllerFamily;
  left: boolean;
  right: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
  attack: boolean;
  interact: boolean;
  roll: boolean;
  guard: boolean;
  skill1: boolean;
  skill2: boolean;
}
export const padState: PadState = {
  connected: false, family: 'xbox', left: false, right: false,
  down: false, jump: false, run: false, attack: false, interact: false, roll: false, guard: false,
  skill1: false, skill2: false,
};
export function controllerFamily(id: string): ControllerFamily {
  if (/nintendo|switch|joy.con|057e/i.test(id)) return 'nintendo';
  if (/sony|playstation|dualsense|dualshock|054c/i.test(id)) return 'playstation';
  return 'xbox';
}
export function samplePad(pad: Gamepad | null): PadState {
  const pressed = (n: number) => !!pad?.buttons[n]?.pressed;
  const x = pad?.axes[0] ?? 0;
  const y = pad?.axes[1] ?? 0;
  return {
    connected: !!pad, family: controllerFamily(pad?.id ?? ''),
    left: x < -0.2 || pressed(14), right: x > 0.2 || pressed(15),
    down: y > 0.55 || pressed(13), jump: pressed(0),
    run: pressed(5), attack: pressed(2),
    roll: pressed(1), guard: pressed(4),
    skill1: pressed(6), skill2: pressed(7),
    interact: pressed(3),
  };
}

/** Polls outside Phaser so paused scenes and every DOM menu remain operable. */
export function initControllers(): void {
  let previous = new Set<string>();
  let repeatAt = 0;
  let lastId = '';
  let activeIndex = -1;
  const tick = () => {
    const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => !!p?.connected);
    const active = pads.find(p => p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > 0.3));
    if (active) activeIndex = active.index;
    const pad = pads.find(p => p.index === activeIndex) ?? pads[0] ?? null;
    Object.assign(padState, samplePad(pad));
    const id = pad?.id ?? '';
    if (id !== lastId) {
      const disconnected = !!lastId && !id;
      lastId = id;
      previous.clear();
      bus.emit('controller:change', { ...padState, disconnected });
    }
    const pressed = (n: number) => !!pad?.buttons[n]?.pressed;
    const next = new Set<string>();
    if ((pad?.axes[1] ?? 0) < -0.5 || pressed(12)) next.add('up');
    if (padState.down) next.add('down');
    if (padState.left) next.add('left');
    if (padState.right) next.add('right');
    if (pressed(padState.family === 'nintendo' ? 1 : 0)) next.add('confirm');
    if (pressed(padState.family === 'nintendo' ? 0 : 1)) next.add('back');
    if (pressed(9)) next.add('pause');
    if (pressed(8)) next.add('journal');
    if (pressed(10)) next.add('heal');
    if (pressed(11)) next.add('build');
    const now = performance.now();
    for (const action of next) {
      const fresh = !previous.has(action);
      const navigation = ['up', 'down', 'left', 'right'].includes(action);
      if (fresh || (navigation && now > repeatAt)) {
        bus.emit('controller:action', { action });
        if (navigation) repeatAt = now + (fresh ? 330 : 130);
      }
    }
    previous = next;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
