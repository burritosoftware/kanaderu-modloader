import {
  callDrive,
  callGunOn,
  callPullOn,
  getHams,
  getNotes,
  readEasy
} from "../../hooking/api.ts";
import type { GameNote } from "../../hooking/types.ts";
import { chartNotes } from "../custom/notes.ts";
import type { CustomService } from "../custom/service.ts";

export function runAutoplay(service: CustomService, ts: number): void {
  const chart = service.chart();
  if (!chart) return;
  const live = new Map<unknown, GameNote>();
  for (const note of chartNotes(getNotes())) {
    if (note.custom && (!note.run || (!note.st && !live.has(note.custom)))) live.set(note.custom, note);
  }
  for (const src of chart.notes) {
    if (src.t > ts) break;
    if (src.autoHit) continue;
    const note = live.get(src);
    if (!note || note.tp > ts) continue;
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
  if (note.k === 5) {
    if (!note.run) return false;
    if (!hammer.gun) callGunOn(note, hammer);
    return hammer.gun?.r === note.run || !!note.st;
  }
  if (note.k === 4) {
    note.hd = 1;
    hammer.hold = note;
    hammer.pid = "custom-auto";
    hammer.tick = 0;
    callPullOn(note, ts);
    return true;
  }
  const ez = readEasy(note.bd.i);
  callDrive(note, ts, hammer, ez);
  return note.st === 1;
}
