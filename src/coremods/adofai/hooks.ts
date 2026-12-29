import type { HookApi } from "../../hooking/api.ts";
import { chartNotes, type ChartGameNote } from "./notes.ts";
import { resetAutoplay, runAutoplay } from "./runtime/autoplay.ts";
import { startSong, stopSong } from "./runtime/audio.ts";
import { clearAt, nowSafe, seekTo, songStillPlaying } from "./runtime/clock.ts";
import { SCROLL_BPM } from "./runtime/constants.ts";
import { clearMadeSound, markMadeSound, setSfxScope, shouldMuteSfx } from "./runtime/sfx.ts";
import {
  boardOf,
  hookedAddRow,
  notesForBoard,
  pictureStage,
  refreshLastBoard,
  relayoutScroll,
  syncScroll
} from "./runtime/spawn.ts";
import { state } from "./runtime/state.ts";
import { updateScrubber } from "./ui/panel.ts";
import { installSongButton, refreshSongButton } from "./ui/song-list.ts";

function customPlan() {
  return { c: "", lv: 1, two: false, n: 0, p: -1, up: 2, hb: 0, side: 0, both: false };
}

function customRunWanted(stockSongActive: HookApi["stockSongActive"]): boolean {
  if (!state.chart) return false;
  if (state.wantCustom) return true;
  return !stockSongActive();
}

function takeNextBoard(api: HookApi): number {
  const value = api.getNextB();
  api.setNextB(value + 1);
  return value;
}

export function registerAdoFaiHooks(api: HookApi): void {
  api.hook("plan", (next, i) => {
    if (!state.active) return next(i);
    return customPlan();
  });
  api.hook("chart", (next, i) => {
    if (!state.active) return next(i);
    return notesForBoard(i).map((n) => [0, n.type || (n.kind === "hold" ? 4 : 1), 0]);
  });
  api.hook("addRow", (next, i) => hookedAddRow(i, next));
  api.hook("grow", (next, ts) => {
    if (!state.active) return next(ts);
    const B = boardOf(ts);
    const md = api.getMd();
    while (api.getNextB() <= B + md.ahead && api.getNextB() <= state.lastBoard + md.ahead) {
      api.callAddRow(takeNextBoard(api));
    }
    while (!state.relayout && api.getBoards().length && api.getBoards()[0].i < B - 2) {
      if (api.getBoards()[0].ns.some((n) => n.hd && !n.st)) break;
      if (chartNotes(api.getBoards()[0].ns).some((n) => n.custom && n.custom.kind === "hold" && !n.st && ts < n.custom.end)) break;
      const b = api.getBoards().shift()!;
      for (const n of b.ns as ChartGameNote[]) if (n.custom && n.st) n.custom.seen = n.st;
      api.callFreeRow(b);
      const live = api.getNotes();
      for (let n = live.length - 1; n >= 0; n--) {
        if (live[n].bd === b) live.splice(n, 1);
      }
    }
    if (!state.relayout && state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) runAutoplay(ts);
  });
  api.hook("drum", (next, ts) => {
    if (!state.active) return next(ts);
    startSong(ts);
  });
  api.hook("start", (next, h) => {
    stopSong();
    const custom = customRunWanted(api.stockSongActive);
    if (!custom) state.wantCustom = false;
    state.active = custom;
    state.holding = false;
    resetAutoplay();
    if (state.active) {
      api.clearStockSong();
      api.markDebugUsed();
      state.endTime = state.chart!.endTime;
      refreshLastBoard();
      try {
        const buildRun = api.original("buildRun");
        if (buildRun) buildRun();
      } catch { /* ignore */ }
    }
    const result = next(h);
    if (state.active) api.markDebugUsed();
    try {
      if (api.getMode() !== "title") state.wantCustom = false;
    } catch {
      state.wantCustom = false;
    }
    if (state.active && state.startAt > 0.05) seekTo(state.startAt, { resume: true });
    return result;
  });
  api.hook("buildRun", (next) => {
    stopSong();
    state.holding = false;
    resetAutoplay();
    return next();
  });
  api.hook("hurt", (next, p, x) => {
    next(p, x);
    if (state.noFail && p) p.hp = Math.min(p.hp || 0, Math.max(0, api.getMd().life - 1));
  });
  api.hook("snap", (next, q, x) => {
    if (state.noFail) return;
    return next(q, x);
  });
  api.hook("finish", (next, c) => {
    if (state.active && c && nowSafe() < clearAt()) return;
    if (!c || !songStillPlaying()) stopSong();
    const result = next(c);
    state.active = false;
    return result;
  });
  api.hook("tick", (next, dt) => {
    if (state.scrollDirty && state.active && (api.getMode() === "play" || api.getMode() === "wait" || api.getMode() === "pause")) {
      relayoutScroll(nowSafe());
    }
    if (state.active && state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) {
      runAutoplay(nowSafe());
    }
    next(dt);
    if (!state.active) return;
    const ts = nowSafe();
    syncScroll(ts);
    try { api.callPoseHammer(dt, ts); } catch { /* ignore */ }
    if (state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) runAutoplay(ts);
    updateScrubber(ts);
    if (api.getMode() === "play" && ts > clearAt()) {
      try { api.callFinish(true); } catch { /* ignore */ }
    }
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
    setSfxScope("bg");
    let result: unknown;
    try { result = next(); } finally { setSfxScope(""); }
    state.songStarted = false;
    return result;
  });
  api.hook("label", (next) => {
    const saved = api.getMade();
    let result: unknown;
    try {
      if (state.active) api.setMade(pictureStage(saved));
      result = next();
    } finally {
      api.setMade(saved);
    }
    markMadeSound();
    return result;
  });
  api.hook("boardDone", (next, i) => {
    if (!state.active) return next(i);
    api.markDebugUsed();
    const bpm = api.readBpmOf(i + 1, SCROLL_BPM);
    const P = 60 / (bpm || SCROLL_BPM);
    api.setMade(i + 1);
    api.callScBoard(i);
    const stage = pictureStage(api.getMade());
    const last = pictureStage(1e9);
    const pic = api.getPic();
    if (api.getMade() > last && pic && pic.n === stage) {
      api.setPopAt(api.getTm() + P * 0.8);
      return;
    }
    api.callPicGo(stage, P * 1.6);
    api.setPopAt(api.getTm() + P * 0.8);
    api.callSetBack(api.readPlaceSky(stage));
  });
  api.hook("hit", (next, k, vol, rate, when, bus) => {
    const mute = shouldMuteSfx(k, bus);
    clearMadeSound();
    if (mute) return;
    return next(k, vol, rate, when, bus);
  });
  api.hook("toTitle", (next) => {
    stopSong();
    state.active = false;
    state.wantCustom = false;
    state.scrubbing = false;
    const result = next();
    refreshSongButton();
    return result;
  });
  if (api.original("songList")) {
    api.hook("songList", (next, h) => {
      const result = next(h);
      installSongButton();
      return result;
    });
  }
}
