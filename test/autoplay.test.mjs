import assert from "node:assert/strict";
import { HOOK_NAMES, installDispatcher } from "../src/hooking/dispatch.ts";
import { finishBoot, publishLoader } from "../src/modloader/runtime.ts";
import { kanaderuUi } from "../src/ui/index.ts";

import { runAutoplay } from "../src/coremods/qol/autoplay.ts";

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
    setAttribute(key, value) { this[key] = value; }, appendChild() {}, remove() {}, querySelector() { return null; },
    addEventListener(type, fn) { this[type] = fn; }
  };
}
let styleSyncs = 0;
const hud = { appendChild(row) { row.parentElement = this; } };
controls.set("jd", hud);
let meter;
Object.assign(kanaderuUi, {
  cloneHudMeter() {
    meter = { row: control(), label: control(), value: control() };
    return meter;
  },
  syncHudMeter() { styleSyncs++; },
  cloneDialog: () => ({ box: { ...control(), hidden: false }, panel: control(), body: control(), actions: control() }),
  rangeInput(id) {
    const slider = control();
    controls.set(id, slider);
    return slider;
  },
  cloneButton(label, id) {
    const button = control();
    controls.set(id, button);
    return button;
  },
  cloneFooterButton(label, id) {
    const button = control();
    controls.set(id, button);
    return button;
  },
  insertFooterButton() {}, insertPlaybackButton() {},
  cloneSwitch(id, label, checked) {
    const span = { textContent: label, append(badge) { this.textContent += badge.textContent; } };
    const button = { ...control(), checked, id, tagName: "BUTTON", querySelector: () => span };
    controls.set(id, button);
    return button;
  },
  setSwitch(button, checked) { button.checked = checked; },
  switchChecked: button => button.checked
});

const scheduled = [], submitted = [];
let nativeX = 0;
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
  hit(...args) { return args; },
  snap() { globalThis.mode = "snap"; },
  tick() {
    if (nativeX) globalThis.lines[0].position.x = nativeX;
  },
  drum(ts) { scheduled.push(ts); },
  stopDrum() { scheduled.length = 0; },
  songEnd() {
    if (globalThis.cnt?.sc > 0) submitted.push(cnt.sc);
    globalThis.mode = "srt";
  },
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
assert.equal(styleSyncs, 1);
good(true);
tick(0);
assert.equal(meter.value.textContent, "1");
bad("miss");
assert.equal(meter.value.textContent, "0");
assert.equal(styleSyncs, 1);
meter.row.parentElement = null;
tick(0);
assert.equal(meter.row.parentElement, hud);
assert.equal(styleSyncs, 2);
qol.setCombo(false);
qol.setCombo(true);
assert.equal(styleSyncs, 3);
assert.equal(controls.has("adofai-seek"), false);
controls.get("kanaderu-qol-open").click();
const firstSeek = controls.get("adofai-seek");
controls.get("kanaderu-qol-open").click();
assert.equal(controls.get("adofai-seek"), firstSeek);
for (const [lang, badge] of [["ja", "カスタム"], ["ko", "커스텀"], ["th", "กำหนดเอง"], ["en", "Custom"]]) {
  globalThis.LANG = lang;
  i18nDom();
  for (const id of ["adofai-auto", "adofai-nofail", "qol-skip-intro", "qol-skip-outro"]) {
    const label = controls.get(id).querySelector("span").textContent;
    assert.equal(label.split(badge).length, 2);
    assert.ok(label.endsWith(badge));
  }
  assert.ok(!controls.get("qol-combo").querySelector("span").textContent.includes(badge));
}
assert.equal(styleSyncs, 7);
assert.equal(meter.label.textContent, "COMBO");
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
assert.equal(styleSyncs, 8);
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
controls.get("kanaderu-qol-open").click();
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
assert.equal(custom.startAt(), 0, "Again starts from the beginning after a scrubber seek");
settings.setAutoplay(true);
custom.seekTo(3);
assert.equal(score.textContent, "Score (Autoplay & Scrubber used)");
pauseRun();
toTitle();
assert.equal(custom.startAt(), 0, "returning to title clears the scrubber start");
entry.play();
assert.equal(custom.startAt(), 0, "replaying the same chart starts from the beginning");
toTitle();
songGo({ id: "stock" });
custom.seekTo(2);
assert.equal(score.textContent, "Score");
assert.deepEqual(seeks, [4, 3]);
off();
toTitle();
custom.setScrollPct(100);
entry.set({ song: "Late plate", notes: [{ kind: "plate", t: 60, end: 61, count: 4 }] });
entry.play();
const beforeSpeed = SONG;
assert.ok(SONG.n < 60);
custom.setScrollPct(400);
grow(1);
assert.equal(SONG, beforeSpeed);
assert.ok(SONG.n > 60);
assert.equal(SONG.q0[60], 960);
assert.equal(chart(60).length, 4);
toTitle();

