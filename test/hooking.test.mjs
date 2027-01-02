import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CONST_BINDINGS,
  HOOK_NAMES,
  LET_BINDINGS,
  PAGE_BINDINGS,
  REQUIRED_HOOKS
} from "../src/hooking/catalog.ts";
import { readLive } from "../src/hooking/live.ts";
import { callBinding, getBinding, setBinding } from "../src/hooking/bindings.ts";
import { HOOK_NAMES as DISPATCH_HOOKS, current, hook, installDispatcher, original } from "../src/hooking/dispatch.ts";

assert.deepEqual([...DISPATCH_HOOKS], [...HOOK_NAMES]);
assert.ok(HOOK_NAMES.includes("tick"));
assert.ok(HOOK_NAMES.includes("render"));
assert.ok(HOOK_NAMES.includes("calOpen"));
assert.ok(LET_BINDINGS.includes("SONG"));
assert.ok(CONST_BINDINGS.includes("latency"));
assert.ok(PAGE_BINDINGS.includes("THREE"));
assert.ok(REQUIRED_HOOKS.every((name) => HOOK_NAMES.includes(name)));

const buildSrc = readFileSync(new URL("../scripts/build.mjs", import.meta.url), "utf8");
assert.match(buildSrc, /from "\.\.\/src\/hooking\/catalog\.ts"/);
assert.doesNotMatch(buildSrc, /const PAGE_BINDINGS = \[/);

const generateSrc = readFileSync(new URL("../scripts/generate-bindings.mjs", import.meta.url), "utf8");
assert.match(generateSrc, /--from-game/);
assert.match(generateSrc, /META\.matches/);
assert.match(generateSrc, /\/games\/kanaderu/);
assert.match(generateSrc, /Kanaderu drift report/);
assert.match(generateSrc, /snapshot\.json/);

const live = readFileSync(new URL("../src/hooking/live.ts", import.meta.url), "utf8");
const reader = live.split("export function writeLet")[0];
assert.match(reader, /export function readLive[^{]+\{\s*try \{\s*switch \(name\)/);
assert.equal(reader.match(/\btry\s*\{/g).length, 1);
assert.equal(readLive("unknown"), undefined);
assert.equal(readLive("SONG"), undefined);

for (const name of HOOK_NAMES) globalThis[name] = function () { return name; };
Object.assign(globalThis, {
  start() { return arguments.length; },
  calOpen() { return this; },
  mode: "title",
  SONG: null,
  notes: [],
  latency: () => 0.12
});

assert.equal(getBinding("mode"), "title");
assert.equal(setBinding("mode", "play"), true);
assert.equal(getBinding("mode"), "play");
assert.equal(readLive("mode"), "play");
assert.equal(readLive("SONG"), null);
globalThis.SONG = { id: "test" };
assert.equal(readLive("SONG"), globalThis.SONG);
assert.equal(setBinding("latency", () => 1), false);
assert.equal(callBinding("latency"), 0.12);

installDispatcher();
assert.equal(typeof original("render"), "function");
assert.equal(typeof original("calOpen"), "function");

const wrapped = current("render");
assert.notEqual(wrapped, original("render"));
assert.equal(globalThis.render(), "render");
const receiver = {};
assert.equal(globalThis.calOpen.call(receiver), receiver);
assert.equal(globalThis.start(1, 2, 3), 3);
const drop = hook("start", next => next());
assert.equal(globalThis.start(1, 2, 3), 0);
drop();
const outer = hook("start", (next, ...args) => {
  assert.deepEqual(args, [1, 2, 3]);
  return next(...args, 4);
});
const inner = hook("start", (next, ...args) => {
  assert.deepEqual(args, [1, 2, 3, 4]);
  return next(...args);
});
assert.equal(globalThis.start(1, 2, 3), 4);
inner();
outer();
assert.throws(() => hook("unknown", () => {}), /Unknown hook/);

let seen = 0;
const off = hook("render", (next, ...args) => {
  seen++;
  return next(...args);
});
assert.equal(globalThis.render(), "render");
assert.equal(seen, 1);
off();
assert.equal(globalThis.render, wrapped);
assert.equal(globalThis.render(), "render");
assert.equal(seen, 1);

console.log("hooking catalog tests passed");
