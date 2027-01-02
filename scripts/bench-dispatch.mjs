import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { HOOK_NAMES } from "../src/hooking/catalog.ts";
import { hook, installDispatcher, original } from "../src/hooking/dispatch.ts";

for (const name of HOOK_NAMES) globalThis[name] = function () { return name; };
const start = performance.now();
installDispatcher();
const results = { installDispatcherMs: performance.now() - start };

function measure(fn) {
  const iterations = 1_000_000;
  let result;
  for (let i = 0; i < 100_000; i++) result = fn(1 / 60);
  const samples = [];
  for (let round = 0; round < 5; round++) {
    const before = performance.now();
    for (let i = 0; i < iterations; i++) result = fn(1 / 60);
    samples.push((performance.now() - before) * 1e6 / iterations);
    if (result !== "tick") throw new Error("Unexpected tick result");
  }
  return samples.sort((a, b) => a - b)[2];
}

results.originalTickNs = measure(original("tick"));
results.emptyTickNs = measure(globalThis.tick);
const pass = (next, dt) => next(dt);
hook("tick", pass);
results.oneHandlerTickNs = measure(globalThis.tick);
hook("tick", pass);
results.twoHandlerTickNs = measure(globalThis.tick);

for (const [key, path] of Object.entries({
  userscript: "kanaderu-modloader.user.js",
  userscriptMin: "kanaderu-modloader.min.user.js",
  page: "dist/page.js",
  pageMin: "dist/page.min.js"
})) {
  const url = new URL("../" + path, import.meta.url);
  if (!existsSync(url)) continue;
  const bytes = readFileSync(url);
  results[key + "Bytes"] = bytes.length;
  results[key + "GzipBytes"] = gzipSync(bytes).length;
}
console.log(JSON.stringify(results, null, 2));
