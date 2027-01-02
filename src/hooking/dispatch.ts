/**
 * Wrap Kanaderu functions once and run registered mod handlers as a chain.
 *
 * Each handler receives `next` plus the original arguments. Calling `next`
 * continues to the next handler, then the original game function.
 */

import { log } from "../modloader/log.ts";
import {
  currentAddRow,
  currentAudioFresh,
  currentAudioOn,
  currentBoardDone,
  currentBuildRun,
  currentChart,
  currentDrum,
  currentFinish,
  currentGrow,
  currentHit,
  currentHurt,
  currentLabel,
  currentPauseRun,
  currentPlan,
  currentResumeRun,
  currentSnap,
  currentI18nDom,
  currentSongRk,
  currentRkNote,
  currentSongEnd,
  currentSongGo,
  currentSongList,
  currentStrikeAt,
  currentReleaseAt,
  currentGood,
  currentBad,
  currentShoot,
  currentStart,
  currentTick,
  currentToTitle,
  replaceAddRow,
  replaceAudioFresh,
  replaceAudioOn,
  replaceBoardDone,
  replaceBuildRun,
  replaceChart,
  replaceDrum,
  replaceFinish,
  replaceGrow,
  replaceHit,
  replaceHurt,
  replaceLabel,
  replacePauseRun,
  replacePlan,
  replaceResumeRun,
  replaceSnap,
  replaceI18nDom,
  replaceSongRk,
  replaceRkNote,
  replaceSongEnd,
  replaceSongGo,
  replaceSongList,
  replaceStrikeAt,
  replaceReleaseAt,
  replaceGood,
  replaceBad,
  replaceShoot,
  replaceStart,
  replaceTick,
  replaceToTitle
} from "./bindings.ts";

export const HOOK_NAMES = [
  "plan",
  "chart",
  "addRow",
  "grow",
  "tick",
  "drum",
  "start",
  "buildRun",
  "strikeAt",
  "releaseAt",
  "good",
  "bad",
  "shoot",
  "hurt",
  "snap",
  "finish",
  "audioOn",
  "audioFresh",
  "pauseRun",
  "resumeRun",
  "hit",
  "toTitle",
  "label",
  "boardDone",
  "songList",
  "songGo",
  "songRk",
  "rkNote",
  "songEnd",
  "i18nDom"
] as const;

export type HookName = (typeof HOOK_NAMES)[number];

export type HookFns = {
  plan: (i: number) => ReturnType<typeof plan>;
  chart: (i: number) => ReturnType<typeof chart>;
  addRow: (i: number) => ReturnType<typeof addRow>;
  grow: (ts: number) => void;
  tick: (dt: number) => void;
  drum: (ts: number) => void;
  start: (h?: number) => unknown;
  buildRun: () => unknown;
  strikeAt: NonNullable<typeof strikeAt>;
  releaseAt: NonNullable<typeof releaseAt>;
  good: NonNullable<typeof good>;
  bad: NonNullable<typeof bad>;
  shoot: NonNullable<typeof shoot>;
  hurt: (p: Parameters<typeof hurt>[0], x?: unknown) => void;
  snap: (q: unknown, x?: unknown) => unknown;
  finish: (c?: boolean) => unknown;
  audioOn: () => void;
  audioFresh: () => void;
  pauseRun: () => unknown;
  resumeRun: () => unknown;
  hit: (k: unknown, vol?: unknown, rate?: unknown, when?: unknown, bus?: unknown) => unknown;
  toTitle: () => unknown;
  label: () => unknown;
  boardDone: (i: number) => unknown;
  songList: (h?: number) => unknown;
  songGo: (song: unknown) => unknown;
  songRk: (on: number) => unknown;
  rkNote: (on: boolean) => void;
  songEnd: () => unknown;
  i18nDom: () => void;
};

export type HookHandler<K extends HookName> = (
  next: HookFns[K],
  ...args: Parameters<HookFns[K]>
) => ReturnType<HookFns[K]>;

type AnyFn = (...args: never[]) => unknown;

type HandlerEntry<K extends HookName> = {
  owner: string;
  handler: HookHandler<K>;
};

