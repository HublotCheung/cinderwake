// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export class ObjectPool<T> {
  private readonly free: T[] = [];
  private readonly checkedOut = new Set<T>();

  constructor(
    private readonly factory: () => T,
    private readonly reset: (o: T) => void,
    warm = 0,
  ) {
    if (!Number.isSafeInteger(warm) || warm < 0) throw new RangeError('Invalid pool warm count');
    for (let i = 0; i < warm; i++) {
      const item = factory();
      reset(item);
      this.free.push(item);
    }
  }

  acquire(): T {
    const item = this.free.length ? this.free.pop()! : this.factory();
    this.checkedOut.add(item);
    return item;
  }

  /** Ignore foreign/double releases so an object can never be leased twice. */
  release(item: T): void {
    if (!this.checkedOut.has(item)) return;
    this.reset(item);
    this.checkedOut.delete(item);
    this.free.push(item);
  }

  /** Available objects; active leases are excluded. */
  discard(item: T): void {
    this.checkedOut.delete(item);
    const index = this.free.indexOf(item);
    if (index >= 0) this.free.splice(index, 1);
  }

  get size(): number {
    return this.free.length;
  }
}
