import { SFX_KEYS, calibrationActive, getBusMus, getMode } from "../../hooking/api.ts";

export type SfxState = {
  nailSfx: boolean;
  hammerSfx: boolean;
  bgSfx: boolean;
  muteSfx: boolean;
};

export const sfxState: SfxState = {
  nailSfx: true,
  hammerSfx: true,
  bgSfx: true,
  muteSfx: false
};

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

function sfxKind(k: unknown, bus: unknown): "music" | "nail" | "hammer" | "bg" {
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

export function shouldMuteSfx(k: unknown, bus: unknown): boolean {
  const kind = sfxKind(k, bus);
  if (kind === "music") return false;
  if (sfxState.muteSfx) return true;
  if (kind === "nail") return !sfxState.nailSfx;
  if (kind === "hammer") return !sfxState.hammerSfx;
  return !sfxState.bgSfx;
}

export function setMuteSfx(on: boolean): void {
  sfxState.muteSfx = !!on;
}
