import { log } from "./log.ts";

const KEY = "kanaderu-disabled-mods";

export function readDisabledIds(): string[] {
  const injected = window.__kanaderuDisabled;
  if (Array.isArray(injected)) return injected.filter((id) => typeof id === "string");
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch (err) {
    log.warn("Could not read disabled mod flags", err);
    return [];
  }
}

export function writeDisabledIds(ids: string[]): void {
  window.__kanaderuDisabled = ids.slice();
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (err) {
    log.warn("Could not persist disabled mod flags", err);
  }
}
