import type { ChartNote } from "../chart/types.ts";
import { chartNotes, type ChartGameNote } from "../notes.ts";
import {
  callDent,
  callFreeRow,
  callGrow,
  callRnd,
  getBb,
  getBoards,
  getFat,
  getHams,
  getLines,
  getMd,
  getMh,
  getMn,
  getNailG,
  getNextB,
  getNotes,
  getNt,
  getOld,
  getOldN,
  getSpb,
  lastPicture,
  readNsOf,
  setBoards,
  setNextB,
  setNotes,
  three
} from "../../../hooking/api.ts";
import type { GameBoard, GameNote } from "../../../hooking/types.ts";
import {
  BOARD_SEC,
  SCROLL_BPM,
  SCROLL_MAX,
  SCROLL_MIN,
  SCROLL_SLIDER_MAX,
  SCROLL_SLIDER_MIN
} from "./constants.ts";
import { visualTime } from "./clock.ts";
import { songDuration } from "./audio.ts";
import { state } from "./state.ts";

export function pictureStage(n: number): number {
  const last = lastPicture() ?? n;
  const stage = Number(n);
  if (!Number.isFinite(stage)) return 0;
  return Math.max(0, Math.min(stage, last));
}

export function scrollScale(): number {
  return state.scrollPct / 100;
}

export function boardSec(): number {
  return BOARD_SEC / scrollScale();
}

export function boardOf(time: number): number {
  return Math.max(0, Math.floor(Math.max(0, visualTime(time)) / boardSec()));
}

let boardIndex: { chart: typeof state.chart; pct: number; map: Map<number, ChartNote[]> } | null = null;

export function notesForBoard(i: number): ChartNote[] {
  if (!state.chart) return [];
  if (!boardIndex || boardIndex.chart !== state.chart || boardIndex.pct !== state.scrollPct) {
    const map = new Map<number, ChartNote[]>();
    for (const n of state.chart.notes) {
      const b = boardOf(n.t);
      if (!map.has(b)) map.set(b, []);
      map.get(b)!.push(n);
    }
    boardIndex = { chart: state.chart, pct: state.scrollPct, map };
  }
  return boardIndex.map.get(i) || [];
}

export function scrollSpeed(): number {
  return getSpb() * SCROLL_BPM / 60 * scrollScale();
}

export function clampScroll(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return state.scrollPct;
  return Math.round(Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, n)));
}

export function refreshLastBoard(): void {
  if (!state.chart) return;
  state.lastBoard = boardOf(Math.max(state.chart.endTime, songDuration())) + 2;
}

export function setScrollPct(value: unknown, keepBox?: boolean): number {
  const next = clampScroll(value);
  if (next !== state.scrollPct) {
    state.scrollPct = next;
    refreshLastBoard();
    if (state.active) state.scrollDirty = true;
    try { localStorage.setItem("adofai-scroll-pct", String(next)); } catch { /* ignore */ }
  }
  const slider = document.getElementById("adofai-scroll") as HTMLInputElement | null;
  const box = document.getElementById("adofai-scroll-pct") as HTMLInputElement | null;
  if (slider) slider.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
  if (box && !keepBox) box.value = String(next);
  return next;
}

export function spawnCustomNail(board: GameBoard, i: number, src: ChartNote): GameNote {
  const ty = src.type || (src.kind === "hold" ? 4 : 1);
  const l = 0;
  const S = readNsOf(i, 1.42);
  const n = getNt()[ty];
  const old = ty === 4;
  const f = 1;
  const THREE = three();
  const g = new THREE.Group();
  const nailG = getNailG();
  const m = new THREE.Mesh(old ? getOldN().g : nailG[ty].g, getMn()[ty]);
  const h = new THREE.Mesh(old ? getOldN().h : nailG[ty].h, getMh()[ty]);
  m.castShadow = h.castShadow = true;
  m.receiveShadow = true;
  g.add(m, h);
  const fat = getFat();
  g.scale.set(S * fat, S * f, S * fat);
  const x = -(i * getBb()) * getSpb();
  const y0 = old ? getOld() * n.h * S : n.h * S * f;
  g.position.set(x, y0, 0);
  if (!old) g.rotation.set((callRnd() - 0.5) * 0.07, callRnd() * 6.28, (callRnd() - 0.5) * 0.07);
  const lines = getLines();
  if (lines && lines[l]) lines[l].add(g);
  const q: GameNote = { t: src.t, kb: 0, k: ty, l, g, b: m, h, x, S, f, st: 0, y: y0, y0, bd: board, pk: board.pl[l], tp: src.t };
  if (old) {
    q.t0 = q.t;
    callDent(board.pl[l].M, x - board.x, 0, 0.15 * S * fat, 0.5);
  }
  getNotes().push(q);
  board.ns.push(q);
  return q;
}

