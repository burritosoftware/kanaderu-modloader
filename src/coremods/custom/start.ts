import { t } from "../../i18n/index.ts";
import {
  addSongClass,
  getSongH,
  hideSongBox,
  hideSongRanking,
  setFresh,
  setSong,
  setSongLast
} from "../../hooking/api.ts";
import { songDuration } from "./runtime/audio.ts";
import { BOARD_SEC, MAX_SECONDS, SCROLL_BPM, SCROLL_MAX } from "./runtime/constants.ts";
import { state } from "./runtime/state.ts";

export const CUSTOM_PREFIX = "kanaderu-custom:";

export type CustomSong = {
  id: string;
  name: string;
  by: string;
  h: number;
  n: number;
  bpm: number;
  up: number;
  end: number;
  q0: number[];
  ev: Record<number, unknown>;
  c: string[];
  lh: Record<string, unknown>;
  loud: Record<string, unknown>;
  mel: Record<string, unknown>;
};

export function isCustomSong(song: unknown): song is CustomSong {
  return !!song && typeof song === "object" && typeof (song as CustomSong).id === "string"
    && (song as CustomSong).id.startsWith(CUSTOM_PREFIX);
}

export function makeCustomSong(fallback = t("Custom")): CustomSong {
  const duration = Math.max(state.chart ? state.chart.endTime : 0, songDuration(), 1);
  const byTime = Math.ceil(duration / BOARD_SEC) + 16;
  const boards = Math.max(8, (state.lastBoard || 0) + 8, byTime);
  const maxBoards = Math.ceil(MAX_SECONDS / BOARD_SEC * (SCROLL_MAX / 100)) + 16;
  if (!Number.isSafeInteger(boards) || boards > maxBoards) {
    throw new RangeError("Custom song board count exceeds the supported limit");
  }
  const q0: number[] = [];
  const c: string[] = [];
  for (let i = 0; i <= boards; i++) q0.push(i * 16);
  for (let i = 0; i < boards; i++) c.push("................");
  const lastEighth = boards * 16;
  return {
    id: CUSTOM_PREFIX + state.sourceId,
    name: (state.chart && state.chart.song) || fallback,
    by: (state.chart && (state.chart.artist || state.chart.author)) || "",
    h: getSongH(),
    n: boards,
    bpm: SCROLL_BPM,
    up: 0,
    end: 0,
    q0,
    ev: { [lastEighth]: { p: [] } },
    c,
    lh: {},
    loud: {},
    mel: {}
  };
}

export function enterSongMode(song: CustomSong): void {
  hideSongBox();
  hideSongRanking();
  setSong(song);
  setSongLast(song);
  addSongClass();
  setFresh(false);
}
