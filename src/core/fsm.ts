// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type FsmEvent = string;
export interface FsmConfig<S extends string, E extends FsmEvent> {
  initial: S;
  transitions: Record<S, Partial<Record<E, S>>>;
  onEnter?: Partial<Record<S, (ctx: unknown) => void>>;
  onExit?: Partial<Record<S, (ctx: unknown) => void>>;
}

export class Fsm<S extends string, E extends FsmEvent> {
  private current: S;
  private sending = false;

  constructor(private readonly cfg: FsmConfig<S, E>) {
    this.current = cfg.initial;
    cfg.onEnter?.[this.current]?.(undefined);
  }

  get state(): S {
    return this.current;
  }

  can(event: E): boolean {
    return this.cfg.transitions[this.current]?.[event] !== undefined;
  }

  /** Invalid and reentrant transitions leave state untouched. Self edges reenter. */
  send(event: E, ctx?: unknown): boolean {
    if (this.sending) return false;
    const next = this.cfg.transitions[this.current]?.[event];
    if (next === undefined) return false;
    this.sending = true;
    try {
      this.cfg.onExit?.[this.current]?.(ctx);
      this.current = next;
      this.cfg.onEnter?.[next]?.(ctx);
      return true;
    } finally {
      this.sending = false;
    }
  }
}
