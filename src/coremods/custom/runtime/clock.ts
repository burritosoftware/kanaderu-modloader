import {
  callAudioOn,
  callFreeRow,
  callGrow,
  callHeldOff,
  callLabel,
  callPauseRun,
  callPicReset,
  debugApi,
  gameHud,
  getAc,
  getBoards,
  getMode,
  getNotes,
  getPz,
  readLatency,
  readNow,
  setBoards,
  setClkA,
  setClkP,
  setCur,
  setLatV,
  setMade,
  setMode,
  setNextB,
  setNotes,
  setPz,
  setSimT,
  setT0
} from "../../../hooking/api.ts";
import type { HoldNote } from "../types.ts";
import { chartNotes } from "../notes.ts";
import { songDuration, startSong, stopSong } from "./audio.ts";
import { BOARD_SEC } from "./constants.ts";
import { boardOf, pictureStage, syncScroll } from "./spawn.ts";
import { notifyChange, state } from "./state.ts";

let holdChart: typeof state.chart = null;
let holdNotes: HoldNote[] = [];

function chartHolds(): HoldNote[] {
  if (!state.chart) {
    holdChart = null;
    holdNotes = [];
    return holdNotes;
  }
  if (holdChart !== state.chart) {
    holdChart = state.chart;
    holdNotes = state.chart.notes.filter((note): note is HoldNote => note.kind === "hold");
  }
  return holdNotes;
}

export function nowSafe(): number {
  try { return readNow(); } catch {
    const api = debugApi();
    return api && typeof api.t === "number" ? api.t : 0;
  }
}

export function visualTime(ts: number): number {
  if (!state.chart) return ts;
  let shift = 0;
  for (const note of chartHolds()) {
    if (ts <= note.t) break;
    if (ts < note.end) return ts - shift - (ts - note.t);
    shift += note.end - note.t;
  }
  return ts - shift;
}

export function clearAt(): number {
  const noteEnd = (state.endTime || 0) + 1.2;
  const songEnd = songDuration();
  return songEnd > 0 ? Math.max(noteEnd, songEnd + 0.15) : noteEnd;
}

export function songStillPlaying(): boolean {
  if (!state.source || !state.buffer) return false;
  const ctx = getAc() || state.ac;
  if (!ctx) return false;
  return nowSafe() < songDuration() - 0.02;
}

export function scrubMax(): number {
  if (!state.chart) return 0;
  return Math.max(songDuration(), state.chart.endTime || 0, 0.001);
}

function markPassed(ts: number): void {
  if (state.chart) {
    for (const src of state.chart.notes) {
      const end = src.kind === "tap" ? src.t : src.end;
      src.autoHit = end < ts - 0.01;
      src.seen = src.autoHit ? 1 : 0;
    }
  }
  for (const note of chartNotes(getNotes())) {
    if (!note.custom || !(note.custom.kind === "plate" ? note.tp < ts - 0.01 : note.custom.autoHit)) continue;
    note.st = note.st || 1;
    note.hd = 0;
    note.y = note.run?.y ?? 0;
    if (note.g) note.g.position.y = note.y;
  }
}

function rebuildAt(ts: number): void {
  callHeldOff();
  for (const board of getBoards().slice()) callFreeRow(board);
  setBoards([]);
  setNotes([]);
  const board = boardOf(Math.max(0, ts));
  state.scrollDirty = false;
  setNextB(Math.max(-2, board - 2));
  const stage = Math.max(0, Math.floor(Math.max(0, ts) / BOARD_SEC));
  setCur(stage);
  setMade(stage);
  callPicReset(pictureStage(stage));
  try { callLabel(); } catch { /* ignore */ }
  callGrow(ts);
  markPassed(ts);
  syncScroll(ts);
}

export function setClock(ts: number): void {
  setSimT(ts);
  setClkP(0);
  try { setLatV(-1); } catch { /* ignore */ }
  const ctx = getAc();
  if (ctx) {
    setClkA(ctx.currentTime);
    const lat = readLatency();
    setT0(ctx.currentTime - ts - lat);
  }
  const pause = getPz();
  if (pause) pause.ts = ts;
}

type SeekOptions = { resume?: boolean | null };

export function seekTo(raw: number, opts?: SeekOptions): number {
  return applySeek(raw, opts, false);
}

// The lead-in contains no chart progress. Re-anchor the existing run
// without rebuilding boards, changing Again or marking a scrubber seek.
export function skipLeadIn(): void {
  if (!state.active || (state.chart?.notes[0]?.t ?? 0) < 0 ||
      (getMode() !== "wait" && getMode() !== "play") || nowSafe() >= 0) return;
  stopSong();
  setClock(0);
  startSong(0);
}

export function restoreStart(): void {
  if (state.startAt > 0.05) applySeek(state.startAt, { resume: true }, true);
}

function applySeek(raw: number, opts: SeekOptions | undefined, restoring: boolean): number {
  const max = scrubMax();
  const ts = Math.max(0, Math.min(max || 0, Number(raw) || 0));
  if (!state.chart) return 0;
  const mode = getMode();
  if (!state.active || (mode !== "play" && mode !== "wait" && mode !== "pause")) {
    state.startAt = ts;
    notifyChange();
    return ts;
  }
  const before = mode === "pause" ? getPz()?.ts ?? nowSafe() : nowSafe();
  const resumeAfter = opts && opts.resume != null
    ? !!opts.resume
    : mode === "play" || mode === "wait";
  if (mode === "play" || mode === "wait") {
    try { callPauseRun(); } catch { /* ignore */ }
  }
  stopSong();
  rebuildAt(ts);
  setClock(ts);
  state.songStarted = false;
  state.startAt = ts;
  if (resumeAfter) {
    try { callAudioOn(); } catch { /* ignore */ }
    setMode("play");
    setClock(ts);
    setPz(null);
    gameHud();
    startSong(nowSafe());
  } else {
    const pause = getPz();
    if (pause) pause.ts = ts;
  }
  notifyChange(!restoring && Math.abs(ts - before) > 0.001 ? "seek" : undefined);
  return ts;
}
