import { MAX_SECONDS } from "./runtime/constants.ts";
import type { LocInput } from "../../i18n/index.ts";

export type NoteInput = { t: number; scale?: number } & (
  | { kind: "tap"; type?: 1 | 2 | 3 | 6 }
  | { kind: "plate"; end: number; count: number; type?: 5 }
  | { kind: "hold"; end: number; type?: 4 }
);

// The game creates repeated 3D labels across the full plate at spawn.
export function validPlate(note: Extract<NoteInput, { kind: "plate" }>): boolean {
  return note.end > note.t && note.end - note.t <= 16 &&
    Number.isInteger(note.count) && note.count >= 2 && note.count <= 64;
}

export type ChartNote = NoteInput & { autoHit?: boolean; seen?: number };
export type HoldNote = Extract<ChartNote, { kind: "hold" }>;

export type ChartInput = {
  song: string;
  artist?: string;
  author?: string;
  stars?: number;
  notes: readonly NoteInput[];
  endTime?: number;
  pitch?: number;
  volume?: number;
};

export type CustomChart = Omit<Required<ChartInput>, "notes" | "stars"> & { notes: ChartNote[]; stars?: number };

export type SourceOptions = {
  id: string;
  title?: LocInput;
  hint?: LocInput;
  color?: string;
  badge?: "new" | "endless" | LocInput;
  onEmpty?(): void;
};

export type SongSource = {
  set(chart: ChartInput, audio?: Uint8Array | Blob | AudioBuffer | null): void;
  clear(): void;
  play(): void;
  dispose(): void;
};

export function validateDuration(seconds: number): void {
  if (!Number.isFinite(seconds) || Math.abs(seconds) > MAX_SECONDS) {
    throw new RangeError("Custom song exceeds the 24-hour limit");
  }
}

export function normalizeChart(input: ChartInput): CustomChart {
  const { song, artist = "", author = "", stars, pitch = 1, volume = 1 } = input;
  let endTime = input.endTime ?? 0;
  if (typeof song !== "string" || typeof artist !== "string" || typeof author !== "string" ||
      !Array.isArray(input.notes) ||
      !Number.isFinite(endTime) || !Number.isFinite(pitch) || pitch <= 0 ||
      !Number.isFinite(volume) || volume < 0) throw new Error("Invalid custom chart");
  if (stars !== undefined && (!Number.isInteger(stars) || stars < 1 || stars > 10)) {
    throw new RangeError("Chart stars must be an integer from 1 to 10");
  }
  validateDuration(endTime);
  const notes = input.notes.map((note: NoteInput, i) => {
    const end = note.kind === "tap" ? note.t : note.end;
    if (!Number.isFinite(note.t) || !Number.isFinite(end) || end < note.t ||
        (note.scale !== undefined && (!Number.isFinite(note.scale) || note.scale <= 0)) ||
        (note.kind === "hold" ? (note.type ?? 4) !== 4 :
          note.kind === "plate" ? (note.type ?? 5) !== 5 || !validPlate(note) :
          note.kind !== "tap" || ![1, 2, 3, 6].includes(note.type ?? 1))) {
      throw new Error("Invalid custom note at index " + i);
    }
    validateDuration(note.t);
    validateDuration(end);
    endTime = Math.max(endTime, end);
    return { ...note };
  });
  notes.sort((a, b) => a.t - b.t);
  let release = -Infinity;
  let previous: NoteInput | undefined;
  for (const note of notes) {
    if ((previous?.kind === "plate" && note.t <= previous.end) ||
        (note.kind === "plate" && previous && note.t <= (previous.kind === "tap" ? previous.t : previous.end))) {
      throw new Error("Overlapping plate notes are not supported");
    }
    previous = note;
    if (note.kind === "tap") continue;
    if (note.t < release) throw new Error("Overlapping holds are not supported");
    release = note.end;
  }
  return { song, artist, author, stars, pitch, volume, notes, endTime: Math.max(0, endTime) };
}
