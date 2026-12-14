// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { emptyInput, edgeKeys, type InputLevels, type InputState } from './types';

/** Aggregate device levels before diffing so releasing one device cannot cut another. */
export function diffInput(previous: InputLevels, current: InputLevels): InputState {
  const jumpPressed = current.jumpDown && !previous.jumpDown;
  return {
    ...current,
    jumpPressed,
    jumpReleased: previous.jumpDown && !current.jumpDown,
    attackPressed: current.attackHeld && !previous.attackHeld,
    rollPressed: current.rollHeld && !previous.rollHeld,
    guardPressed: current.guardHeld && !previous.guardHeld,
    skill1Pressed: current.skill1Held && !previous.skill1Held,
    skill2Pressed: current.skill2Held && !previous.skill2Held,
    interactPressed: current.interactHeld && !previous.interactHeld,
    dropPressed: jumpPressed && current.down,
  };
}

/** Events survive frames without a simulation step, but fire once during catch-up. */
export function queueInput(pending: InputState, next: InputState): InputState {
  const result = { ...next };
  for (const key of edgeKeys) result[key] ||= pending[key];
  return result;
}
export function consumeEdges(input: InputState): void {
  for (const key of edgeKeys) input[key] = false;
}

export class InputAggregator {
  private previous: InputLevels = emptyInput();
  sample(...devices: InputState[]): InputState {
    const merged = emptyInput();
    for (const device of devices) {
      for (const key of Object.keys(merged) as (keyof InputState)[]) merged[key] ||= device[key];
    }
    const result = queueInput(merged, diffInput(this.previous, merged));
    // A device releasing while another still holds jump must not cut the jump.
    result.jumpReleased &&= !merged.jumpDown;
    this.previous = { ...merged };
    return result;
  }
  reset(): void {
    this.previous = emptyInput();
  }
}
