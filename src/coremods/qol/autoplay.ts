import {
  callDrive,
  callPullOn,
  getHams,
  getNotes,
  readEasy
} from "../../hooking/api.ts";
import type { GameNote } from "../../hooking/types.ts";
import { chartNotes } from "../adofai/notes.ts";
import type { AdoFaiService } from "../adofai/service.ts";

export function runAutoplay(service: AdoFaiService, ts: number): void {
  const chart = service.chart();
  if (!chart) return;
  const live = new Map<unknown, GameNote>();
  for (const note of chartNotes(getNotes())) {
    if (note.custom) live.set(note.custom, note);
  }
  for (const src of chart.notes) {
    if (src.t > ts) break;
    if (src.autoHit) continue;
    const note = live.get(src);
    if (!note) continue;
    if (note.st || note.hd) {
      src.autoHit = true;
      continue;
    }
    if (!autoHit(note)) break;
    src.autoHit = true;
  }
}

function autoHit(note: GameNote): boolean {
  const lane = note.l || 0;
  const hammers = getHams();
  const hammer = hammers[lane] && hammers[lane].u;
  if (!hammer || hammer.hold) return false;
  const ts = note.tp;
  if (note.k === 4) {
    note.hd = 1;
    hammer.hold = note;
    hammer.pid = "adofai-auto";
    hammer.tick = 0;
    callPullOn(note, ts);
    return true;
  }
  const ez = readEasy(note.bd.i);
  callDrive(note, ts, hammer, ez);
  return note.st === 1;
}
