import assert from "node:assert/strict";
import { HOOK_NAMES, installDispatcher } from "../src/hooking/dispatch.ts";
import { finishBoot, publishLoader } from "../src/modloader/runtime.ts";
import { kanaderuUi } from "../src/ui/index.ts";

const labels = {
  en: ["Score", "Score (Autoplay used)"],
  ja: ["得点", "得点（Autoplay使用）"],
  ko: ["점수", "점수 (Autoplay 사용)"],
  th: ["คะแนน", "คะแนน (ใช้ Autoplay)"]
};
const score = {
  textContent: "Score",
  replaceChildren(caption) { this.textContent = caption.textContent; }
};
const number = { textContent: "1,657,000" };
const controls = new Map([["scl", score], ["scn", number]]);
function control() {
  return {
    style: {}, classList: { add() {} }, hidden: true,
    append(...parts) { this.textContent = parts.map(part => part.textContent ?? part).join(""); },
    appendChild() {}, remove() {}, querySelector() { return null; },
    addEventListener(type, fn) { this[type] = fn; }
  };
}
Object.assign(kanaderuUi, {
  cloneDialog: () => ({ box: { ...control(), hidden: false }, body: control(), actions: control() }),
  rangeInput(id) {
    const slider = control();
    controls.set(id, slider);
    return slider;
  },
  cloneButton: control, cloneFooterButton: control, insertFooterButton() {},
  cloneSwitch(id, label, checked) {
    const button = { ...control(), checked };
    controls.set(id, button);
    return button;
  },
  setSwitch(button, checked) { button.checked = checked; },
  switchChecked: button => button.checked
});

let hits = 0, releases = 0, driven = 0;
for (const name of HOOK_NAMES) globalThis[name] = () => {};
Object.assign(globalThis, {
  window: globalThis, LANG: "en", __kanaderuDisabled: ["adofai", "editor"],
  document: {
    getElementById: id => controls.get(id), querySelector: () => null, createElement: control
  },
  mode: "title", SONG: null, songLast: null, songH: 0, dbg: {},
  nextB: 0, made: 0, cur: 0, simT: 0, clkP: 0, pz: null,
  MD: { ahead: 0 }, addRow: i => ({ i, ns: [], pl: [] }),
  notes: [], boards: [], SPB: 1, hams: [{ u: {} }], now: () => 1,
  drive(note) { driven++; note.st = 1; },
  start() { globalThis.mode = "wait"; },
  songGo(song) { globalThis.SONG = song; globalThis.start(); },
  songEnd() { globalThis.mode = "srt"; },
  toTitle() { globalThis.mode = "title"; globalThis.SONG = null; },
  pauseRun() { globalThis.mode = "pause"; },
  resumeRun() { globalThis.mode = "play"; },
  strikeAt() { hits++; },
  releaseAt() { releases++; },
  i18nDom() { score.textContent = labels[LANG][0]; }
});
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: () => null, setItem() {} }, configurable: true
});
publishLoader();
installDispatcher();
finishBoot();
const loader = window.__kanaderu;
const custom = loader.api.use("custom");
const qol = loader.api.use("qol");
const entry = custom.registerSource({ id: "editor-test" });
entry.set({ song: "Practice", notes: [{ kind: "tap", t: 1 }], endTime: 5 });

