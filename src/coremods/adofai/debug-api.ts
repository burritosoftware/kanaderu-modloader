import type { KanaderuApi } from "../../modloader/types.ts";
import type { QolService } from "../qol/index.ts";
import { buildTimeline, parseAdoFai, unzip } from "./chart/index.ts";
import { adofaiService, state } from "./service.ts";
import { loadChartText, loadSongBytes } from "./ui/import-ui.ts";

export type DebugApi = {
  state: typeof state;
  parseAdoFai: typeof parseAdoFai;
  buildTimeline: typeof buildTimeline;
  unzip: typeof unzip;
  loadText(text: string): Promise<void>;
  loadSongBytes(bytes: Uint8Array | ArrayBuffer, name?: string): Promise<void>;
  seekTo(ts: number, opts?: { resume?: boolean | null }): number;
  songChartTime(): number | null;
  setScrollPct(v: unknown): number;
} & Partial<QolService>;

export function exposeDebugApi(loader: KanaderuApi): void {
  const api: DebugApi = {
    state,
    get setNoFail() { return loader.use<QolService>("qol")?.setNoFail; },
    get setAutoplay() { return loader.use<QolService>("qol")?.setAutoplay; },
    get setCombo() { return loader.use<QolService>("qol")?.setCombo; },
    get setNailSfx() { return loader.use<QolService>("qol")?.setNailSfx; },
    get setHammerSfx() { return loader.use<QolService>("qol")?.setHammerSfx; },
    get setBgSfx() { return loader.use<QolService>("qol")?.setBgSfx; },
    get setMuteSfx() { return loader.use<QolService>("qol")?.setMuteSfx; },
    parseAdoFai,
    buildTimeline,
    unzip,
    loadText(text) { return loadChartText(text); },
    loadSongBytes(bytes, name) { return loadSongBytes(bytes, name); },
    seekTo(ts, opts) { return adofaiService.seekTo(ts, opts); },
    songChartTime() { return adofaiService.songChartTime(); },
    setScrollPct(v) { return adofaiService.setScrollPct(v); }
  };
  window.__adofaiMod = api;
}

export function hideDebugApi(): void {
  try { delete window.__adofaiMod; } catch { window.__adofaiMod = undefined; }
}
