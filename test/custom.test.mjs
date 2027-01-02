import assert from "node:assert/strict";
import { HOOK_NAMES, installDispatcher } from "../src/hooking/dispatch.ts";
import { finishBoot, publishLoader } from "../src/modloader/runtime.ts";
import { visualTime } from "../src/coremods/custom/runtime/clock.ts";
import { loadChartText, loadSongBytes, clearChart, restoreSession } from "../src/coremods/adofai/ui/import-ui.ts";
import { createLibrary } from "../src/coremods/my-songs/service.ts";
import { adofaiMod } from "../src/coremods/adofai/index.ts";
import { connect, disconnect, publishChart, state } from "../src/coremods/adofai/service.ts";

// Exercise the public registration and song hooks without Kanaderu or WebGL.
let inserts = 0;
let paints = 0;
const rows = new Set();
const list = { insertBefore(button) { inserts++; rows.add(button); } };
const template = {
  cloneNode() {
    const labels = { b: {}, small: {
      set textContent(text) { this.artist = text; this.tags = []; },
      append(tag) { this.tags.push(tag.textContent); }
    }, em: {
      style: {}, removeAttribute(key) { delete this[key]; },
      setAttribute(key,value) { this[key] = value; },
      append(node) { this.textContent += node.textContent; }
    } };
    return {
      style: {}, querySelector: key => labels[key],
      addEventListener(type, handler) { this[type] = handler; },
      setAttribute(key, value) { if (key === "aria-label") paints++; this[key] = value; },
      remove() { rows.delete(this); }
    };
  }
};
for (const name of HOOK_NAMES) globalThis[name] = () => {};
const rank = { hidden: false, disabled: false };
const notice = { hidden: true };
const rankings = [];
let best = 10;
let failResult = false;
let stock = 0;
let starts = [];
Object.assign(globalThis, {
  window: globalThis, LANG: "en", __kanaderuDisabled: ["adofai", "qol", "editor"],
  document: {
    createElement: () => ({ style: {} }),
    querySelector: key => key === "#sgl .sg:not(.all):not([data-custom-song])" ? template : null,
    getElementById: id => id === "sgl" ? list : id === "rk" ? rank : id === "rkn" ? notice : null
  },
  mode: "title", SONG: null, songLast: null, songH: 1, dbg: {},
  strikeAt(ts) {
    const x = lineXof(ts);
    const b = boards.find(b => Math.abs(b.x + x) <= MD.L / 2);
    return b && [ts, b.pl[0], -x - b.x];
  },
  start(h) { starts.push(h); globalThis.mode = "play"; },
  toTitle() { globalThis.mode = "title"; globalThis.SONG = null; },
  songGo(song) { stock++; globalThis.SONG = song; globalThis.start(); },
  cnt: { sc: 500, p: 3 },
  songRk(on) { if (on) rankings.push("setup"); },
  rkNote(on) { notice.hidden = !on; },
  songEnd() {
    globalThis.mode = "srt";
    songRk(1);
    if (cnt.sc > 0) {
      best = Math.max(best, cnt.sc);
      rankings.push("run", "report");
    }
    rkNote(true);
    if (failResult) throw new Error("result failure");
    return cnt.p;
  }
});
let service, source, second, empty = 0;
window.__kanaderuPending = [{
  id: "fixture-editor", name: "Editor", version: "1",
  load(api) {
    service = api.use("custom");
    second = service.registerSource({ id: "editor-preview" });
    source = service.registerSource({ id: "editor", title: "Draft", onEmpty() { empty++; } });
  },
  unload() { source.dispose(); second.dispose(); }
}];
publishLoader();
installDispatcher();
finishBoot();
assert.equal(window.__kanaderu.api.use("adofai"), undefined);
assert.equal(rows.size, 2);
const row = [...rows].find(button => button.id === "sg_editor");
const preview = [...rows].find(button => button.id === "sg_editor-preview");
// File-backed entries can be registered before an AudioContext exists.
const file = new Blob([new Uint8Array([1,2,3])]);
second.set({ song: "Preview", notes: [] }, file);
assert.throws(() => second.set({ song: "Bad audio", notes: [] }, {}), /Blob/);
preview.click();
assert.equal(service.sourceId(), "editor-preview");
const previewSong = songLast;
const counts = cnt;
assert.equal(songEnd(), 3);
assert.equal(cnt, counts);
assert.equal(cnt.sc, 500);
assert.equal(service.active(), false);
rkNote(true); // UI refresh on results
assert.equal(notice.hidden, true);
assert.deepEqual(rank, { hidden: true, disabled: true });
assert.equal(best, 10);
assert.deepEqual(rankings, []);
songGo(previewSong);
failResult = true;
assert.throws(() => songEnd(), /result failure/);
failResult = false;
assert.equal(cnt, counts);
assert.deepEqual(rankings, []);
toTitle();
assert.deepEqual(rank, { hidden: false, disabled: false });
starts.length = 0;
row.click();
assert.equal(empty, 1);
assert.throws(() => service.registerSource({ id: "editor" }), /duplicate/);
const draft = { song: "Test", notes: [{ kind: "hold", t: 2, end: 4 }, { kind: "tap", t: 1 }] };
const untitled = service.registerSource({ id: "language-test", title: "Untitled" });
untitled.set({ song: "", stars: 7, notes: [] });
const translated = [...rows].find(button => button.id === "sg_language-test");
for (const [lang, title, difficulty] of [
  ["ja", "無題", "難しさ"], ["ko", "제목 없음", "난이도"], ["th", "ไม่มีชื่อ", "ความยาก"], ["en", "Untitled", "Difficulty"]
]) {
  globalThis.LANG = lang;
  i18nDom();
  assert.equal(translated.querySelector("b").textContent, title);
  assert.equal(translated.querySelector("em")["aria-label"], difficulty + " 7/10");
  untitled.play();
  assert.equal(SONG.name, title);
  toTitle();
}
untitled.dispose();
const update = service.registerSource({ id: "plates", color: "#123456", badge: "new" });
update.set({ song: "Cross-board", notes: [
  { kind: "plate", t: 3.5, end: 4.5, count: 5 }, { kind: "tap", t: 5, type: 6 }
] });
const painted = [...rows].find(button => button.id === "sg_plates");
assert.equal(painted.style.backgroundColor, "#123456");
assert.deepEqual(painted.querySelector("small").tags, ["Custom", "NEW"]);
globalThis.LANG = "ja";
i18nDom();
assert.deepEqual(painted.querySelector("small").tags, ["カスタム", "新着"]);
globalThis.LANG = "en";
i18nDom();
globalThis.MED = true;
update.play();
assert.equal(MED, false);
assert.deepEqual(chart(0), [14, 15, 16, 17, 18].map((k, i) => [k, 5, 0, { r: 3.5, i, e: [0, 18, 5] }]));
assert.deepEqual(chart(1), [[4, 6, 0]]);
toTitle();
update.dispose();
starts.length = 0;
const mark = row.querySelector("em");
assert.equal(mark.textContent, "Custom");
for (const stars of [1, 10]) {
  source.set({ ...draft, stars });
  assert.equal(service.chart().stars, stars);
  assert.equal(mark.textContent, "★" + stars);
  assert.deepEqual(row.querySelector("small").tags, ["Custom"]);
  assert.equal(mark["aria-label"], "Difficulty " + stars + "/10");
}
for (const stars of [0, -1, 11, 1.5, NaN, "5", null]) {
  assert.throws(() => source.set({ ...draft, stars }), /stars/);
  assert.equal(mark.textContent, "★10");
}
source.set(draft);
assert.equal(mark.textContent, "★?");
assert.equal(mark["aria-label"], "Unrated");
assert.deepEqual(row.querySelector("small").tags, ["Custom"]);
assert.equal(row["aria-label"], "Test Custom Unrated");
assert.throws(() => source.set({ song: "", notes: [{ kind: "hold", t: 4, end: 3 }] }));
// Reject unbounded inputs without allocating board arrays or replacing the draft.
for (const invalid of [
  { ...draft, endTime: 1e12 },
  { ...draft, notes: [{ kind: "tap", t: 1e12 }] },
  { ...draft, notes: [{ kind: "hold", t: 0, end: 1e12 }] }
]) assert.throws(() => source.set(invalid), /24-hour/);
assert.throws(() => source.set({ ...draft, pitch: 1e-12 }, {
  duration: 10, getChannelData() {}
}), /24-hour/);
assert.throws(() => source.set({ song: "Overlap", notes: [
  { kind: "hold", t: 3, end: 6 }, { kind: "hold", t: 1, end: 4 }
] }), /Overlapping/);
assert.equal(service.scrubMax(), 4);
assert.equal(service.chart().notes[0].t, 1);
assert.equal(visualTime(3), 2);
assert.equal(row.querySelector("b").textContent, "Test");
row.click();
assert.deepEqual(starts, [1]);
assert.equal(dbg.used, true);
assert.equal(service.active(), true);
assert.deepEqual(chart(0), [[4, 1, 0], [8, 4, 0]]);
assert.equal(draft.notes[0].seen, undefined);
const again = songLast;
assert.notEqual(previewSong.id, again.id);
second.clear();
assert.equal(service.active(), true);
second.dispose();
assert.equal(rows.size, 1);
connect(service, () => {});
state.chart = { song: "Import", notes: [{ kind: "tap", t: 1, type: 3, twirl: true }] };
publishChart();
assert.equal(rows.size, 2);
assert.equal(service.sourceId(), "editor");
disconnect();
assert.equal(service.active(), true);
toTitle();
connect(service, () => {});
assert.equal(service.chart().notes[0].scale, 1.22);
songGo(again);
assert.equal(service.sourceId(), "editor");
assert.equal(service.active(), true);
toTitle();
songGo({ id: "stock" });
assert.equal(stock, 1);
toTitle();
const shuffle = { id: "all", med: 1 };
songGo(shuffle);
assert.equal(SONG, shuffle);
assert.equal(service.isCustomTrack(), false);
assert.equal(songEnd(), 3);
assert.deepEqual(rankings, ["setup", "run", "report"]);
assert.equal(best, 500);
assert.equal(notice.hidden, false);
assert.deepEqual(rank, { hidden: false, disabled: false });
toTitle();
assert.equal(service.active(), false);
start();
assert.equal(service.active(), false);
source.play();
source.clear();
assert.equal(mode, "title");
assert.equal(service.chart(), null);
assert.equal(rows.size, 2);
[...rows].find(button => button !== row).click();
assert.equal(service.sourceId(), "adofai");
cnt.sc = 999;
finish(false); // custom finish clears state.active before dispatching songEnd
assert.equal(mode, "srt");
assert.equal(rank.hidden, true);
assert.equal(notice.hidden, true);
assert.equal(best, 500);
assert.equal(cnt.sc, 999);
assert.deepEqual(rankings, ["setup", "run", "report"]);
toTitle();
[...rows].find(button => button !== row).click();
disconnect();
assert.equal(mode, "title");
source.set({ song: "Adjacent holds", notes: [
  { kind: "hold", t: 2, end: 3 }, { kind: "hold", t: 1, end: 2 }
] });
assert.equal(visualTime(4), 2);

