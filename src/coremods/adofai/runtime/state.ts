import type { ChartTimeline } from "../chart/types.ts";

export type ModState = {
  chart: ChartTimeline | null;
  songBytes: Uint8Array | null;
  songName: string;
  buffer: AudioBuffer | null;
  source: AudioBufferSourceNode | null;
  songStarted: boolean;
  decoding: boolean;
  active: boolean;
  lastBoard: number;
  endTime: number;
  ac: AudioContext | null;
  startAt: number;
  songChart0: number;
  songCtx0: number;
  scrollPct: number;
  scrollDirty: boolean;
  wantCustom: boolean;
  relayout: boolean;
};

export const state: ModState = {
  chart: null,
  songBytes: null,
  songName: "",
  buffer: null,
  source: null,
  songStarted: false,
  decoding: false,
  active: false,
  lastBoard: 0,
  endTime: 0,
  ac: null,
  startAt: 0,
  songChart0: 0,
  songCtx0: 0,
  scrollPct: 100,
  scrollDirty: false,
  wantCustom: false,
  relayout: false
};

export const captured = { ac: null as AudioContext | null };

const listeners = new Set<() => void>();

export function onImporterChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function notifyImporter(): void {
  for (const listener of listeners) listener();
}
