import type { KanaderuApi } from "../../modloader/types.ts";
import { log } from "./log.ts";
import { chartNotes, type ChartGameNote } from "./notes.ts";
import { startSong, stopSong } from "./runtime/audio.ts";
import { clearAt, nowSafe, restoreStart, songStillPlaying } from "./runtime/clock.ts";
import {
  boardOf,
  hookedAddRow,
  chartRows,
  refreshLastBoard,
  relayoutScroll,
  scrollPosition,
  syncNativeScroll,
  syncScroll
} from "./runtime/spawn.ts";
import { notifyChange, state } from "./runtime/state.ts";
import { refreshRows, playSong } from "./song-list.ts";
import { enterSongMode, isCustomSong, makeCustomSong } from "./start.ts";

function customPlan() {
  return { c: "", lv: 1, two: false, n: 0, p: -1, up: 2, hb: 0, side: 0, both: false };
}

function resetChartFlags(): void {
  if (!state.chart) return;
  state.scrollDirty = false;
  for (const note of state.chart.notes) {
    note.autoHit = false;
    note.seen = 0;
  }
}

function takeNextBoard(api: KanaderuApi): number {
  const value = api.getNextB();
  api.setNextB(value + 1);
  return value;
}

function endCustomRun(api: KanaderuApi): void {
  stopSong();
  state.active = false;
  state.startAt = 0;
  notifyChange();
  try { api.callSongEnd(); } catch (err) {
    log.error("Could not finish the custom song", err);
  }
}