// A thrown start or a hook that skips the game must not capture the next Main run.
const loader = window.__kanaderu;
function expectErrorLog(action, expected) {
  const original = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args.join(" "));
  try { action(); } finally { console.error = original; }
  assert.equal(errors.length, 1);
  assert.match(errors[0], expected);
}
for (const handler of [() => { throw Error("start failed"); }, () => {}]) {
  const off = loader.api.hook("start", handler);
  expectErrorLog(() => source.play(), /Could not start custom song/);
  off();
  assert.equal(service.active(), false);
  assert.equal(mode, "title");
  assert.equal(SONG, null);
  assert.equal(songLast, null);
  start();
  assert.equal(service.active(), false);
  assert.equal(SONG, null);
  toTitle();
}
source.play();
assert.equal(service.active(), true);
toTitle();

// Hard mode rolls a fresh nail height each time a board is built.
{
  const line = { position: { x: 0 } };
  const ts = 7.25;
  Object.assign(globalThis, {
    SPB: 1, BB: 8, MD: { L: 8, ahead: 2 }, now: () => ts, lineXof: t => 2 * t,
    lines: [line], boards: [], notes: [], nextB: 0, hams: [], freeRow() {}
  });
  let height = 1.2;
  const off = loader.api.hook("addRow", (_, i) => {
    const b = { i, x: -8*i-4, ns: [], pl: [{ m: { parent: line } }] };
    boards.push(b);
    for (const [, k] of chart(i)) {
      const scale = { y: height, copy(other) { this.y = other.y; } };
      const g = { position: { y: height }, scale, rotation: { copy() {} } };
      const n = { bd: b, k, g, b: { userData: {} }, h: { userData: {} }, st: 0, y: height, y0: height, S: 1, f: height };
      b.ns.push(n);
      notes.push(n);
    }
    return b;
  });
  source.set({ song: "Height", notes: [{ kind: "hold", t: 0, end: 3 }, { kind: "tap", t: 8 }] });
  source.play();
  grow(ts);
  tick(0.01);
  boards.find(b => b.i === 1).pl[0].hp = 2;
  height = 0.4;
  for (const pct of [200, 50, 150, 100]) {
    service.setScrollPct(pct);
    tick(0.01);
    const nail = notes.find(n => n.k === 1);
    assert.equal(nail.g.position.y, nail.g.scale.y, "shaft stays planted after a height reroll");
    assert.deepEqual([nail.f, nail.y0, nail.y], [1.2, 1.2, 1.2]);
    const original = boards;
    const x = 8.5 * pct / 100;
    const b = boards.find(b => Math.abs(b.x + x) <= 4);
    assert.equal(b.pl[0].hp, 2, "damage follows the plank after a hold");
    assert.deepEqual(strikeAt(ts, 0, 1), [ts, b.pl[0], -x-b.x]);
    assert.equal(boards, original);
  }
  off();
  toTitle();
  assert.equal(strikeAt(ts, 0, 1)[2], -lineXof(ts) + 12, "stock coordinates");
}

