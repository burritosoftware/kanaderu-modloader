/**
 * Wrap Kanaderu functions once and run registered mod handlers as a chain.
 *
 * Each handler receives `next` plus the original arguments. Calling `next`
 * continues to the next handler, then the original game function.
 */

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
  currentSongList,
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
  replaceSongList,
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
  i18nDom: () => void;
};

export type HookHandler<K extends HookName> = (
  next: HookFns[K],
  ...args: Parameters<HookFns[K]>
) => ReturnType<HookFns[K]>;

type AnyFn = (...args: never[]) => unknown;

const handlers: { [K in HookName]: Array<HookHandler<K>> } = {
  plan: [],
  chart: [],
  addRow: [],
  grow: [],
  tick: [],
  drum: [],
  start: [],
  buildRun: [],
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
  i18nDom: []
};

const originals: Partial<{ [K in HookName]: HookFns[K] }> = {};
let installed = false;

function invoke<K extends HookName>(name: K, args: Parameters<HookFns[K]>): ReturnType<HookFns[K]> {
  const orig = originals[name] as HookFns[K] | undefined;
  const chain = handlers[name];
  const callAt = (index: number, callArgs: Parameters<HookFns[K]>): ReturnType<HookFns[K]> => {
    if (index >= chain.length) {
      if (!orig) return undefined as ReturnType<HookFns[K]>;
      return (orig as AnyFn)(...(callArgs as never[])) as ReturnType<HookFns[K]>;
    }
    const next = ((...nextArgs: Parameters<HookFns[K]>) => callAt(index + 1, nextArgs)) as HookFns[K];
    return (chain[index] as HookHandler<K>)(next, ...callArgs);
  };
  return callAt(0, args);
}

function wrapRequired<K extends Exclude<HookName, "songList" | "i18nDom">>(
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

  const songListFn = currentSongList();
  if (songListFn) {
    originals.songList = songListFn;
    replaceSongList((h) => invoke("songList", [h]));
  }

  const i18nDomFn = currentI18nDom();
  if (i18nDomFn) {
    originals.i18nDom = i18nDomFn;
    replaceI18nDom(() => invoke("i18nDom", []));
  }

  installed = true;
}

export function hook<K extends HookName>(name: K, handler: HookHandler<K>): void {
  handlers[name].push(handler);
}

export function original<K extends HookName>(name: K): HookFns[K] | undefined {
  return originals[name];
}

const liveFns: { [K in Exclude<HookName, "songList" | "i18nDom">]: () => HookFns[K] } = {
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
  if (name === "songList") {
    const live = currentSongList();
    return (live || originals.songList) as HookFns[K] | undefined;
  }
  if (name === "i18nDom") {
    const live = currentI18nDom();
    return (live || originals.i18nDom) as HookFns[K] | undefined;
  }
  try {
    return liveFns[name as Exclude<HookName, "songList" | "i18nDom">]() as HookFns[K];
  } catch {
    return originals[name];
  }
}