const handlers: { [K in HookName]: Array<HandlerEntry<K>> } = {
  plan: [],
  chart: [],
  addRow: [],
  grow: [],
  tick: [],
  drum: [],
  start: [],
  buildRun: [],
  strikeAt: [],
  releaseAt: [],
  good: [],
  bad: [],
  shoot: [],
  hurt: [],
  snap: [],
  finish: [],
  audioOn: [],
  audioFresh: [],
  pauseRun: [],
  resumeRun: [],
  hit: [],
  toTitle: [],
  label: [],
  boardDone: [],
  songList: [],
  songGo: [],
  songRk: [],
  rkNote: [],
  songEnd: [],
  i18nDom: []
};

let currentOwner = "loader";

export function setHookOwner(id: string): void {
  currentOwner = id || "loader";
}

const originals: Partial<{ [K in HookName]: HookFns[K] }> = {};
let installed = false;

function invoke<K extends HookName>(name: K, args: Parameters<HookFns[K]>): ReturnType<HookFns[K]> {
  const orig = originals[name] as HookFns[K] | undefined;
  const chain = handlers[name];
  if (!chain.length) {
    if (!orig) return undefined as ReturnType<HookFns[K]>;
    return (orig as AnyFn)(...(args as never[])) as ReturnType<HookFns[K]>;
  }
  const callAt = (index: number, callArgs: Parameters<HookFns[K]>): ReturnType<HookFns[K]> => {
    if (index >= chain.length) {
      if (!orig) return undefined as ReturnType<HookFns[K]>;
      return (orig as AnyFn)(...(callArgs as never[])) as ReturnType<HookFns[K]>;
    }
    const next = ((...nextArgs: Parameters<HookFns[K]>) => callAt(index + 1, nextArgs)) as HookFns[K];
    return chain[index].handler(next, ...callArgs);
  };
  return callAt(0, args);
}

type RequiredHook = Exclude<HookName, "songList" | "songGo" | "songRk" | "rkNote" | "songEnd" | "i18nDom" | "strikeAt" | "releaseAt" | "good" | "bad" | "shoot">;

function wrapRequired<K extends RequiredHook>(
  name: K,
  read: () => HookFns[K],
  write: (fn: HookFns[K]) => void
): void {
  const orig = read();
  originals[name] = orig;
  write(((...args: Parameters<HookFns[K]>) => invoke(name, args)) as HookFns[K]);
}

export function installDispatcher(): void {
  if (installed) return;
  wrapRequired("plan", currentPlan, replacePlan);
  wrapRequired("chart", currentChart, replaceChart);
  wrapRequired("addRow", currentAddRow, replaceAddRow);
  wrapRequired("grow", currentGrow, replaceGrow);
  wrapRequired("tick", currentTick, replaceTick);
  wrapRequired("drum", currentDrum, replaceDrum);
  wrapRequired("start", currentStart, replaceStart);
  wrapRequired("buildRun", currentBuildRun, replaceBuildRun);
  wrapRequired("hurt", currentHurt, replaceHurt);
  wrapRequired("snap", currentSnap, replaceSnap);
  wrapRequired("finish", currentFinish, replaceFinish);
  wrapRequired("audioOn", currentAudioOn, replaceAudioOn);
  wrapRequired("audioFresh", currentAudioFresh, replaceAudioFresh);
  wrapRequired("pauseRun", currentPauseRun, replacePauseRun);
  wrapRequired("resumeRun", currentResumeRun, replaceResumeRun);
  wrapRequired("hit", currentHit, replaceHit);
  wrapRequired("toTitle", currentToTitle, replaceToTitle);
  wrapRequired("label", currentLabel, replaceLabel);
  wrapRequired("boardDone", currentBoardDone, replaceBoardDone);

  const strike = currentStrikeAt();
  if (strike) {
    originals.strikeAt = strike;
    replaceStrikeAt((...args) => invoke("strikeAt", args));
  }
  const release = currentReleaseAt();
  if (release) {
    originals.releaseAt = release;
    replaceReleaseAt((...args) => invoke("releaseAt", args));
  }
  const goodFn = currentGood();
  if (goodFn) {
    originals.good = goodFn;
    replaceGood((pf, note) => invoke("good", [pf, note]));
  }
  const badFn = currentBad();
  if (badFn) {
    originals.bad = badFn;
    replaceBad((word) => invoke("bad", [word]));
  }
  const shootFn = currentShoot();
  if (shootFn) {
    originals.shoot = shootFn;
    replaceShoot((note, pf, hammer) => invoke("shoot", [note, pf, hammer]));
  }

  const songListFn = currentSongList();
  if (songListFn) {
    originals.songList = songListFn;
    replaceSongList((h) => invoke("songList", [h]));
  } else {
    log.warn("songList is missing; song-mode hooks are unavailable");
  }

  const songGoFn = currentSongGo();
  if (songGoFn) {
    originals.songGo = songGoFn;
    replaceSongGo((song) => invoke("songGo", [song]));
  } else {
    log.warn("songGo is missing; song-mode starts are unavailable");
  }

  const ranking = currentSongRk();
  if (ranking) {
    originals.songRk = ranking;
    replaceSongRk(on => invoke("songRk", [on]));
  }
  const notice = currentRkNote();
  if (notice) {
    originals.rkNote = notice;
    replaceRkNote(on => invoke("rkNote", [on]));
  }

  const songEndFn = currentSongEnd();
  if (songEndFn) {
    originals.songEnd = songEndFn;
    replaceSongEnd(() => invoke("songEnd", []));
  } else {
    log.warn("songEnd is missing; song-mode results are unavailable");
  }

  const i18nDomFn = currentI18nDom();
  if (i18nDomFn) {
    originals.i18nDom = i18nDomFn;
    replaceI18nDom(() => invoke("i18nDom", []));
  } else {
    log.warn("i18nDom is missing; translated labels will not refresh");
  }

  installed = true;
}

