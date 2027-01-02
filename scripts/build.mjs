import * as esbuild from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { PAGE_BINDINGS } from "../src/hooking/catalog.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const collected = spawnSync(process.execPath, [path.join(root, "scripts/collect-mods.mjs")], {
  cwd: root,
  stdio: "inherit"
});
if (collected.status !== 0) process.exit(collected.status ?? 1);
const generated = spawnSync(process.execPath, [path.join(root, "scripts/generate-bindings.mjs")], {
  cwd: root,
  stdio: "inherit"
});
if (generated.status !== 0) process.exit(generated.status ?? 1);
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

function metaGrants() {
  const block = metaSrc.match(/grants:\s*\[([\s\S]*?)\]/);
  if (!block) throw new Error("Missing meta grants");
  return [...block[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
}

function userscriptHeader(minify) {
  const downloadUrl = metaField(minify ? "downloadUrlMin" : "downloadUrl");
  return [
    "// ==UserScript==",
    `// @name         ${metaField("name")}`,
    `// @namespace    ${metaField("namespace")}`,
    `// @version      ${metaField("version")}`,
    `// @description  ${metaField("description")}`,
    `// @description:ja ${metaField("descriptionJa")}`,
    `// @description:ko ${metaField("descriptionKo")}`,
    `// @description:th ${metaField("descriptionTh")}`,
    `// @downloadURL  ${downloadUrl}`,
    `// @updateURL    ${downloadUrl}`,
    ...metaMatches().map((match) => `// @match        ${match}`),
    `// @run-at       ${metaField("runAt")}`,
    ...metaGrants().map((grant) => `// @grant        ${grant}`),
    "// ==/UserScript==",
    ""
  ].join("\n");
}

function bindingPattern(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(?<![\\w$])" + escaped + "(?![\\w$])");
}

function assertPageBindings(pageSource) {
  const missing = PAGE_BINDINGS.filter((name) => !bindingPattern(name).test(pageSource));
  if (missing.length) {
    throw new Error("Page bundle lost required Kanaderu binding names: " + missing.join(", "));
  }
}

async function buildVariant(minify) {
  const shared = {
    bundle: true,
    minify,
    keepNames: !minify,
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
  assertPageBindings(pageSource);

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

  const pageFile = minify ? "dist/page.min.js" : "dist/page.js";
  const loaderFile = minify ? "dist/loader.min.js" : "dist/loader.js";
  const userscriptFile = minify ? "kanaderu-modloader.min.user.js" : "kanaderu-modloader.user.js";
  const userscript = userscriptHeader(minify) + loader.outputFiles[0].text;

  mkdirSync(path.join(root, "dist"), { recursive: true });
  writeFileSync(path.join(root, pageFile), pageSource);
  writeFileSync(path.join(root, loaderFile), loader.outputFiles[0].text);
  writeFileSync(path.join(root, userscriptFile), userscript);

  console.log("built " + userscriptFile, {
    minify,
    pageBytes: pageSource.length,
    userscriptBytes: userscript.length
  });
}

await buildVariant(false);
await buildVariant(true);
