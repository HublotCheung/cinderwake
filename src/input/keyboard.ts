// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { emptyInput, type InputState } from './types';

export const keyboardBindings = {
  left: 'LEFT',
  right: 'RIGHT',
  up: 'UP',
  down: 'DOWN',
  a: 'A',
  d: 'D',
  w: 'W',
  s: 'S',
  space: 'SPACE',
  z: 'Z',
  k: 'K',
  l: 'L',
  f: 'F',
  x: 'X',
  shift: 'SHIFT',
  esc: 'ESC',
  p: 'P',
  m: 'M',
  j: 'J',
  c: 'C',
  e: 'E',
  u: 'U',
  i: 'I',
  v: 'V',
};
const jumpCodes = ['Space', 'KeyZ', 'KeyW', 'ArrowUp'];
export class KeyboardAdapter {
  private queued = emptyInput();
  record(code: string, down: boolean, repeat: boolean, downHeld: boolean): void {
    if (repeat) return;
    if (jumpCodes.includes(code)) {
      this.queued[down ? 'jumpPressed' : 'jumpReleased'] = true;
      if (down && downHeld) this.queued.dropPressed = true;
    }
    if (down && (code === 'KeyJ' || code === 'KeyC')) this.queued.attackPressed = true;
    if (down && code === 'KeyE') this.queued.interactPressed = true;
    if (down && (code === 'KeyK' || code === 'KeyL')) this.queued.rollPressed = true;
    if (down && code === 'KeyF') this.queued.guardPressed = true;
    if (down && code === 'KeyU') this.queued.skill1Pressed = true;
    if (down && code === 'KeyI') this.queued.skill2Pressed = true;
  }
  sample(keys: Record<string, { isDown: boolean }>): InputState {
    const held = (...names: string[]) => names.some((name) => keys[name]?.isDown);
    const result = {
      ...this.queued,
      left: held('left', 'a'),
      right: held('right', 'd'),
      down: held('down', 's'),
      jumpDown: held('space', 'z', 'w', 'up'),
      rollHeld: held('k', 'l'),
      guardHeld: held('f'),
      skill1Held: held('u'),
      skill2Held: held('i'),
      run: held('shift', 'x'),
      attackHeld: held('j', 'c'),
      interactHeld: held('e'),
    };
    this.reset();
    return result;
  }
  reset(): void {
    this.queued = emptyInput();
  }
}