// Native tick positions the wood independently of the audio clock on failure.
let starts = 0, stops = 0;
globalThis.ac = {
  state: "running", currentTime: 0,
  createBufferSource: () => ({
    playbackRate: {}, connect() {}, start() { starts++; }, stop() { stops++; }
  }),
  createGain: () => ({ gain: {}, connect() {} })
};
const line = { position: { x: 0 } };
globalThis.lines = [line];
globalThis.boards = [{ i: 0, ns: [], pl: [{ m: { parent: line } }] }];
entry.set({ song: "Break", notes: [{ kind: "hold", t: 1, end: 2 }] },
  { duration: 30, getChannelData() {} });
settings.setAutoplay(false);
settings.setNoFail(true);
entry.play();
custom.setScrollPct(200);
globalThis.mode = "play";
drum(0);
assert.equal(starts, 1);
snap({});
assert.equal(mode, "play");
assert.equal(stops, 0, "No Fail prevented the break");
settings.setNoFail(false);
snap({});
assert.equal(mode, "snap");
assert.equal(stops, 1, "stop before the next tick or results");
drum(3);
assert.equal(starts, 1, "do not restart audio during the break");
for (const x of [6, 6.2, 6.25, 6.25]) {
  nativeX = x;
  tick(0.016);
  assert.equal(line.position.x, (x - 2) * 2, "follow native motion with hold and speed offsets");
}
songEnd();
tick(0.016);
assert.equal(line.position.x, 8.5);
assert.equal(stops, 1);
songGo(songLast);
drum(0);
assert.equal(starts, 2, "Again restarts the song");
toTitle();
songGo({ id: "stock" });
snap({});
tick(0.016);
assert.equal(line.position.x, nativeX);
toTitle();

const plate = { kind: "plate", t: 1, end: 2, count: 3 };
const gold = { kind: "tap", type: 6, t: 3 };
const run = {};
globalThis.hams = [{ u: {} }];
globalThis.notes = [1, 1.5, 2].map(tp => ({ k: 5, tp, run, custom: plate }));
notes.push({ k: 6, tp: 3, bd: { i: 0 }, custom: gold });
let bursts = 0;
globalThis.gunOn = (note, ts, hammer) => {
  assert.equal(ts, 1);
  hammer.gun = { r: note.run };
  bursts++;
};
const mock = { chart: () => ({ notes: [plate, gold] }) };
runAutoplay(mock, 1);
runAutoplay(mock, 1.5);
assert.equal(bursts, 1);
hams[0].u.gun = null;
runAutoplay(mock, 3);
assert.equal(notes.at(-1).st, 1);

// The footer offers a manual action, never an automatic jump. Simulate a
// regular song with a trailing rest and no board loaded for its final note.
nativeX = 0;
const skip = controls.get("qol-skip");
const intro = controls.get("qol-skip-intro");
const outro = controls.get("qol-skip-outro");
const blocked = () => {
  assert.equal(skip.disabled, true);
  assert.equal(skip.hidden, true);
};
const clock = globalThis.now;
Object.assign(globalThis, {
  cnt: { sc: 700 }, notes: [], boards: [], nextB: 0, drumAt: -8, dB: 1, dS: 2,
  clkA: 0, t0: 4, now: () => ac.currentTime - t0
});
const official = { id: "song", nl: [[], [[1, 1, 0]], []] };
start();
blocked();
toTitle();
songGo({ id: "all", med: 1, nl: official.nl });
blocked();
toTitle();
songGo(official);
blocked();
skip.click();
assert.equal(t0, 4);
assert.deepEqual(scheduled, []);
globalThis.mode = "play";
globalThis.nextB = 3;
ac.currentTime = 8;
tick(0.01);
blocked();
skip.click();
assert.equal(mode, "play");
assert.deepEqual(submitted, []);
songEnd();
assert.deepEqual(submitted, [700], "only native results submit the official score");
toTitle();