function checkInput(allowed) {
  const before = [hits, releases];
  for (const pid of ["KeyA", 7]) {
    strikeAt(1, 0, pid);
    releaseAt(1, 0, pid);
  }
  assert.deepEqual([hits, releases], before.map(n => n + (allowed ? 2 : 0)));
}
qol.setNoFail(true);
qol.setAutoplay(true);
assert.equal(custom.isCustomTrack(), false);
assert.equal(custom.isCustomTrack(null), false);
start();
checkInput(true);
assert.equal(score.textContent, "Score");
toTitle();
songGo({ id: "stock" });
assert.equal(custom.isCustomTrack(SONG), false);
checkInput(true);
assert.equal(score.textContent, "Score");
toTitle();
qol.setNoFail(false);
entry.play();
assert.equal(custom.isCustomTrack(), true);
assert.equal(custom.isCustomTrack(SONG), true);
assert.equal(score.textContent, labels.en[1]);
checkInput(false);
globalThis.mode = "play";
globalThis.notes = [{ custom: custom.chart().notes[0], bd: { i: 0 }, tp: 1, k: 1 }];
tick(0.016);
assert.equal(driven, 1, "automatic hits still run while manual input is blocked");
checkInput(false);
pauseRun();
assert.equal(mode, "pause");
resumeRun();
assert.equal(mode, "play");
controls.get("adofai-auto").click();
checkInput(true);
assert.equal(score.textContent, labels.en[1]);
for (const [lang, [, marked]] of Object.entries(labels)) {
  globalThis.LANG = lang;
  i18nDom();
  assert.equal(score.textContent, marked);
  assert.equal(number.textContent, "1,657,000");
}
songEnd();
assert.equal(custom.isCustomTrack(), false);
assert.equal(custom.isCustomTrack(songLast), true);
assert.equal(score.textContent, labels.th[1]);
songGo(songLast);
assert.equal(score.textContent, labels.th[0], "Again starts with a clean score label");
checkInput(true);
controls.get("adofai-auto").click();
checkInput(false);
qol.setAutoplay(false);
assert.equal(score.textContent, labels.th[1], "a toggle between ticks counts");
checkInput(true);
qol.setAutoplay(true);
loader.setEnabled("qol", false);
checkInput(true);
assert.equal(score.textContent, labels.th[0]);
loader.setEnabled("qol", true);
assert.equal(score.textContent, labels.th[1], "reloading QOL remembers this run");
toTitle();
assert.equal(score.textContent, labels.th[0]);
songGo({ id: "stock" });
assert.equal(score.textContent, labels.th[0]);
checkInput(true);
toTitle();
const settings = loader.api.use("qol");
settings.setAutoplay(false);
settings.setNoFail(true);
for (const [lang, noFail, both] of [
  ["en", "Score (No Fail used)", "Score (Autoplay & No Fail used)"],
  ["ja", "得点（No Fail使用）", "得点（Autoplay & No Fail使用）"],
  ["ko", "점수 (No Fail 사용)", "점수 (Autoplay & No Fail 사용)"],
  ["th", "คะแนน (ใช้ No Fail)", "คะแนน (ใช้ Autoplay & No Fail)"]
]) {
  globalThis.LANG = lang;
  i18nDom();
  entry.play();
  assert.equal(score.textContent, noFail);
  checkInput(true);
  controls.get("adofai-nofail").click();
  assert.equal(score.textContent, noFail);
  settings.setAutoplay(true);
  settings.setAutoplay(false);
  assert.equal(score.textContent, both, "assists count even if enabled at different times");
  songEnd();
  i18nDom();
  assert.equal(score.textContent, both);
  songGo(songLast);
  assert.equal(score.textContent, labels[lang][0]);
  settings.setAutoplay(true);
  controls.get("adofai-nofail").click();
  assert.equal(score.textContent, both);
  checkInput(false);
  settings.setAutoplay(false);
  checkInput(true);
  toTitle();
  assert.equal(score.textContent, labels[lang][0]);
}
settings.setNoFail(false);
globalThis.LANG = "en";
i18nDom();
entry.set({ song: "Seek test", notes: [], endTime: 10 });
const slider = controls.get("adofai-seek");
const seeks = [];
const off = custom.onChange(reason => { if (reason === "seek") seeks.push(custom.startAt()); });
custom.seekTo(2);
entry.play();
assert.equal(score.textContent, "Score", "preselected start is not a manual seek");
assert.equal(slider.disabled, false);
slider.pointerup();
slider.value = "3";
slider.input();
assert.equal(score.textContent, "Score", "preview does not count");
slider.pointercancel();
slider.pointerup();
custom.seekTo(1);
assert.deepEqual(seeks, [], "cancelled and unchanged positions do not count");
pauseRun();
globalThis.pz = { ts: 1 };
slider.value = "4";
slider.input();
slider.change();
slider.pointerup();
assert.equal(mode, "pause");
assert.deepEqual(seeks, [4], "one committed seek, even when paused");
assert.equal(score.textContent, "Score (Scrubber used)");
settings.setNoFail(true);
assert.equal(score.textContent, "Score (No Fail & Scrubber used)");
settings.setNoFail(false);
settings.setAutoplay(true);
settings.setAutoplay(false);
songEnd();
for (const [lang, expected] of Object.entries({
  en: "Score (Autoplay, No Fail & Scrubber used)",
  ja: "得点（Autoplay, No Fail & Scrubber使用）",
  ko: "점수 (Autoplay, No Fail & Scrubber 사용)",
  th: "คะแนน (ใช้ Autoplay, No Fail & Scrubber)"
})) {
  globalThis.LANG = lang;
  i18nDom();
  assert.equal(score.textContent, expected);
  assert.equal(number.textContent, "1,657,000");
}
globalThis.LANG = "en";
i18nDom();
songGo(songLast);
assert.equal(score.textContent, "Score", "Again restores time without a stale label");
settings.setAutoplay(true);
custom.seekTo(3);
assert.equal(score.textContent, "Score (Autoplay & Scrubber used)");
toTitle();
songGo({ id: "stock" });
custom.seekTo(2);
assert.equal(score.textContent, "Score");
assert.deepEqual(seeks, [4, 3]);
off();
console.log("QOL input, seeking, custom detection and localized score labels ok");
