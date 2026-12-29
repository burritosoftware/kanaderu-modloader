import * as esbuild from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const collected = spawnSync(process.execPath, [path.join(root, "scripts/collect-mods.mjs")], {
  cwd: root,
  stdio: "inherit"
});
if (collected.status !== 0) process.exit(collected.status ?? 1);
const metaSrc = readFileSync(path.join(root, "src/meta.ts"), "utf8");

function metaField(name) {
  const match = metaSrc.match(new RegExp(name + ":\\s*\"([^\"]+)\""));
  if (!match) throw new Error("Missing meta field " + name);
  return match[1];
}

function metaMatches() {
  const block = metaSrc.match(/matches:\s*\[([\s\S]*?)\]/);
  if (!block) throw new Error("Missing meta matches");
  return [...block[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
}

function userscriptHeader() {
  return [
    "// ==UserScript==",
    `// @name         ${metaField("name")}`,
    `// @namespace    ${metaField("namespace")}`,
    `// @version      ${metaField("version")}`,
    `// @description  ${metaField("description")}`,
    ...metaMatches().map((match) => `// @match        ${match}`),
    `// @run-at       ${metaField("runAt")}`,
    `// @grant        ${metaField("grant")}`,
    "// ==/UserScript==",
    ""
  ].join("\n");
}

const shared = {
  bundle: true,
  minify: false,
  keepNames: true,
  target: "es2020",
  legalComments: "none",
  logLevel: "info"
};

const page = await esbuild.build({
  ...shared,
  entryPoints: [path.join(root, "src/page/main.ts")],
  format: "iife",
  write: false,
  platform: "browser"
});

const pageSource = page.outputFiles[0].text;
if (!pageSource.includes("tick") || !pageSource.includes("SONG")) {
  throw new Error("Page bundle lost required Kanaderu binding names");
}

const loader = await esbuild.build({
  ...shared,
  entryPoints: [path.join(root, "src/loader/index.ts")],
  format: "iife",
  write: false,
  platform: "browser",
  define: {
    __PAGE_SOURCE__: JSON.stringify(pageSource)
  }
});

mkdirSync(path.join(root, "dist"), { recursive: true });
writeFileSync(path.join(root, "dist/page.js"), pageSource);
writeFileSync(path.join(root, "dist/loader.js"), loader.outputFiles[0].text);
writeFileSync(
  path.join(root, "kanaderu-modloader.user.js"),
  userscriptHeader() + loader.outputFiles[0].text
);

console.log("built kanaderu-modloader.user.js", {
  pageBytes: pageSource.length,
  userscriptBytes: userscriptHeader().length + loader.outputFiles[0].text.length
});