// Custom countdown skips preserve the first nail, the retry point and the score label.
globalThis.t0 = 10;
globalThis.notes = [];
entry.set({ song: "Early nail", notes: [{ kind: "tap", t: -0.5 }] });
entry.play();
blocked();
custom.skipLeadIn();
assert.equal(t0, 10);
toTitle();
entry.set({ song: "Countdown", notes: [{ kind: "plate", t: 2, end: 3, count: 2 }], endTime: 10 });
entry.play();
assert.equal(skip.textContent, "Skip intro");
assert.equal(skip.disabled, false);
intro.click();
skip.click();
blocked();
assert.equal(t0, 10);
intro.click();
tick(0.01);
notes.push({ tp: -1, st: 0 });
skip.click();
blocked();
assert.equal(t0, 10);
notes.length = 0;
pauseRun();
blocked();
resumeRun();
tick(0.01);
skip.click();
blocked();
assert.equal(t0, 8);
assert.equal(score.textContent, "Score");
assert.equal(custom.startAt(), 0);
globalThis.mode = "play";
ac.currentTime = 10.5;
tick(0.01);
blocked();
notes.push({ tp: 3, st: 0 });
ac.currentTime = 11;
tick(0.01);
blocked();
notes[0].st = 1;
tick(0.01);
assert.equal(skip.disabled, false);
assert.equal(skip.textContent, "Skip outro");
outro.click();
skip.click();
assert.equal(mode, "play");
outro.click();
tick(0.01);
skip.click();
assert.equal(mode, "srt");
assert.deepEqual(submitted, [700], "custom results remain unranked");
toTitle();
globalThis.now = clock;
console.log("Skip timing, guarded actions and native results ok");

// A saved QOL 1.x configuration has switches but no volume fields.
const saved = new Map([["kanaderu-qol", JSON.stringify({ hammerSfx: false })]]);
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }
});
loader.setEnabled("qol", false);
loader.setEnabled("qol", true);
controls.get("kanaderu-qol-open").click();
const mixer = loader.api.use("qol");
globalThis.mode = "play";
globalThis.busMus = {};
const nailLevel = controls.get("qol-nail-volume");
const hammerLevel = controls.get("qol-hammer-volume");
const muteAll = controls.get("adofai-mute-sfx");
assert.equal(nailLevel.value, "100");
assert.equal(hammerLevel.disabled, true);
assert.equal(hit("dent", 0.5), undefined);
controls.get("adofai-hammer-sfx").click();
assert.equal(hammerLevel.disabled, false);
nailLevel.value = "25";
nailLevel.input();
mixer.setSfxVolume("hammer", 50);
mixer.setSfxVolume("bg", 75);
assert.deepEqual(hit("gn", 0.8, 1.2, 4), ["gn", 0.2, 1.2, 4, undefined]);
assert.equal(hit("bl")[1], 0.25);
assert.equal(hit("dent", 0.8)[1], 0.4);
assert.equal(hit("ambient")[1], 0.75);
assert.equal(hit("wood", 0)[1], 0);
mixer.setBgSfx(false);
muteAll.click();
for (const channel of ["nail", "hammer", "bg"]) {
  assert.equal(controls.get("adofai-" + channel + "-sfx").disabled, true);
  assert.equal(controls.get("qol-" + channel + "-volume").disabled, true);
}
assert.equal(hit("gn"), undefined);
assert.equal(hit("crack"), undefined);
assert.equal(hit("ambient"), undefined);
assert.deepEqual(hit("k", 0.9, 1, 3, busMus), ["k", 0.9, 1, 3, busMus]);
globalThis.cal = true;
assert.equal(hit("k", 0.8)[1], 0.8);
globalThis.cal = false;
globalThis.LANG = "ja";
i18nDom();
assert.equal(nailLevel["aria-label"], "釘の音の音量");
assert.equal(muteAll.textContent, "効果音のミュートを解除");
loader.setEnabled("qol", false);
loader.setEnabled("qol", true);
controls.get("kanaderu-qol-open").click();
assert.equal(controls.get("adofai-hammer-sfx").disabled, true);
const restored = loader.api.use("qol");
restored.setMuteSfx(false);
assert.equal(controls.get("adofai-hammer-sfx").disabled, false);
assert.equal(controls.get("qol-bg-volume").disabled, true);
assert.equal(controls.get("qol-bg-volume").value, "75");
assert.equal(hit("ambient"), undefined);
assert.equal(hit("t")[1], 0.25);
assert.equal(hit("crack")[1], 0.5);
restored.setSfxVolume("hammer", -10);
assert.equal(hit("crack"), undefined);
restored.setSfxVolume("hammer", 200);
assert.equal(hit("crack", 0.6)[1], 0.6);
console.log("QOL mixer, mute, settings migration and music isolation ok");

console.log("QOL input, seeking, custom detection and localized score labels ok");
