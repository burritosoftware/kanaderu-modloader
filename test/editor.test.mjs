import assert from "node:assert/strict";
import { blank, chartForPlay, createNote, duration, editNote, History, moveNote, snap } from "../src/coremods/editor/model.ts";
import { deserialize, serialize } from "../src/coremods/my-songs/storage.ts";
import { camera, paint, timestamp } from "../src/coremods/editor/view.ts";
import { editorMod } from "../src/coremods/editor/index.ts";
import { normalizeChart } from "../src/coremods/custom/types.ts";

assert.equal(editorMod.id, "editor");
assert.ok(!editorMod.core);
const p = { ...blank(), song: "Test", artist: "Example", offsetMs: 50, audioName: "sample.wav" };
assert.equal(snap(p, 0.29), 0.3);
assert.equal(snap({ ...p, grid: 0 }, 0.291), 0.291);
assert.equal(snap(p, -1), 0);
const hold = createNote(4, 2, 3.5, 1.25);
assert.deepEqual(moveNote(hold, 1), { ...hold, t: 1, end: 2.5 });
const plate = createNote(5, 3.5, 4.5, 1, 7);
const gold = createNote(6, 5);
const extended = deserialize(serialize({ ...p, notes: [plate, gold] }));
assert.deepEqual(extended.notes, [plate, gold]);
assert.deepEqual(moveNote(plate, 2), { ...plate, t: 2, end: 3 });
assert.throws(() => editNote(extended, -1, createNote(1, 4)), /collision/);
for (const count of [1, 2.5, 65]) {
  assert.throws(() => normalizeChart({ ...p, notes: [{ ...plate, count }] }));
}
assert.throws(() => normalizeChart({ ...p, notes: [{ ...plate, end: 86400 }] }));
assert.throws(() => normalizeChart({ ...p, notes: [plate, createNote(1, 4)] }), /plate/);
const history = new History(p);
for (const n of [hold, createNote(1,0), createNote(3,1), createNote(2,0.5)]) {
  history.commit(editNote(history.project,-1,n));
}
const project = history.project;
assert.equal(duration(project), 3.5);
assert.equal(duration(project, 4), 4);
assert.equal(duration({ ...project, endTime: 8 }), 8);
assert.deepEqual(project.notes.map(n => n.t), [0,0.5,1,2]);
for (const t of [0,2,3,3.5]) assert.throws(() => editNote(project,-1,createNote(1,t)), /collision/);
assert.throws(() => editNote(project,-1,createNote(4,1.1,2.1)), /collision/);
assert.throws(() => editNote(project,-1,createNote(4,4,4)), /range/);
assert.equal(editNote(project,-1,createNote(4,3.5,4)).notes.length, 5);
history.travel(false);
assert.equal(history.project.notes.length, 3);
history.travel(true);
assert.equal(history.project, project);
history.travel(false);
history.commit(editNote(history.project,0));
assert.equal(history.canRedo,false);
assert.equal(project.notes.length,4);

// Export only the v1 chart fields, even if a caller supplies extra runtime data.
const json = serialize({ ...project, audio: "SECRET", notes: project.notes.map(n => ({ ...n, bytes: "SECRET" })) });
assert.ok(!json.includes("SECRET"));
const restored = deserialize("\uFEFF"+json);
assert.equal(restored.audioName,"sample.wav");
assert.deepEqual(restored.notes,project.notes);
assert.equal(serialize(restored),json);
assert.equal(restored.stars, undefined);
const rated = deserialize(serialize({...project, stars: 8}));
assert.equal(chartForPlay(rated).stars, 8);
assert.throws(() => deserialize(JSON.stringify({...JSON.parse(json), stars: 11})), /stars/);
assert.deepEqual(normalizeChart(chartForPlay(restored)).notes,project.notes);
for (const invalid of [{ version: 2 }, { format: "other" }, { bpm: 0 }, { grid: 9 }, { volume: 2 },
  { notes: [{kind:"tap",type:9,t:1}] }, { notes: [hold,hold] }, { notes: [createNote(1,86401)] }]) {
  assert.throws(() => deserialize(JSON.stringify({...JSON.parse(json),...invalid})));
}
for (const angle of [-18,0,18]) {
  const view = camera(800,320,angle,125,2);
  assert.ok(Math.abs(view.timeAt(...view.point(250,0,15))-4) < 1e-8);
  assert.ok(Math.abs(view.timeAt(view.point(250)[0])-4) < 1e-8);
}
assert.equal(timestamp(60.05),"1:00.050");
// Hit testing uses the same rotated coordinates as the mesh, including the hold handle.
globalThis.devicePixelRatio = 1;
const context = new Proxy({}, { get: () => () => {} });
const canvas = { clientWidth: 800, clientHeight: 320, getContext: () => context };
const scene = { project, cursor: 2, selected: -1, zoom: 170, angle: 7 };
const view = paint(canvas, scene);
const lens = camera(800,320,scene.angle,scene.zoom,scene.cursor);
assert.equal(view.pick(...lens.point(0)).index,3);
assert.equal(view.pick(...lens.point(255)).release,true);
assert.equal(view.pick(...lens.point(255, -16)).release,true);
const plateView = paint(canvas, { ...scene, project: extended, cursor: 3.5 });
assert.equal(plateView.pick(...lens.point(85)).index, 0);
assert.equal(plateView.pick(...lens.point(170)).release, true);
assert.equal(plateView.pick(...lens.point(255)).index, 1);
// Stop at the dialog factory so this test needs no canvas or audio mocks.
let footer, client, mode = "title";
const dialogs = [];
globalThis.document = { getElementById: () => ({ parentElement: {} }) };
globalThis.MutationObserver = class { observe() {} disconnect() {} };
const library = { connectEditor(value) { client = value; return () => { client = undefined; }; } };
const api = {
  use: id => id === "my-songs" ? library : {},
  GAME_DOM: {}, hook() {}, original: () => true, getMode: () => mode, t: text => text.en,
  ui: {
    cloneFooterButton: (_, id) => ({ id, remove() { footer = undefined; } }),
    insertFooterButton(button) { footer = button; },
    cloneDialog(id) { dialogs.push(id); throw new Error("dialog factory"); }
  }
};
editorMod.load(api);
assert.equal(footer.id, "editor-open");
assert.deepEqual(dialogs, []);
mode = "play";
footer.onclick();
assert.equal(client.edit({}), false);
assert.deepEqual(dialogs, []);
editorMod.unload();
assert.equal(footer, undefined);
assert.equal(client, undefined);
mode = "title";
editorMod.load(api);
assert.throws(() => footer.onclick(), /dialog factory/);
assert.throws(() => client.edit({}), /dialog factory/);
assert.deepEqual(dialogs, ["chart-editor", "chart-editor"]);
editorMod.unload();
console.log("Editor tests passed");
