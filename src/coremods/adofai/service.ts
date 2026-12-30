import type { ChartTimeline } from "./chart/types.ts";
import { songChartTime } from "./runtime/audio.ts";
import { nowSafe, scrubMax, seekTo } from "./runtime/clock.ts";
import { setScrollPct } from "./runtime/spawn.ts";
import { onImporterChange, state } from "./runtime/state.ts";

export type AdoFaiService = {
  chart(): ChartTimeline | null;
  active(): boolean;
  startAt(): number;
  scrollPct(): number;
  setScrollPct(value: unknown): number;
  seekTo(ts: number, opts?: { resume?: boolean | null }): number;
  songChartTime(): number | null;
  scrubMax(): number;
  now(): number;
  onChange(listener: () => void): () => void;
};

export const adofaiService: AdoFaiService = {
  chart() { return state.chart; },
  active() { return state.active; },
  startAt() { return state.startAt; },
  scrollPct() { return state.scrollPct; },
  setScrollPct(value) { return setScrollPct(value); },
  seekTo(ts, opts) { return seekTo(ts, opts); },
  songChartTime() { return songChartTime(); },
  scrubMax() { return scrubMax(); },
  now() { return nowSafe(); },
  onChange(listener) { return onImporterChange(listener); }
};
