/**
 * Wrap Kanaderu functions once and run registered mod handlers as a chain.
 *
 * Each handler receives `next` plus the original arguments. Calling `next`
 * continues to the next handler, then the original game function.
 */

import { log } from "../modloader/log.ts";
import {
  HOOK_NAMES,
  REQUIRED_HOOKS,
  WARN_HOOKS,
  type HookName
} from "./catalog.ts";
import { readLive, replaceLiveFn } from "./live.ts";
import type { GameHammer, GameNote, GamePlan, ChartRow, GameBoard } from "./types.ts";

export { HOOK_NAMES };
export type { HookName };

type LooseHook = (...args: any[]) => any;

type KnownHookFns = {
  plan: (i: number) => GamePlan;
  chart: (i: number) => ChartRow[];
  addRow: (i: number) => GameBoard;
  grow: (ts: number) => void;
  tick: (dt: number) => void;
  drum: (ts: number) => void;
  start: (h?: number) => unknown;
  buildRun: () => unknown;
  strikeAt: (ts: number, lane: number, pid: number | string) => void;
  releaseAt: (ts: number, lane: number, pid?: number | string) => void;
  good: (pf: boolean, note?: GameNote) => void;
  bad: (word: string) => void;
  shoot: (note: GameNote, pf: boolean, hammer: GameHammer["u"]) => void;
  hurt: (p: GameBoard["pl"][number] | null | undefined, x?: unknown) => void;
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

export type HookFns = {
  [K in HookName]: K extends keyof KnownHookFns ? KnownHookFns[K] : LooseHook;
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

const handlers = Object.fromEntries(HOOK_NAMES.map((name) => [name, []])) as unknown as {
  [K in HookName]: Array<HandlerEntry<K>>;
};

let currentOwner = "loader";

export function setHookOwner(id: string): void {
  currentOwner = id || "loader";
}

const originals: Partial<Record<HookName, LooseHook>> = {};
let installed = false;

const requiredHooks = new Set<string>(REQUIRED_HOOKS);
const warnHooks = new Set<string>(WARN_HOOKS);
const warnMessages: Record<string, string> = {
  songList: "songList is missing; song-mode hooks are unavailable",
  songGo: "songGo is missing; song-mode starts are unavailable",
  songEnd: "songEnd is missing; song-mode results are unavailable",
  i18nDom: "i18nDom is missing; translated labels will not refresh"
};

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

export function installDispatcher(): void {
  if (installed) return;
  for (const name of HOOK_NAMES) {
    const live = readLive(name);
    if (typeof live !== "function") {
      if (requiredHooks.has(name)) {
        throw new Error("Missing required Kanaderu function: " + name);
      }
      if (warnHooks.has(name)) log.warn(warnMessages[name] || (name + " is missing"));
      continue;
    }
    originals[name] = live as LooseHook;
    replaceLiveFn(name, (...args: unknown[]) => invoke(name, args as Parameters<HookFns[typeof name]>));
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
  return originals[name] as HookFns[K] | undefined;
}

export function current<K extends HookName>(name: K): HookFns[K] | undefined {
  const live = readLive(name);
  if (typeof live === "function") return live as HookFns[K];
  return originals[name] as HookFns[K] | undefined;
}
