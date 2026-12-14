// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface InputLevels {
  left: boolean;
  right: boolean;
  down: boolean;
  jumpDown: boolean;
  run: boolean;
  attackHeld: boolean;
  rollHeld: boolean;
  guardHeld: boolean;
  skill1Held: boolean;
  skill2Held: boolean;
  interactHeld: boolean;
}
export interface InputState extends InputLevels {
  jumpPressed: boolean;
  jumpReleased: boolean;
  attackPressed: boolean;
  rollPressed: boolean;
  guardPressed: boolean;
  skill1Pressed: boolean;
  skill2Pressed: boolean;
  interactPressed: boolean;
  dropPressed: boolean;
}
export const edgeKeys = [
  'jumpPressed',
  'jumpReleased',
  'attackPressed',
  'rollPressed',
  'guardPressed',
  'skill1Pressed',
  'skill2Pressed',
  'interactPressed',
  'dropPressed',
] as const;
export const emptyInput = (): InputState => ({
  left: false,
  right: false,
  down: false,
  jumpDown: false,
  run: false,
  attackHeld: false,
  rollHeld: false,
  guardHeld: false,
  skill1Held: false,
  skill2Held: false,
  interactHeld: false,
  jumpPressed: false,
  jumpReleased: false,
  attackPressed: false,
  rollPressed: false,
  guardPressed: false,
  skill1Pressed: false,
  skill2Pressed: false,
  interactPressed: false,
  dropPressed: false,
});