// Count actual row renders rather than timing a machine-dependent benchmark.
inserts = paints = 0;
const library = Array.from({ length: 100 }, (_, i) => service.registerSource({ id: "track-" + i }));
assert.equal(inserts, 100);
assert.equal(paints, 100);
library[0].set(draft);
library[1].clear();
assert.equal(paints, 102);
assert.equal(inserts, 100);
rows.clear();
songList(1);
assert.equal(rows.size, 101);
for (const track of library) track.dispose();
assert.equal(rows.size, 1);
assert.equal(paints, 203);

// One failed consumer must release every owned row without touching the editor.
let failedService;
let orphanNotifications = 0;
const broken = {
  id: "broken", name: "Broken", version: "1",
  load(api) {
    failedService = api.use("custom");
    failedService.onChange(() => orphanNotifications++);
    failedService.registerSource({ id: "broken-a" });
    failedService.registerSource({ id: "broken-b" }).set(draft);
    throw Error("load failed");
  }
};
expectErrorLog(() => loader.register(broken), /load failed/);
assert.deepEqual([...rows], [row]);
assert.equal(service.sourceId(), null);
orphanNotifications = 0;
source.set(draft);
assert.equal(orphanNotifications, 0);
assert.throws(() => failedService.registerSource({ id: "late" }), /unload/);
loader.unregister("broken");
loader.register({
  ...broken,
  load(api) {
    const playing = api.use("custom").registerSource({ id: "broken-a" });
    playing.set(draft);
    playing.play();
    api.use("custom").registerSource({ id: "broken-b" });
  }
});
assert.equal(rows.size, 3);
const removeTitleHook = loader.api.hook("toTitle", () => { throw Error("title failed"); });
expectErrorLog(() => loader.unregister("broken"), /title failed/);
removeTitleHook();
assert.equal(service.active(), false);
assert.equal(service.chart(), null);
toTitle();
assert.deepEqual([...rows], [row]);
window.__kanaderu.unregister("fixture-editor");
source.set(draft);
assert.equal(rows.size, 0);
assert.equal(service.chart(), null);
// Mount the real importer with lightweight UI controls and no stored session.
state.chart = null;
const control = () => ({
  style: {}, classList: { add() {} }, append() {}, appendChild() {},
  addEventListener() {}, remove() {}
});
document.createElement = () => ({
  style: {}, classList: { add() {}, contains() { return false; } },
  append() {}, appendChild() {}, setAttribute() {}, addEventListener() {}, remove() {}
});
let saved = null;
let writes = 0;
const database = {
  transaction() {
    const tx = {
      objectStore() {
        return {
          get() {
            const req = { result: saved };
            queueMicrotask(() => req.onsuccess());
            return req;
          },
          put(value) { saved = value; writes++; queueMicrotask(() => tx.oncomplete()); },
          delete() { saved = null; queueMicrotask(() => tx.oncomplete()); }
        };
      }
    };
    return tx;
  }
};
globalThis.indexedDB = {
  open() {
    const request = { result: database };
    queueMicrotask(() => request.onsuccess());
    return request;
  }
};
const box = { ...control(), hidden: true };
const api = window.__kanaderu.api;
let importDialogs = 0;
const importerApi = {
  ...api,
  provide() {},
  original: () => undefined,
  ui: {
    ...api.ui,
    cloneFooterButton: control, insertFooterButton() {},
    cloneDialog() { importDialogs++; return { box, body: control(), actions: control() }; },
    cloneButton: control, statusText: control, hiddenFileInput: control
  }
};
adofaiMod.load(importerApi);
assert.equal(box.hidden, true);
assert.equal(importDialogs, 0);
const importRow = [...rows][0];
assert.equal(importRow.id, "sg_adofai");
importRow.click();
assert.equal(importDialogs, 1);
assert.equal(box.hidden, false);
assert.equal(service.active(), false);
const chartText = volume => JSON.stringify({ angleData: [0, 0, 0], settings: { song: "Valid", volume } });
await loadChartText(chartText(100));
const originalChart = state.chart;
await assert.rejects(loadChartText(chartText(-1)), /Invalid custom chart/);
assert.equal(state.chart, originalChart);
assert.equal(saved.chart, originalChart);
assert.equal(importRow.querySelector("b").textContent, "Valid");
adofaiMod.unload();
adofaiMod.load(importerApi);
assert.equal(state.chart, originalChart);
assert.equal([...rows][0].querySelector("b").textContent, "Valid");

