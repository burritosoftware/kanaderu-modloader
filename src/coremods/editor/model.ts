import type { NoteInput } from "../custom/types.ts";
import { MAX_SECONDS } from "../custom/runtime/constants.ts";
import { clamp, createNote, endOf, nailType, validateNotes, type Project } from "../my-songs/model.ts";
export { clamp, createNote, endOf, nailType, chartForPlay, duration, grids, type Nail, type Project } from "../my-songs/model.ts";

export const round = (v: number) => Math.round(v * 1000000) / 1000000;
export const beat = (p: Project) => 60 / p.bpm;
export const step = (p: Project) => p.grid ? beat(p) / p.grid : 0.01;

export function snap(p: Project, time: number): number {
  const offset = p.offsetMs / 1000;
  const t = p.grid ? offset + Math.round((time - offset) / step(p)) * step(p) : time;
  return clamp(round(t), 0, MAX_SECONDS);
}

export function blank(): Project {
  return { song: "", artist: "", notes: [], bpm: 120, grid: 2, offsetMs: 0, endTime: 0, audioName: "" };
}

export function moveNote(note: NoteInput, t: number): NoteInput {
  return createNote(nailType(note), t, round(t + endOf(note) - note.t), note.scale, note.kind === "plate" ? note.count : undefined);
}

export function editNote(p: Project, index: number, note?: NoteInput): Project {
  const notes = p.notes.slice();
  if (index >= 0) notes.splice(index, 1);
  if (note) {
    const next = notes.findIndex(n => n.t >= note.t);
    notes.splice(next < 0 ? notes.length : next, 0, note);
  }
  validateNotes(notes);
  return { ...p, notes };
}

export class History {
  project: Project;
  private past: Project[] = [];
  private future: Project[] = [];

  constructor(p: Project = blank()) { this.project = p; }
  get canUndo() { return !!this.past.length; }
  get canRedo() { return !!this.future.length; }

  commit(next: Project): void {
    this.past.push(this.project);
    if (this.past.length > 80) this.past.shift();
    this.future.length = 0;
    this.project = next;
  }

  travel(redo: boolean): boolean {
    const next = (redo ? this.future : this.past).pop();
    if (!next) return false;
    (redo ? this.past : this.future).push(this.project);
    this.project = next;
    return true;
  }
}
