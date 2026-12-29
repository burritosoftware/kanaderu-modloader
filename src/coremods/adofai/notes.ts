import type { GameNote } from "../../hooking/types.ts";
import type { ChartNote } from "./chart/types.ts";

export type ChartGameNote = GameNote & { custom?: ChartNote };

export function chartNotes(notes: GameNote[]): ChartGameNote[] {
  return notes as ChartGameNote[];
}
