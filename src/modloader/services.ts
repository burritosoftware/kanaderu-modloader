const services = new Map<string, unknown>();

export function provideService(id: string, service: unknown): void {
  services.set(id, service);
}

// A provider can bind resources to the lifetime of the consuming mod.
export class ScopedService<T> {
  private instances = new WeakMap<AbortSignal, T>();
  private create: (signal: AbortSignal) => T;

  constructor(create: (signal: AbortSignal) => T) {
    this.create = create;
  }

  forConsumer(signal: AbortSignal): T {
    if (!this.instances.has(signal)) this.instances.set(signal, this.create(signal));
    return this.instances.get(signal)!;
  }
}

export function useService<T = unknown>(id: string, signal: AbortSignal): T | undefined {
  if (signal.aborted) return undefined;
  const service = services.get(id);
  return (service instanceof ScopedService ? service.forConsumer(signal) : service) as T | undefined;
}

export function dropService(id: string): void {
  services.delete(id);
}
