import { SFX_KEYS, calibrationActive, getBusMus, getMode } from "../../hooking/api.ts";
import { qolSettings } from "./storage.ts";

export type SfxChannel = "nail" | "hammer" | "bg";

let madeSound = false;
let sfxScope = "";

export function markMadeSound(): void {
  madeSound = true;
  queueMicrotask(() => { madeSound = false; });
}

export function clearMadeSound(): void {
  madeSound = false;
}

export function setSfxScope(scope: string): void {
  sfxScope = scope;
}

function sfxKind(k: unknown, bus: unknown): "music" | SfxChannel {
  if (madeSound || sfxScope === "bg") return "bg";
  try {
    if (calibrationActive()) return "music";
    if (bus && bus === getBusMus()) return "music";
  } catch { /* ignore */ }
  const mode = getMode();
  if (mode === "title" || mode === "result" || mode === "pull") return "bg";
  const key = String(k || "");
  if (SFX_KEYS.nail.test(key) || SFX_KEYS.nailExact.has(key)) return "nail";
  if (SFX_KEYS.hammer.has(key)) return "hammer";
  return "bg";
}

export function sfxGain(k: unknown, bus: unknown): number {
  const kind = sfxKind(k, bus);
  if (kind === "music") return 1;
  const settings = qolSettings();
  return settings.muteSfx || !settings[`${kind}Sfx`] ? 0 : settings[`${kind}Volume`] / 100;
}
