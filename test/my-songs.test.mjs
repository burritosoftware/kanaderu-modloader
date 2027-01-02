import assert from "node:assert/strict";
import { coreMods } from "../src/coremods/index.ts";
import { mySongsMod } from "../src/coremods/my-songs/index.ts";
import { createLibrary } from "../src/coremods/my-songs/service.ts";
import { cloneFooterButton, insertFooterButton } from "../src/ui/index.ts";

assert.equal(mySongsMod.core, true);
assert.ok(coreMods.indexOf(mySongsMod) > coreMods.findIndex(mod => mod.id === "custom"));
assert.ok(coreMods.indexOf(mySongsMod) < coreMods.findIndex(mod => mod.id === "editor"));

const audio = new File(["fixture"], "test.wav");
const original = { id: "existing", modified: 1, project: { song: "Existing", audioName: audio.name, stars: 9, notes: [{kind:"tap", t:1}] }, audio };
const records = new Map([[original.id, original]]);
const reads = [];
const store = {
  async metadata() {
    return [...records.values()].map(({audio, ...data}) => ({ ...data, hasAudio: !!audio }));
  },
  async get(id) { reads.push(id); return records.get(id); },
  async save(data) { records.set(data.id, data); },
  async remove(id) { records.delete(id); }
};
const rows = new Map();
const custom = {
  registerSource({ id }) {
    assert.ok(!rows.has(id), "duplicate row");
    const row = {
      set(chart, file) { row.chart = chart; row.file = file; },
      dispose() { rows.delete(id); }
    };
    rows.set(id,row);
    return row;
  }
};
const songs = createLibrary(custom, store);
await songs.restore();
const row = rows.get("editor-existing");
assert.equal(row.file, null);
assert.equal(songs.entries()[0].data.audio, null);
assert.deepEqual(reads, []);
assert.equal((await songs.loadAudio("existing")).audio, audio);
assert.equal(row.file, audio);
await songs.loadAudio("existing");
assert.deepEqual(reads, ["existing"]);
assert.equal(row.chart.stars, 9);
await songs.save({ ...original, project: { ...original.project, song: "Renamed" } });
assert.equal(row.chart.song, "Renamed");
await songs.save({ ...original, id:"copy", modified:2 });
assert.equal(rows.size,2);
await songs.restore();
assert.equal(rows.size,2);
await assert.rejects(songs.save({...original, project:{ song:"Empty", notes:[] }}));
assert.equal(row.chart.song,"Renamed");
const remove = store.remove;
store.remove = async () => { throw new Error("storage"); };
await assert.rejects(songs.remove("existing"));
assert.equal(rows.get("editor-existing"),row);
store.remove = remove;
await songs.remove("copy");
assert.equal(rows.size,1);

// A failed or superseded lookup must never substitute a silent song.
const reloaded = createLibrary(custom, store);
row.dispose();
await reloaded.restore();
const pending = rows.get("editor-existing");
assert.equal(await reloaded.loadAudio("existing", () => false), undefined);
assert.equal(pending.file, null);
records.delete("existing");
await assert.rejects(reloaded.loadAudio("existing"), /Missing/);
assert.equal(pending.file, null);
assert.equal(reloaded.entries()[0].deferred, true);

// The game styles #calb by ID. Clones use a shared, responsive font size.
let resize;
const order = ["calb"];
const foot = { style: { setProperty(k,v) { this[k] = v; } },
  insertBefore(b, anchor) { order.splice(order.indexOf(anchor.id),0,b.id); } };
const anchor = { id:"calb", parentElement:foot, fontSize:"15px",
  cloneNode: () => ({ removeAttribute() {}, replaceChildren() {}, style:{} }) };
globalThis.document = { getElementById: () => anchor, querySelector: () => foot };
globalThis.ResizeObserver = class { constructor(fn) { resize = fn; } observe() {} };
globalThis.getComputedStyle = node => node;
for (const id of ["my-songs-open","editor-open"]) {
  const button = cloneFooterButton(id,id);
  assert.equal(button.style.fontSize,"var(--kanaderu-footer-size, inherit)");
  insertFooterButton(button,anchor);
}
assert.deepEqual(order,["my-songs-open","editor-open","calb"]);
assert.equal(foot.style["--kanaderu-footer-size"],"15px");
anchor.fontSize = "14px";
resize();
assert.equal(foot.style["--kanaderu-footer-size"],"14px");
console.log("My songs persistence, source ownership and responsive footer ok");
