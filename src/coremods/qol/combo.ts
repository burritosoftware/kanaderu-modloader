import type { KanaderuApi } from "../../modloader/types.ts";
import type { GameNote } from "../../hooking/types.ts";
import type { HudMeterParts } from "../../ui/index.ts";

const ROW_ID = "kanaderu-combo";

let meter: HudMeterParts | null = null;
let stylesDirty = true;
let shown = -1;
let combo = 0;

function mountCombo(api: KanaderuApi): void {
  const host = document.getElementById(api.GAME_DOM.hud);
  if (!host) return;
  if (!meter) {
    meter = api.ui.cloneHudMeter(ROW_ID);
    if (meter) meter.label.textContent = api.t("COMBO");
  }
  if (!meter) return;
  if (meter.row.parentElement !== host) {
    host.appendChild(meter.row);
    stylesDirty = true;
  }
  if (stylesDirty) {
    api.ui.syncHudMeter(meter);
    stylesDirty = false;
  }
}

export function noteGood(note?: GameNote): void {
  // A finished plate calls good once. Each plate nail is counted in noteShoot.
  if (note?.k === 5) return;
  combo++;
}

export function noteShoot(note: GameNote, previous: number): void {
  if (!previous && (note.st === 1 || note.st === 2)) combo++;
}

export function noteBad(): void {
  combo = 0;
}

export function comboValue(api: KanaderuApi): number {
  if (api.original("good") && api.original("bad") && api.original("shoot")) return combo;
  return Math.max(0, api.getStreak() | 0);
}

export function syncCombo(api: KanaderuApi): void {
  mountCombo(api);
  if (!meter) return;
  const next = comboValue(api);
  if (next === shown) return;
  shown = next;
  meter.value.textContent = next.toLocaleString("en-US");
}

export function localizeCombo(api: KanaderuApi): void {
  stylesDirty = true;
  if (meter) meter.label.textContent = api.t("COMBO");
}

export function resetCombo(): void {
  stylesDirty = true;
  shown = -1;
  combo = 0;
}

export function hideCombo(): void {
  stylesDirty = true;
  meter?.row.remove();
  meter = null;
  shown = -1;
}
