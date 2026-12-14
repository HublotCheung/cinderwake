// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { emptyInput, type InputState } from './types';
export interface DeviceLevels {
  left: boolean;
  right: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
  attack: boolean;
  interact: boolean;
  roll?: boolean;
  guard?: boolean;
  skill1?: boolean;
  skill2?: boolean;
}
export function sampleGamepad(state: DeviceLevels): InputState {
  return {
    ...emptyInput(),
    left: state.left,
    right: state.right,
    down: state.down,
    jumpDown: state.jump,
    run: state.run,
    attackHeld: state.attack,
    interactHeld: state.interact,
    rollHeld: !!state.roll,
    guardHeld: !!state.guard,
    skill1Held: !!state.skill1,
    skill2Held: !!state.skill2,
  };
}
