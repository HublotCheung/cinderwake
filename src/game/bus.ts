// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
type Handler = (payload?: unknown) => void;

class Bus {
  private map = new Map<string, Set<Handler>>();

  on(event: string, fn: Handler): () => void {
    if (!this.map.has(event)) this.map.set(event, new Set());
    this.map.get(event)!.add(fn);
    return () => this.map.get(event)?.delete(fn);
  }

  off(event: string, fn: Handler): void {
    this.map.get(event)?.delete(fn);
  }

  emit(event: string, payload?: unknown): void {
    this.map.get(event)?.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[bus] ${event}`, err);
      }
    });
  }
}

export const bus = new Bus();
