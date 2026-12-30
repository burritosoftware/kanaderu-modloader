import { buildTimeline, parseAdoFai, unzip } from "./chart/index.ts";
import { songChartTime } from "./runtime/audio.ts";
import { seekTo } from "./runtime/clock.ts";
import { setScrollPct } from "./runtime/spawn.ts";
import { state } from "./runtime/state.ts";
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
  setNoFail?(v: boolean): void;
  setAutoplay?(v: boolean): void;
  setCombo?(v: boolean): void;
  setNailSfx?(v: boolean): void;
  setHammerSfx?(v: boolean): void;
  setBgSfx?(v: boolean): void;
  setMuteSfx?(v: boolean): void;
};

export function exposeDebugApi(): void {
  const api: DebugApi = {
    state,
    parseAdoFai,
    buildTimeline,
    unzip,
    loadText(text) { return loadChartText(text); },
    loadSongBytes(bytes, name) { return loadSongBytes(bytes, name); },
    seekTo(ts, opts) { return seekTo(ts, opts); },
    songChartTime() { return songChartTime(); },
    setScrollPct(v) { return setScrollPct(v); }
  };
  window.__adofaiMod = api;
}

export function hideDebugApi(): void {
  try { delete window.__adofaiMod; } catch { window.__adofaiMod = undefined; }
}

export function extendDebugApi(extra: Partial<DebugApi>): void {
  const current = window.__adofaiMod as DebugApi | undefined;
  if (!current) return;
  Object.assign(current, extra);
}
