import type { KanaderuApi } from "../../modloader/types.ts";
import type { HudMeterParts } from "../../ui/index.ts";

const ROW_ID = "kanaderu-combo";

let meter: HudMeterParts | null = null;
let shown = -1;

function mountCombo(api: KanaderuApi): void {
  const host = document.getElementById(api.GAME_DOM.hud);
  if (!host) return;
  if (!meter) {
    meter = api.ui.cloneHudMeter(ROW_ID);
    if (meter) meter.label.textContent = api.t("COMBO");
  }
  if (!meter) return;
  api.ui.syncHudMeter(meter);
  if (meter.row.parentElement !== host) host.appendChild(meter.row);
}

export function syncCombo(api: KanaderuApi): void {
  mountCombo(api);
  if (!meter) return;
  const next = Math.max(0, api.getStreak() | 0);
  if (next === shown) return;
  shown = next;
  meter.value.textContent = String(next);
}

export function localizeCombo(api: KanaderuApi): void {
  if (meter) meter.label.textContent = api.t("COMBO");
}

export function resetCombo(): void {
  shown = -1;
}

export function hideCombo(): void {
  meter?.row.remove();
  meter = null;
  shown = -1;
}
