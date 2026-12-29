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
  noFail: boolean;
  autoplay: boolean;
  nailSfx: boolean;
  hammerSfx: boolean;
  bgSfx: boolean;
  muteSfx: boolean;
  menuOpen: boolean;
  lastBoard: number;
  endTime: number;
  ac: AudioContext | null;
  holding: boolean;
  startAt: number;
  scrubbing: boolean;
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
  noFail: false,
  autoplay: false,
  nailSfx: true,
  hammerSfx: true,
  bgSfx: true,
  muteSfx: false,
  menuOpen: true,
  lastBoard: 0,
  endTime: 0,
  ac: null,
  holding: false,
  startAt: 0,
  scrubbing: false,
  songChart0: 0,
  songCtx0: 0,
  scrollPct: 100,
  scrollDirty: false,
  wantCustom: false,
  relayout: false
};

export const captured = { ac: null as AudioContext | null };
