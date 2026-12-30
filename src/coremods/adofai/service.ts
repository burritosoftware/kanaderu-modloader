import type { CustomService } from "../custom/service.ts";
import type { SongSource } from "../custom/types.ts";
import type { ChartTimeline } from "./chart/types.ts";

let playback: CustomService;
let source: SongSource | undefined;

export const state = {
  chart: null as ChartTimeline | null,
  songBytes: null as Uint8Array | null,
  songName: "",
  buffer: null as AudioBuffer | null,
  get active() { return adofaiService.active(); },
  get startAt() { return adofaiService.startAt(); },
  get scrollPct() { return playback.scrollPct(); }
};

export function connect(service: CustomService, onEmpty: () => void): void {
  playback = service;
  source = service.registerSource({
    id: "adofai",
    title: "ADOFAI Chart",
    hint: "Load in the ADOFAI menu",
    onEmpty
  });
  publishChart();
}

export function disconnect(): void {
  source?.dispose();
  source = undefined;
}

export type ImportData = Pick<typeof state, "chart" | "songBytes" | "songName" | "buffer">;

export function publishChart(data: ImportData = state): void {
  const chart = data.chart;
  if (!chart) return source?.clear();
  source?.set({
    song: chart.song,
    artist: chart.artist,
    author: chart.author,
    endTime: chart.endTime,
    pitch: chart.pitch,
    volume: chart.volume,
    notes: chart.notes.map(note => note.kind === "hold"
      ? { kind: "hold", t: note.t, end: note.end }
      : { kind: "tap", t: note.t, type: note.type,
          scale: note.twirl && note.type === 3 ? 1.22 : 1 })
  }, data.buffer ?? data.songBytes);
}

// The core validates a snapshot before replacing its row. Commit the
// importer state only after that succeeds, including on session restore.
export function commitImport(changes: Partial<ImportData>): void {
  const next = { ...state, ...changes };
  publishChart(next);
  Object.assign(state, changes);
}

export function decodeSong(bytes: Uint8Array): Promise<AudioBuffer | null> {
  return playback.decode(bytes);
}

function selected(): boolean {
  return playback.sourceId() === "adofai";
}

export const adofaiService = {
  chart: () => state.chart,
  active: () => selected() && playback.isCustomTrack(),
  startAt: () => selected() ? playback.startAt() : 0,
  scrollPct: () => playback.scrollPct(),
  setScrollPct: (value: unknown) => playback.setScrollPct(value),
  seekTo: (ts: number, opts?: { resume?: boolean | null }) => selected() ? playback.seekTo(ts, opts) : 0,
  songChartTime: () => selected() ? playback.songChartTime() : null,
  scrubMax: () => selected() ? playback.scrubMax() : 0,
  now: () => playback.now(),
  onChange: (listener: () => void) => playback.onChange(listener)
};

export type AdoFaiService = typeof adofaiService;
