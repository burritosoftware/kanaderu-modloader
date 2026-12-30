import type { CustomChart } from "../types.ts";

export type ModState = {
  chart: CustomChart | null;
  songBytes: Uint8Array | Blob | null;
  sourceId: string | null;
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
  sourceId: null,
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

export type ChangeListener = (reason?: "seek") => void;
const listeners = new Set<ChangeListener>();

export function onChange(listener: ChangeListener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function notifyChange(reason?: "seek"): void {
  for (const listener of listeners) {
    try { listener(reason); } catch (error) { console.error("[Kanaderu:custom] Listener failed", error); }
  }
}
