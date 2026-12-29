import { SFX_KEYS, calibrationActive, getBusMus, getMode } from "../../../hooking/api.ts";
import { state } from "./state.ts";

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
  if (state.muteSfx) return true;
  if (kind === "nail") return !state.nailSfx;
  if (kind === "hammer") return !state.hammerSfx;
  return !state.bgSfx;
}

export function setMuteSfx(on: boolean): void {
  state.muteSfx = !!on;
  const button = document.getElementById("adofai-mute-sfx");
  const group = document.getElementById("adofai-sfx");
  if (button) {
    button.textContent = state.muteSfx ? "Unmute all SFX" : "Mute all SFX";
    button.setAttribute("aria-pressed", String(state.muteSfx));
  }
  if (group) {
    group.classList.toggle("muted", state.muteSfx);
    for (const input of group.querySelectorAll("input")) input.disabled = state.muteSfx;
  }
}