export function hook<K extends HookName>(name: K, handler: HookHandler<K>, owner = currentOwner): () => void {
  if (!(HOOK_NAMES as readonly string[]).includes(name)) {
    throw new Error("Unknown hook: " + String(name));
  }
  const entry: HandlerEntry<K> = { owner, handler };
  handlers[name].push(entry);
  return () => {
    const list = handlers[name];
    const index = list.indexOf(entry);
    if (index >= 0) list.splice(index, 1);
  };
}

export function unhookOwner(owner: string): void {
  for (const name of HOOK_NAMES) {
    const list = handlers[name] as Array<HandlerEntry<typeof name>>;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].owner === owner) list.splice(i, 1);
    }
  }
}

export function original<K extends HookName>(name: K): HookFns[K] | undefined {
  return originals[name];
}

const liveFns: { [K in RequiredHook]: () => HookFns[K] } = {
  plan: currentPlan,
  chart: currentChart,
  addRow: currentAddRow,
  grow: currentGrow,
  tick: currentTick,
  drum: currentDrum,
  start: currentStart,
  buildRun: currentBuildRun,
  hurt: currentHurt,
  snap: currentSnap,
  finish: currentFinish,
  audioOn: currentAudioOn,
  audioFresh: currentAudioFresh,
  pauseRun: currentPauseRun,
  resumeRun: currentResumeRun,
  hit: currentHit,
  toTitle: currentToTitle,
  label: currentLabel,
  boardDone: currentBoardDone
};

export function current<K extends HookName>(name: K): HookFns[K] | undefined {
  if (name === "strikeAt") return (currentStrikeAt() ?? originals.strikeAt) as HookFns[K] | undefined;
  if (name === "releaseAt") return (currentReleaseAt() ?? originals.releaseAt) as HookFns[K] | undefined;
  if (name === "good") return (currentGood() ?? originals.good) as HookFns[K] | undefined;
  if (name === "bad") return (currentBad() ?? originals.bad) as HookFns[K] | undefined;
  if (name === "shoot") return (currentShoot() ?? originals.shoot) as HookFns[K] | undefined;
  if (name === "songList") {
    const live = currentSongList();
    return (live || originals.songList) as HookFns[K] | undefined;
  }
  if (name === "songGo") {
    const live = currentSongGo();
    return (live || originals.songGo) as HookFns[K] | undefined;
  }
  if (name === "songRk") return (currentSongRk() ?? originals.songRk) as HookFns[K] | undefined;
  if (name === "rkNote") return (currentRkNote() ?? originals.rkNote) as HookFns[K] | undefined;
  if (name === "songEnd") {
    const live = currentSongEnd();
    return (live || originals.songEnd) as HookFns[K] | undefined;
  }
  if (name === "i18nDom") {
    const live = currentI18nDom();
    return (live || originals.i18nDom) as HookFns[K] | undefined;
  }
  try {
    return liveFns[name as RequiredHook]() as HookFns[K];
  } catch {
    return originals[name];
  }
}
