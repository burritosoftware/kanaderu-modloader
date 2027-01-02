import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildTimeline, parseAdoFai, unzip } from "../src/coremods/adofai/chart/index.ts";

import { connect, disconnect, publishChart } from "../src/coremods/adofai/service.ts";
import { normalizeChart } from "../src/coremods/custom/types.ts";
import { state } from "../src/coremods/custom/runtime/state.ts";
import { boardOf, chartRows } from "../src/coremods/custom/runtime/spawn.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const charts = path.join(root, "charts");

function loadChart(rel) {
  const text = fs.readFileSync(path.join(charts, rel), "utf8");
  return buildTimeline(parseAdoFai(text));
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const camelliaChart = "We Could Get More Machinegun Psystyle! (And More Genre Switches) - Camellia (かめりあ)/main.adofai";
let camellia = null;
if (fs.existsSync(path.join(charts, camelliaChart))) {
  camellia = loadChart(camelliaChart);
  assert(camellia.notes.length > 2700, "Camellia note count");
  assert(camellia.notes.every((n) => n.kind === "tap"), "Camellia should be taps only");
  assert(camellia.notes.every((n) => !n.mid), "Camellia should not emit midspin nails");
  assert(Math.abs(camellia.notes[0].t - 1.537) < 0.01, "Camellia first note on the 1.537s offset, got " + camellia.notes[0].t);
  assert(Math.abs(camellia.endTime - 312.29) < 0.05, "Camellia last note near 312.29s, got " + camellia.endTime);
  assert(camellia.notes.every((n) => n.type >= 1 && n.type <= 3), "Camellia tap nails stay in types 1-3");
  assert(camellia.notes.some((n) => n.twirl && n.type >= 2), "Camellia twirls use a larger nail");
  assert(camellia.notes.every((n) => n.twirl ? n.type >= 2 : true), "Twirl nails are never the smallest type");
  const camelliaGaps = camellia.notes.slice(1).map((n, i) => n.t - camellia.notes[i].t);
  assert(Math.min(...camelliaGaps) > 0.01, "Camellia keeps distinct fast notes");
}

const yarararaChart = "yararara/YARARARA1.adofai";
let yararara = null;
let holds = [];
if (fs.existsSync(path.join(charts, yarararaChart))) {
  yararara = loadChart(yarararaChart);
  holds = yararara.notes.filter((n) => n.kind === "hold");
  assert(yararara.notes.length > 700, "Yararara note count, got " + yararara.notes.length);
  assert(holds.length === 1, "Yararara should have one hold");
  assert(holds[0].type === 4, "Yararara hold uses a bent nail");
  assert(holds[0].end > holds[0].t + 3, "Yararara hold should last through extra loops");
  assert(yararara.notes.every((n) => !n.mid), "Yararara should not emit midspin nails");
  assert(Math.abs(yararara.notes[0].t - 0.258) < 0.01, "Yararara first note on the 0.258s offset, got " + yararara.notes[0].t);
  assert(yararara.endTime > 147.9 && yararara.endTime < 148.1, "Yararara end near 148.0s, got " + yararara.endTime);
}

const ofnrPath = "/Users/zyjay/Downloads/Once Forgotten, Nothing Remains/ofnr.adofai";
let ofnr = null;
if (fs.existsSync(ofnrPath)) {
  ofnr = buildTimeline(parseAdoFai(fs.readFileSync(ofnrPath, "utf8")));
  const ofnrHolds = ofnr.notes.filter((n) => n.kind === "hold");
  assert(ofnrHolds.length === 22, "OFNR should keep every hold, got " + ofnrHolds.length);
  assert(ofnr.notes.every((n) => !n.mid), "OFNR should not emit midspin nails");
  assert(Math.abs(ofnr.notes[0].t - 8.433) < 0.01, "OFNR first playable note on the 8.433s offset, got " + ofnr.notes[0].t);
  assert(ofnr.notes[0].floor === 2, "OFNR first note should be floor 2, got " + ofnr.notes[0].floor);
  const longHold = ofnrHolds.find((n) => n.floor === 10090);
  assert(longHold && Math.abs((longHold.end - longHold.t) - 4.465) < 0.02, "OFNR duration-3 hold should last about 4.465s");
  const shortHold = ofnrHolds.find((n) => n.floor === 3440);
  assert(shortHold && shortHold.end > shortHold.t + 0.1, "OFNR duration-0 hold should still last until the release tile");
  assert(!ofnr.notes.some((n) => n.floor === 10093), "OFNR should drop the tap sitting on the floor-10090 hold release");
  assert(!ofnr.notes.some((n) => n.floor === 10834), "OFNR should drop the tap sitting on the floor-10831 hold release");
  assert(ofnr.notes.some((n) => n.kind === "hold" && n.floor === 3442), "OFNR hold chain should keep the next hold that starts on the previous release");
  for (const hold of ofnrHolds) {
    const stacked = ofnr.notes.filter((n) => n.kind === "tap" && Math.abs(n.t - hold.end) < 0.001);
    assert(stacked.length === 0, "OFNR tap landed on hold release floor " + hold.floor);
  }
  assert(Math.abs(ofnr.endTime - 598.461) < 0.05, "OFNR last note near 598.461s, got " + ofnr.endTime);
}

const zipPath = path.join(charts, "We Could Get More Machinegun Psystyle! (And More Genre Switches) - Camellia (かめりあ).zip");
let files = [];
if (fs.existsSync(zipPath)) {
  const zipBuf = fs.readFileSync(zipPath);
  files = await unzip(zipBuf.buffer.slice(zipBuf.byteOffset, zipBuf.byteOffset + zipBuf.byteLength));
  assert(files.some((f) => f.name.endsWith("main.adofai")), "Zip contains main.adofai");
  assert(files.some((f) => f.name.endsWith(".ogg")), "Zip contains ogg");
}

// Exercise the importer boundary and board conversion with older charts.
connect({
  registerSource: () => ({
    clear() {}, dispose() {},
    set(input) { state.chart = normalizeChart(input); }
  })
}, () => {});
for (const chart of [camellia, yararara, ofnr].filter(Boolean)) {
  publishChart({ chart });
  const rows = Array.from({ length: boardOf(chart.endTime) + 1 }, (_, i) => chartRows(i)).flat();
  assert(rows.length === chart.notes.length, "Imported note count changed");
  assert(rows.every(([k, type], i) => Number.isFinite(k) && type === chart.notes[i].type),
    "Legacy nail type or position changed");
}
disconnect();

console.log("timeline ok", {
  camellia: camellia ? { notes: camellia.notes.length, first: camellia.notes[0].t, end: camellia.endTime } : null,
  yararara: yararara ? { notes: yararara.notes.length, holds: holds.length, hold: holds[0], end: yararara.endTime } : null,
  ofnr: ofnr ? { notes: ofnr.notes.length, holds: ofnr.notes.filter((n) => n.kind === "hold").length, first: ofnr.notes[0].t, end: ofnr.endTime } : null,
  zipFiles: files.map((f) => f.name)
});