export function registerCustomHooks(api: KanaderuApi): void {
  // SONG survives into results, after active playback has already stopped.
  const unranked = () => state.active || isCustomSong(api.getSong());
  let restoreRanking: (() => void) | undefined;
  function setUnranked(on: boolean) {
    if (!on) {
      restoreRanking?.();
      restoreRanking = undefined;
      return;
    }
    const button = document.getElementById(api.GAME_DOM.rankingButton) as HTMLButtonElement | null;
    const notice = document.getElementById(api.GAME_DOM.rankingNotice);
    if (button) {
      const { hidden, disabled } = button;
      restoreRanking ??= () => { button.hidden = hidden; button.disabled = disabled; };
      button.hidden = button.disabled = true;
    }
    if (notice) notice.hidden = true;
  }

  if (api.original("songRk")) api.hook("songRk", (next, on) => {
    if (!on || !unranked()) return next(on);
  });
  if (api.original("rkNote")) api.hook("rkNote", (next, on) => next(on && !unranked()));

  api.hook("plan", (next, i) => {
    if (!state.active) return next(i);
    return customPlan();
  });
  api.hook("chart", (next, i) => {
    if (!state.active) return next(i);
    return chartRows(i);
  });
  api.hook("addRow", (next, i) => hookedAddRow(i, next));
  api.hook("grow", (next, ts) => {
    if (!state.active) return next(ts);
    const B = boardOf(ts);
    const md = api.getMd();
    // Native addRow stops at SONG.n. A speed increase can move the last
    // note past that boundary. Preserve the song reference held by QOL.
    const song = api.getSong();
    if (isCustomSong(song) && state.lastBoard >= song.n) Object.assign(song, makeCustomSong(song.name));
    // When seeking or changing speed inside a long plate, rebuild its
    // starting board once, without allocating every intervening board.
    if (!api.getBoards().length && api.getNextB() > 0) {
      const plate = state.chart?.notes.find(n => n.kind === "plate" && n.t <= ts && n.end >= ts);
      if (plate && boardOf(plate.t) < api.getNextB()) api.callAddRow(boardOf(plate.t));
    }
    while (api.getNextB() <= B + md.ahead && api.getNextB() <= state.lastBoard + md.ahead) {
      api.callAddRow(takeNextBoard(api));
    }
    // Keep the plate's origin alive without retaining every board it crosses.
    const boards = api.getBoards();
    for (let i = 0; !state.relayout && i < boards.length && boards[i].i < B - 2;) {
      const b = boards[i];
      if (chartNotes(b.ns).some(n => !n.st && (n.hd ||
          (n.custom && n.custom.kind !== "tap" && ts <= n.custom.end + 0.3)))) {
        i++;
        continue;
      }
      boards.splice(i, 1);
      for (const n of b.ns as ChartGameNote[]) if (n.custom && n.st) n.custom.seen = n.st;
      api.callFreeRow(b);
      const live = api.getNotes();
      for (let n = live.length - 1; n >= 0; n--) {
        if (live[n].bd === b) live.splice(n, 1);
      }
    }
  });
  api.hook("drum", (next, ts) => {
    if (!state.active) return next(ts);
    if (api.getMode() !== "snap") startSong(ts);
  });
  api.hook("start", (next, h) => {
    stopSong();
    const custom = !!state.chart && state.wantCustom;
    state.wantCustom = false;
    state.active = custom;
    setUnranked(custom);
    resetChartFlags();
    if (state.active) {
      if (!isCustomSong(api.getSong())) enterSongMode(makeCustomSong());
      api.markDebugUsed();
      state.endTime = state.chart!.endTime;
      refreshLastBoard();
      api.original("buildRun")?.();
    }
    const result = next(h);
    if (state.active) api.markDebugUsed();
    if (state.active) restoreStart();
    notifyChange();
    return result;
  });
  api.hook("buildRun", (next) => {
    stopSong();
    resetChartFlags();
    return next();
  });
  if (api.original("strikeAt")) api.hook("strikeAt", (next, ts, lane, pid) => {
    if (!state.active) return next(ts, lane, pid);
    const x = state.scrollDirty ? api.getLines()?.[0]?.position.x : undefined;
    return api.withStrikePosition(ts, x ?? scrollPosition(ts), () => next(ts, lane, pid));
  });
  api.hook("snap", (next, q, x) => {
    // No Fail can cancel the break. Stop the custom source only after
    // the game accepts it, leaving the animation and results to Kanaderu.
    const result = next(q, x);
    if (state.active && api.getMode() === "snap") stopSong();
    return result;
  });
  api.hook("finish", (next, c) => {
    if (state.active && c && nowSafe() < clearAt()) return;
    if (state.active) {
      if (!c || !songStillPlaying()) stopSong();
      endCustomRun(api);
      return;
    }
    if (!c || !songStillPlaying()) stopSong();
    const result = next(c);
    state.active = false;
    notifyChange();
    return result;
  });
  api.hook("tick", (next, dt) => {
    if (state.scrollDirty && state.active && (api.getMode() === "play" || api.getMode() === "wait" || api.getMode() === "pause")) {
      relayoutScroll(nowSafe());
    }
    next(dt);
    const mode = api.getMode();
    if (mode === "snap" || mode === "srt") {
      if (isCustomSong(api.getSong())) syncNativeScroll();
      return;
    }
    if (!state.active) return;
    const ts = nowSafe();
    syncScroll(ts);
    try { api.callPoseHammer(dt, ts); } catch { /* ignore */ }
    notifyChange();
    if (api.getMode() === "play" && ts > clearAt()) endCustomRun(api);
  });
  api.hook("audioOn", (next) => {
    next();
    const ctx = api.getAc();
    if (ctx) state.ac = ctx;
  });
  api.hook("audioFresh", (next) => {
    next();
    const ctx = api.getAc();
    if (ctx) state.ac = ctx;
  });
  api.hook("pauseRun", (next) => {
    stopSong();
    return next();
  });
  api.hook("resumeRun", (next) => {
    state.songStarted = false;
    return next();
  });
  api.hook("boardDone", (next, i) => {
    if (!state.active) return next(i);
    api.markDebugUsed();
    return next(i);
  });
  api.hook("toTitle", (next) => {
    stopSong();
    state.active = false;
    state.wantCustom = false;
    state.startAt = 0;
    setUnranked(false);
    const result = next();
    refreshRows();
    notifyChange();
    return result;
  });
  if (api.original("songGo")) {
    api.hook("songGo", (next, song) => {
      if (isCustomSong(song)) {
        playSong(song.id);
        return;
      }
      state.wantCustom = false;
      return next(song);
    });
  }
  if (api.original("songEnd")) {
    api.hook("songEnd", (next) => {
      if (!unranked()) return next();
      setUnranked(true);
      if (state.active) {
        stopSong();
        state.active = false;
        state.startAt = 0;
        notifyChange();
      }
      return api.withUnrankedSongResult(next);
    });
  }
  if (api.original("songList")) {
    api.hook("songList", (next, h) => {
      const result = next(h);
      refreshRows();
      return result;
    });
  }
  if (api.original("i18nDom")) {
    api.hook("i18nDom", (next) => {
      next();
      refreshRows();
    });
  }
}