export function syncScroll(ts: number): void {
  const speed = scrollSpeed();
  const x = visualTime(ts) * speed;
  const seen = new Set<unknown>();
  for (const board of getBoards()) {
    for (const plank of board.pl) {
      const line = plank.m && plank.m.parent;
      if (line && !seen.has(line)) {
        line.position.x = x;
        seen.add(line);
      }
    }
  }
}

export function relayoutScroll(ts: number): void {
  state.scrollDirty = false;
  const saved = new Map<ChartNote, ChartGameNote>();
  for (const note of chartNotes(getNotes())) {
    if (!note.custom) continue;
    saved.set(note.custom, note);
    if (note.bend) {
      for (const mesh of [note.b, note.h]) {
        mesh.userData.kept = mesh.userData.own;
        mesh.userData.own = 0;
      }
    }
  }
  const held = getHams().map((h) => h.u.hold && (h.u.hold as ChartGameNote).custom);
  let hp = 0;
  const speed = scrollSpeed();
  const here = -ts * speed;
  const lines = getLines();
  const md = getMd();
  const current = getBoards().find((b) => lines && lines[0] && Math.abs(b.x + lines[0].position.x) <= md.L / 2);
  if (current && current.pl[0]) hp = current.pl[0].hp || 0;
  for (const board of getBoards().slice()) callFreeRow(board);
  setBoards([]);
  setNotes([]);
  setNextB(Math.max(-2, boardOf(Math.max(0, ts)) - 2));
  for (const src of held) if (src) setNextB(Math.min(getNextB(), boardOf(src.t)));
  state.relayout = true;
  try { callGrow(ts); } finally { state.relayout = false; }
  for (const note of chartNotes(getNotes())) {
    const old = note.custom ? saved.get(note.custom) : undefined;
    if (!old) {
      if (note.custom && note.custom.t < ts - 0.2) {
        note.st = note.custom.seen || 1;
        note.y = 0;
        note.g.position.y = 0;
        if (note.k === 4) note.g.visible = false;
      }
      continue;
    }
    for (const key of ["st", "y", "hd", "pd", "th", "s0", "snd", "pon", "free", "late", "fly", "bend", "dr"] as const) {
      if (old[key] !== undefined) (note as Record<string, unknown>)[key] = old[key];
    }
    note.g.position.y = old.g.position.y;
    note.g.rotation.copy(old.g.rotation);
    if (note.fly) {
      note.g.position.x = old.g.position.x + (note.x - old.x);
      note.g.position.z = old.g.position.z;
      note.g.visible = old.g.visible;
    }
    if (note.st === 1 && note.k !== 4) note.b.geometry = getNailG()[note.k].S as GameNote["b"]["geometry"];
    if (note.bend) {
      for (const [from, to] of [[old.b, note.b], [old.h, note.h]] as const) {
        if (from.userData.kept) {
          to.geometry = from.geometry;
          to.userData.own = 1;
          from.userData.kept = 0;
        }
      }
    }
  }
  for (const old of saved.values()) {
    for (const mesh of [old.b, old.h]) {
      if (mesh.userData.kept) {
        mesh.geometry.dispose();
        mesh.userData.kept = 0;
      }
    }
  }
  getHams().forEach((h, l) => {
    if (!held[l]) return;
    const note = chartNotes(getNotes()).find((n) => n.custom === held[l]);
    h.u.hold = note || null;
  });
  if (hp) {
    const board = getBoards().find((b) => Math.abs(b.x - here) <= md.L / 2);
    if (board && board.pl[0]) board.pl[0].hp = hp;
  }
  syncScroll(ts);
}

export function hookedAddRow(i: number, origAddRow: (i: number) => GameBoard): GameBoard {
  const board = origAddRow(i);
  if (!state.active || i < 0) return board;
  const wanted = notesForBoard(i);
  let spawned = getNotes().filter((n) => n.bd === board);
  while (spawned.length < wanted.length) {
    spawnCustomNail(board, i, wanted[spawned.length]);
    spawned = getNotes().filter((n) => n.bd === board);
  }
  const speed = scrollSpeed();
  for (let k = 0; k < spawned.length; k++) {
    const note = spawned[k];
    const src = wanted[k];
    if (!src) continue;
    note.t = src.kind === "hold" ? src.end : src.t;
    note.tp = src.t;
    note.t0 = src.t;
    note.kb = src.t * SCROLL_BPM / 60;
    note.x = -visualTime(src.t) * speed;
    note.g.position.x = note.x;
    note.custom = src;
    if (src.twirl && note.k === 3) note.g.scale.multiplyScalar(1.22);
  }
  spawned.sort((a, b) => a.tp - b.tp);
  getNotes().sort((a, b) => a.tp - b.tp);
  return board;
}
