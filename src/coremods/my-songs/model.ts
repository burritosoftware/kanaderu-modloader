import { normalizeChart, type ChartInput, type NoteInput } from "../custom/types.ts";
import { MAX_SECONDS } from "../custom/runtime/constants.ts";

export type Nail = 1 | 2 | 3 | 4;
export type Project = ChartInput & {
  bpm: number;
  offsetMs: number;
  grid: number;
  audioName: string;
  artist: string;
  endTime: number;
};

export const grids = [1, 2, 3, 4, 6, 8, 0];
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const endOf = (note: NoteInput) => note.kind === "hold" ? note.end : note.t;
export const nailType = (note: NoteInput): Nail => note.kind === "hold" ? 4 : note.type ?? 1;

export function createNote(type: Nail, t: number, end: number, scale = 1): NoteInput {
  return type === 4 ? { kind: "hold", t, end, scale } : { kind: "tap", type, t, scale };
}

// Notes occupy one lane. A second hold may begin at the release instant.
export function validateNotes(notes: readonly NoteInput[]): void {
  let prev: NoteInput | undefined;
  for (const n of notes) {
    if (n.t < 0 || endOf(n) > MAX_SECONDS || !Number.isFinite(n.t) || !Number.isFinite(endOf(n)) ||
        (n.kind === "hold" && n.end <= n.t) || (n.scale ?? 1) < 0.1 || (n.scale ?? 1) > 4) {
      throw new Error("range");
    }
    if (prev && (n.t < endOf(prev) || (n.t === endOf(prev) && (n.kind === "tap" || prev.kind === "tap")))) {
      throw new Error("collision");
    }
    prev = n;
  }
}

export function readProject(value: unknown): Project {
  if (!value || typeof value !== "object") throw new Error("invalid");
  const data = value as Project;
  const chart = normalizeChart(data);
  const { bpm = 120, grid = 2, offsetMs = 0, audioName = "", endTime = 0 } = data;
  if (!Number.isFinite(bpm) || bpm < 10 || bpm > 1000 || !grids.includes(grid) ||
      !Number.isFinite(offsetMs) || Math.abs(offsetMs) > MAX_SECONDS * 1000 ||
      typeof audioName !== "string" || endTime < 0 || chart.pitch !== 1 || chart.volume > 1) {
    throw new Error("invalid");
  }
  validateNotes(chart.notes);
  const notes = chart.notes.map(n => createNote(nailType(n), n.t, endOf(n), n.scale));
  return { ...chart, notes, endTime, bpm, grid, offsetMs, audioName };
}

export function duration(p: Project, audio = 0): number {
  return Math.max(p.endTime, audio, p.notes.length ? endOf(p.notes[p.notes.length - 1]) : 0);
}

export function chartForPlay(p: Project, fallback: string): ChartInput {
  return { song: p.song.trim() || fallback, artist: p.artist, author: p.author, stars: p.stars, notes: p.notes,
    endTime: duration(p), volume: p.volume };
}
