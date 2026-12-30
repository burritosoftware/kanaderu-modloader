const services = new Map<string, unknown>();

export function provideService(id: string, service: unknown): void {
  services.set(id, service);
}

export function useService<T = unknown>(id: string): T | undefined {
  return services.get(id) as T | undefined;
}

export function dropService(id: string): void {
  services.delete(id);
}
