import {
  callDrive,
  callPullOn,
  getHams,
  getNotes,
  readEasy
} from "../../../hooking/api.ts";
import type { GameNote } from "../../../hooking/types.ts";
import { chartNotes } from "../notes.ts";
import { state } from "./state.ts";

export function resetAutoplay(): void {
  if (!state.chart) return;
  state.scrollDirty = false;
  for (const note of state.chart.notes) {
    note.autoHit = false;
    note.seen = 0;
  }
}

function autoHit(note: GameNote): boolean {
  const lane = note.l || 0;
  const hammer = getHams()[lane] && getHams()[lane].u;
  if (!hammer || hammer.hold) return false;
  const ts = note.tp;
  if (note.k === 4) {
    note.hd = 1;
    hammer.hold = note;
    hammer.pid = "adofai-auto";
    hammer.tick = 0;
    callPullOn(note, ts);
    state.holding = true;
    return true;
  }
  const ez = readEasy(note.bd.i);
  callDrive(note, ts, hammer, ez);
  return note.st === 1;
}

export function runAutoplay(ts: number): void {
  if (!state.chart) return;
  for (const src of state.chart.notes) {
    if (src.t > ts) break;
    if (src.autoHit) continue;
    const note = chartNotes(getNotes()).find((n) => n.custom === src);
    if (!note) continue;
    if (note.st || note.hd) {
      src.autoHit = true;
      continue;
    }
    if (!autoHit(note)) break;
    src.autoHit = true;
  }
}