// Finish the earlier decode after the newer track has already started.
const decodes = [];
globalThis.ac = { decodeAudioData: () => new Promise((resolve, reject) => decodes.push({ resolve, reject })) };
const buffer = duration => ({ duration, getChannelData() {} });
const old = loadSongBytes(new Uint8Array([1]), "old.wav");
const latest = loadSongBytes(new Uint8Array([2]), "new.wav");
decodes[1].resolve(buffer(10));
await latest;
[...rows][0].click();
const before = writes;
decodes[0].resolve(buffer(20));
await old;
assert.equal(writes, before);
assert.equal(saved.songName, "new.wav");
assert.equal(state.buffer.duration, 10);
assert.equal(state.active, true);
assert.equal(mode, "play");
const invalid = loadSongBytes(new Uint8Array([3]), "bad.wav");
decodes[2].reject(Error("bad audio"));
await assert.rejects(invalid, /bad audio/);
assert.equal(state.songName, "new.wav");
assert.equal(state.active, true);

const clearing = loadSongBytes(new Uint8Array([4]), "cleared.wav");
await clearChart();
decodes[3].resolve(buffer(15));
await clearing;
assert.equal(state.chart, null);
assert.equal(state.songBytes, null);
assert.equal(saved, null);

saved = { chart: { ...originalChart, pitch: -1 } };
const previousError = console.error;
const restoreErrors = [];
console.error = (...args) => restoreErrors.push(args.join(" "));
try { await restoreSession(); } finally { console.error = previousError; }
assert.match(restoreErrors[0], /Invalid custom chart/);
assert.equal(state.chart, null);
saved = { chart: originalChart, songName: "restored.wav", songBytes: new Uint8Array([9]).buffer };
await restoreSession();
assert.equal(decodes.length, 4);
assert.equal(state.buffer, null);
assert.deepEqual(state.songBytes, new Uint8Array([9]));
assert.equal([...rows][0].querySelector("b").textContent, "Valid");
await clearChart();
const unloading = loadSongBytes(new Uint8Array([5]), "unloaded.wav");
adofaiMod.unload();
adofaiMod.load(importerApi);
decodes[4].resolve(buffer(15));
await unloading;
assert.equal(state.songBytes, null);
adofaiMod.unload();
assert.equal(rows.size, 0);
{
  toTitle();
  const reads = [];
  const audio = new File(["test"], "test.wav");
  const service = api.use("custom");
  const library = createLibrary(service, {
    async metadata() {
      return ["a", "b"].map(id => ({
        id, modified: 1, hasAudio: true,
        project: { song: id, audioName: audio.name, notes: [{kind: "tap", t: 2}] }
      }));
    },
    async get(id) { reads.push(id); return { modified: 1, audio }; }
  });
  await library.restore();
  assert.equal(rows.size, 2);
  assert.deepEqual(reads, []);
  const [first, second] = [...rows];
  first.click();
  second.click();
  assert.equal(service.active(), false);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(reads, ["a", "b"]);
  assert.equal(service.active(), true);
  assert.equal(service.chart().song, "b");
  assert.equal(library.entries().find(e => e.data.id === "a").data.audio, null);
  assert.equal(library.entries().find(e => e.data.id === "b").data.audio, audio);
  toTitle();
  songGo({ id: "kanaderu-custom:editor-a" });
  assert.equal(service.active(), false);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(service.active(), true);
  assert.equal(service.chart().song, "a");
  assert.deepEqual(reads, ["a", "b", "a"]);
  assert.equal(library.entries().find(e => e.data.id === "a").data.audio, audio);
}
console.log("custom playback and source isolation ok");
