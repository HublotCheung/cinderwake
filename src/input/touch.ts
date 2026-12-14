// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { diffInput, queueInput } from './aggregator';
import { sampleGamepad, type DeviceLevels } from './gamepad';
import { emptyInput } from './types';
/** Pointer event capture preserves taps shorter than a rendered frame. */
export class TouchAdapter {
  private previous = emptyInput();
  private queued = emptyInput();
  record(state: DeviceLevels): void {
    const current = sampleGamepad(state);
    this.queued = queueInput(this.queued, diffInput(this.previous, current));
    this.previous = current;
  }
  sample(state: DeviceLevels) {
    this.record(state);
    const result = this.queued;
    this.queued = emptyInput();
    return result;
  }
  reset(): void {
    this.previous = emptyInput();
    this.queued = emptyInput();
  }
}
export const touchAdapter = new TouchAdapter();
