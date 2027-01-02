/**
 * Generate Kanaderu hooking bindings.
 *
 * Default: rewrite live.ts and globals.ts from the committed catalog.
 * --from-game: fetch the live Kanaderu page, rebuild catalog.ts, report drift, then generate.
 * --from-file <path>: same refresh from a saved HTML page or extracted script.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { META } from "../src/meta.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "src/hooking/catalog.ts");
const typesPath = path.join(root, "src/hooking/types.ts");
const bindingsPath = path.join(root, "src/hooking/bindings.ts");
const dispatchPath = path.join(root, "src/hooking/dispatch.ts");
const domPath = path.join(root, "src/hooking/dom.ts");
const snapshotPath = path.join(root, "src/hooking/snapshot.json");
const reportPath = path.join(root, "src/hooking/drift-report.json");

const EXTRA_BINDINGS = ["THREE", "LANG"];
const REQUIRED_HOOKS = [
  "plan",
  "chart",
  "addRow",
  "grow",
  "tick",
  "drum",
  "start",
  "buildRun",
  "hurt",
  "snap",
  "finish",
  "audioOn",
  "audioFresh",
  "pauseRun",
  "resumeRun",
  "hit",
  "toTitle",
  "label",
  "boardDone"
];
const WARN_HOOKS = ["songList", "songGo", "songEnd", "i18nDom"];
const CLOCK_BINDINGS = ["now", "latency", "LEAD", "LEADB", "audioFresh", "beatOf", "endI"];
const COREMOD_HINTS = {
  songGo: ["src/coremods/custom/"],
  songEnd: ["src/coremods/custom/", "src/coremods/qol/"],
  songList: ["src/coremods/custom/"],
  plan: ["src/coremods/custom/"],
  chart: ["src/coremods/custom/"],
  addRow: ["src/coremods/custom/"],
  tick: ["src/coremods/custom/", "src/coremods/qol/"],
  boardDone: ["src/coremods/custom/"],
  start: ["src/coremods/custom/"],
  now: ["src/coremods/custom/", "src/coremods/adofai/"],
  latency: ["src/coremods/adofai/"]
};

export function gameUrl() {
  const match = META.matches.find((entry) => entry.includes("/games/kanaderu"));
  if (!match) throw new Error("src/meta.ts is missing the Kanaderu game match URL");
  return match.replace(/\*$/, "");
}

export function parentUrl() {
  const match = META.matches.find((entry) => /\/kanaderu\/\*$/.test(entry) && !entry.includes("/games/"));
  return match ? match.replace(/\*$/, "") : null;
}

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index < 0) return null;
  const value = process.argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(flag + " needs a file path");
  return value;
}

export function extractGameScript(source) {
  if (!/<script[\s>]/i.test(source)) return source;
  const scripts = [...source.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
  if (!scripts.length) throw new Error("No inline Kanaderu script found");
  scripts.sort((a, b) => b.length - a.length);
  return scripts[0];
}

function collectNames(declaration, into) {
  if (ts.isIdentifier(declaration)) {
    into.push(declaration.text);
    return;
  }
  if (ts.isObjectBindingPattern(declaration) || ts.isArrayBindingPattern(declaration)) {
    for (const element of declaration.elements) {
      if (!ts.isOmittedExpression(element)) collectNames(element.name, into);
    }
  }
}

function paramList(fn) {
  return fn.parameters.map((param) => {
    const name = ts.isIdentifier(param.name) ? param.name.text : param.name.getText();
    return (param.dotDotDotToken ? "..." : "") + name + (param.questionToken || param.initializer ? "?" : "");
  });
}

function hashText(text) {
  return createHash("sha256").update(text).digest("hex");
}

function callableFromInitializer(initializer) {
  if (!initializer) return null;
  if (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer)) return initializer;
  return null;
}

export function scanGameScript(script) {
  const source = ts.createSourceFile("kanaderu-game.js", script, ts.ScriptTarget.ES2020, true, ts.ScriptKind.JS);
  const functions = [];
  const lets = [];
  const consts = [];
  const callables = {};
  const values = {};
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      functions.push(statement.name.text);
      callables[statement.name.text] = {
        kind: "function",
        params: paramList(statement),
        hash: hashText(statement.getText(source))
      };
      continue;
    }
    if (!ts.isVariableStatement(statement)) continue;
    const flags = statement.declarationList.flags;
    const target = flags & ts.NodeFlags.Let ? lets : flags & ts.NodeFlags.Const ? consts : null;
    if (!target) continue;
    for (const declaration of statement.declarationList.declarations) {
      collectNames(declaration.name, target);
      if (!ts.isIdentifier(declaration.name)) continue;
      const callable = callableFromInitializer(declaration.initializer);
      if (callable) {
        callables[declaration.name.text] = {
          kind: flags & ts.NodeFlags.Const ? "const" : "let",
          params: paramList(callable),
          hash: hashText(declaration.getText(source))
        };
      } else if (declaration.initializer) {
        values[declaration.name.text] = {
          hash: hashText(declaration.initializer.getText(source)),
          text: declaration.initializer.getText(source)
        };
      }
    }
  }
  if (!functions.includes("tick")) throw new Error("Live Kanaderu script is missing function tick");
  if (!script.includes("__k")) throw new Error("Live Kanaderu script is missing window.__k");
  const overlap = functions.filter((name) => lets.includes(name) || consts.includes(name));
  if (overlap.length) throw new Error("Kanaderu binding names overlap: " + overlap.join(", "));
  const missingRequired = REQUIRED_HOOKS.filter((name) => !functions.includes(name));
  if (missingRequired.length) {
    throw new Error("Live Kanaderu script is missing required hooks: " + missingRequired.join(", "));
  }
  return { functions, lets, consts, callables, values };
}

function splitParams(list) {
  const params = [];
  let current = "";
  let depth = 0;
  for (const char of list) {
    if (char === "(" || char === "<" || char === "[" || char === "{") depth++;
    else if (char === ")" || char === ">" || char === "]" || char === "}") depth--;
    if (char === "," && depth === 0) {
      if (current.trim()) params.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) params.push(current.trim());
  return params;
}

function typedParamList(type) {
  const wrapped = type.match(/\(\((.*)\)\s*=>/);
  if (wrapped) return wrapped[1];
  const simple = type.match(/^\((.*)\)\s*=>/);
  return simple ? simple[1] : null;
}

export function readTypedSignatures(typesSrc = readFileSync(typesPath, "utf8")) {
  const typed = {};
  for (const match of typesSrc.matchAll(/^\s*var\s+([A-Za-z_$][\w$]*)\s*:\s*(.+);/gm)) {
    const list = typedParamList(match[2]);
    if (list == null) continue;
    const names = splitParams(list).map((part) => part.replace(/:.*$/, "").trim()).filter(Boolean);
    typed[match[1]] = {
      params: names,
      required: names.filter((name) => !name.endsWith("?")).length,
      max: names.some((name) => name.startsWith("...")) ? Infinity : names.length
    };
  }
  return typed;
}

function mentionedNames(filePath) {
  const source = readFileSync(filePath, "utf8");
  return new Set([...source.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)].map((match) => match[1]));
}

function watchedCallables(scan) {
  const typed = readTypedSignatures();
  const bindings = mentionedNames(bindingsPath);
  const dispatch = mentionedNames(dispatchPath);
  const names = new Set([
    ...Object.keys(typed),
    ...CLOCK_BINDINGS,
    ...Object.keys(scan.callables).filter((name) => bindings.has(name) || dispatch.has(name))
  ]);
  return [...names].filter((name) => scan.callables[name] || scan.values[name]).sort();
}

function filesFor(name) {
  const files = [];
  const typed = readTypedSignatures();
  if (typed[name]) files.push("src/hooking/types.ts");
  if (mentionedNames(dispatchPath).has(name)) files.push("src/hooking/dispatch.ts");
  if (mentionedNames(bindingsPath).has(name)) files.push("src/hooking/bindings.ts");
  for (const hint of COREMOD_HINTS[name] || []) files.push(hint);
  return [...new Set(files)];
}

function readGameDom() {
  const source = readFileSync(domPath, "utf8");
  const entries = {};
  for (const match of source.matchAll(/^\s*([A-Za-z_$][\w$]*)\s*:\s*"([^"]+)"/gm)) {
    entries[match[1]] = match[2];
  }
  return entries;
}

function hasId(html, id) {
  return new RegExp("\\bid\\s*=\\s*[\"']" + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\"']").test(html);
}

function hasClass(html, className) {
  return new RegExp("\\bclass\\s*=\\s*[\"'][^\"']*\\b" + className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(html);
}

export function checkDom(html, script, parentHtml = "") {
  const missing = [];
  const gameDom = readGameDom();
  const add = (target, detail, files) => missing.push({ target, detail, files });

  for (const [key, value] of Object.entries(gameDom)) {
    if (key === "parentFrame") continue;
    if (key === "songButtonClass") {
      if (!/className\s*=\s*["']sg(?:\s|["'])/.test(script) && !hasClass(html, "sg")) {
        add(".sg", "song button class sg is missing from the game script and HTML", ["src/hooking/dom.ts", "src/ui/", "src/coremods/custom/"]);
      }
      continue;
    }
    if (key === "songTemplate") continue;
    if (value.startsWith(".")) {
      if (!hasClass(html, value.slice(1))) add(value, "class " + value + " is missing", ["src/hooking/dom.ts", "src/ui/"]);
      continue;
    }
    if (!hasId(html, value)) add("#" + value, "GAME_DOM." + key + " is missing", ["src/hooking/dom.ts", "src/ui/"]);
  }

  const extras = [
    ["sgx", "#sgx", "dialog button fallback"],
    ["ttl", "#ttl", "title heading"],
    ["tts", "#tts", "title subtitle"]
  ];
  for (const [id, target, detail] of extras) {
    if (!hasId(html, id)) add(target, detail + " is missing", ["src/ui/", "src/coremods/version/"]);
  }
  if (!hasClass(html, "title")) add("div.title", "title overlay is missing", ["src/coremods/version/"]);
  if (!/id\s*=\s*["']ask["'][\s\S]*class\s*=\s*["'][^"']*\bbt\b/.test(html)) {
    add("#ask .bt button", "pause dialog button row is missing", ["src/ui/"]);
  }
  if (!/id\s*=\s*["']edl["'][\s\S]*<span[\s\S]*<i/.test(html)) {
    add("#edl", "endless switch markup changed", ["src/ui/"]);
  }
  if (!html.includes("sbcg-lang") || !html.includes("navigator.language") || !/\blang\b/.test(html)) {
    add("LANG", "game language bootstrap changed", ["src/i18n/", "src/hooking/bindings.ts"]);
  }
  if (!/data-m/.test(html) && !/data-m/.test(script)) {
    add("body[data-m]", "mode attribute is missing", ["src/ui/", "src/coremods/"]);
  }

  if (parentHtml) {
    if (!hasId(parentHtml, "lang")) add("#lang", "parent language select is missing", ["src/loader/", "src/i18n/"]);
    if (!/iframe/i.test(parentHtml)) add(gameDom.parentFrame, "parent game iframe is missing", ["src/hooking/dom.ts", "src/loader/"]);
  }
  return missing;
}

function formatSignature(entry) {
  if (!entry) return "(missing)";
  return (entry.kind || "function") + "(" + (entry.params || []).join(", ") + ")";
}

function readSnapshot() {
  if (!existsSync(snapshotPath)) return null;
  return JSON.parse(readFileSync(snapshotPath, "utf8"));
}

export function buildDriftReport({ source, previousCatalog, scan, html, script, parentHtml }) {
  const snapshot = readSnapshot();
  const typed = readTypedSignatures();
  const watched = watchedCallables(scan);
  const report = {
    source,
    baseline: !snapshot,
    catalog: {
      hooks: diffPair(previousCatalog.functions, scan.functions),
      lets: diffPair(previousCatalog.lets, scan.lets),
      consts: diffPair(previousCatalog.consts, scan.consts)
    },
    signatures: [],
    bodies: [],
    types: [],
    values: [],
    dom: html ? checkDom(html, script, parentHtml) : []
  };

  for (const name of watched) {
    const live = scan.callables[name];
    if (!live) {
      if (CLOCK_BINDINGS.includes(name) && scan.values[name]) continue;
      report.signatures.push({
        name,
        before: snapshot?.signatures?.[name] ? formatSignature(snapshot.signatures[name]) : "(watched)",
        after: "(missing)",
        files: filesFor(name)
      });
      continue;
    }
    const previous = snapshot?.signatures?.[name];
    if (previous && formatSignature(previous) !== formatSignature(live)) {
      report.signatures.push({
        name,
        before: formatSignature(previous),
        after: formatSignature(live),
        files: filesFor(name)
      });
    }
    if (snapshot?.bodies?.[name] && snapshot.bodies[name] !== live.hash) {
      report.bodies.push({ name, files: filesFor(name) });
    }
    const declared = typed[name];
    if (declared && live.params.length < declared.required) {
      report.types.push({
        name,
        live: formatSignature(live),
        typed: "(" + declared.params.join(", ") + ")",
        files: filesFor(name)
      });
    }
  }

  for (const name of CLOCK_BINDINGS) {
    const live = scan.values[name];
    if (!live) continue;
    const previous = snapshot?.values?.[name];
    if (previous && previous !== live.hash) {
      report.values.push({
        name,
        before: snapshot.valueText?.[name] || previous,
        after: live.text,
        files: ["src/hooking/bindings.ts", "src/coremods/adofai/", "src/coremods/custom/"]
      });
    }
  }

  return report;
}

function diffPair(before, after) {
  const previous = new Set(before);
  const next = new Set(after);
  return {
    added: after.filter((name) => !previous.has(name)),
    removed: before.filter((name) => !next.has(name))
  };
}

function catalogChanged(report) {
  return ["hooks", "lets", "consts"].some((key) => report.catalog[key].added.length || report.catalog[key].removed.length);
}

export function reportHasDrift(report) {
  return catalogChanged(report)
    || report.signatures.length
    || report.bodies.length
    || report.types.length
    || report.values.length
    || report.dom.length;
}

export function printDriftReport(report) {
  console.log("Kanaderu drift report");
  console.log("source:", report.source);
  if (report.baseline) console.log("baseline: no previous snapshot; wrote src/hooking/snapshot.json");

  const printDiff = (label, diff) => {
    if (!diff.added.length && !diff.removed.length) return;
    console.log(label + " added:", diff.added.join(", ") || "(none)");
    console.log(label + " removed:", diff.removed.join(", ") || "(none)");
    console.log("  update src/hooking/catalog.ts accessors are regenerated automatically");
  };
  printDiff("hooks", report.catalog.hooks);
  printDiff("lets", report.catalog.lets);
  printDiff("consts", report.catalog.consts);

  if (report.signatures.length) {
    console.log("signatures:");
    for (const item of report.signatures) {
      console.log("  " + item.name + ": " + item.before + " -> " + item.after);
      console.log("    update " + item.files.join(", "));
    }
  }
  if (report.types.length) {
    console.log("typed helpers:");
    for (const item of report.types) {
      console.log("  " + item.name + ": live " + item.live + " cannot satisfy typed " + item.typed);
      console.log("    update " + item.files.join(", "));
    }
  }
  if (report.bodies.length) {
    console.log("bodies:");
    for (const item of report.bodies) {
      console.log("  " + item.name + " body changed");
      console.log("    re-read " + item.name + "; update " + (item.files.join(", ") || "src/hooking/"));
    }
  }
  if (report.values.length) {
    console.log("clock values:");
    for (const item of report.values) {
      console.log("  " + item.name + ": " + item.before + " -> " + item.after);
      console.log("    update " + item.files.join(", "));
    }
  }
  if (report.dom.length) {
    console.log("dom:");
    for (const item of report.dom) {
      console.log("  missing " + item.target + ": " + item.detail);
      console.log("    update " + item.files.join(", "));
    }
  }
  if (!reportHasDrift(report)) console.log("no drift");
  console.log("report written to src/hooking/drift-report.json");
}

function writeSnapshot(scan, source) {
  const signatures = {};
  const bodies = {};
  for (const [name, entry] of Object.entries(scan.callables)) {
    signatures[name] = { kind: entry.kind, params: entry.params };
    bodies[name] = entry.hash;
  }
  const values = {};
  const valueText = {};
  for (const name of CLOCK_BINDINGS) {
    if (!scan.values[name]) continue;
    values[name] = scan.values[name].hash;
    valueText[name] = scan.values[name].text;
  }
  writeFileSync(snapshotPath, JSON.stringify({ source, signatures, bodies, values, valueText }, null, 2) + "\n");
}

function formatList(names) {
  return names.map((name) => "  " + JSON.stringify(name)).join(",\n");
}

function writeCatalog(scanned) {
  const catalog = `/**
 * Canonical Kanaderu page-binding catalog.
 *
 * Generated by \`npm run bindings\`. Do not edit the scanned lists by hand.
 * Function declarations are hookable. Let bindings are readable and writable.
 * Const bindings are readable or callable.
 */

export const HOOK_NAMES = [
${formatList(scanned.functions)}
] as const;

export const LET_BINDINGS = [
${formatList(scanned.lets)}
] as const;

export const CONST_BINDINGS = [
${formatList(scanned.consts)}
] as const;

export const EXTRA_BINDINGS = [${EXTRA_BINDINGS.map((name) => JSON.stringify(name)).join(", ")}] as const;

export const REQUIRED_HOOKS = [
${formatList(REQUIRED_HOOKS)}
] as const;

export const WARN_HOOKS = [${WARN_HOOKS.map((name) => JSON.stringify(name)).join(", ")}] as const;

export const PAGE_BINDINGS = [
  ...HOOK_NAMES,
  ...LET_BINDINGS,
  ...CONST_BINDINGS,
  ...EXTRA_BINDINGS
] as const;

export type HookName = (typeof HOOK_NAMES)[number];
export type LetBinding = (typeof LET_BINDINGS)[number];
export type ConstBinding = (typeof CONST_BINDINGS)[number];
export type PageBinding = (typeof PAGE_BINDINGS)[number];
`;
  writeFileSync(catalogPath, catalog);
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch " + url + ": " + response.status);
  return response.text();
}

async function readGameSource() {
  const file = argValue("--from-file");
  if (file) return { source: readFileSync(path.resolve(file), "utf8"), parentHtml: "", label: file };
  const url = gameUrl();
  const html = await fetchText(url);
  if (/Content-Security-Policy/i.test(html)) {
    console.warn("Kanaderu page includes a Content-Security-Policy header or tag");
  }
  let parentHtml = "";
  const parent = parentUrl();
  if (parent) {
    try { parentHtml = await fetchText(parent); }
    catch (err) { console.warn("Could not fetch parent page", parent, err); }
  }
  return { source: html, parentHtml, label: url };
}

async function refreshCatalog() {
  const previous = readCatalogLists();
  const page = await readGameSource();
  const script = extractGameScript(page.source);
  const scan = scanGameScript(script);
  const html = /<script[\s>]/i.test(page.source) ? page.source : "";
  const report = buildDriftReport({
    source: page.label,
    previousCatalog: previous,
    scan,
    html,
    script,
    parentHtml: page.parentHtml
  });
  writeCatalog(scan);
  writeSnapshot(scan, page.label);
  writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
  printDriftReport(report);
  console.log("refreshed catalog from", page.label, {
    hooks: scan.functions.length,
    lets: scan.lets.length,
    consts: scan.consts.length
  });
  if (report.types.length || report.dom.length) process.exitCode = 1;
  return scan;
}

function readCatalogLists() {
  const source = readFileSync(catalogPath, "utf8");
  const read = (name) => {
    const block = source.match(new RegExp("export const " + name + " = \\[([\\s\\S]*?)\\] as const;"));
    if (!block) throw new Error("Missing " + name + " in catalog.ts");
    return [...block[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  };
  return {
    functions: read("HOOK_NAMES"),
    lets: read("LET_BINDINGS"),
    consts: read("CONST_BINDINGS"),
    extras: read("EXTRA_BINDINGS")
  };
}

function readCase(name) {
  return `      case ${JSON.stringify(name)}: return ${name};`;
}

function writeCase(name) {
  return `    case ${JSON.stringify(name)}:\n      ${name} = value as typeof ${name};\n      return true;`;
}

function generateAccessors(lists) {
  const typesSrc = readFileSync(typesPath, "utf8");
  const declared = new Set([...typesSrc.matchAll(/^\s*var\s+([A-Za-z_$][\w$]*)\s*:/gm)].map((match) => match[1]));
  const readable = [...lists.functions, ...lists.lets, ...lists.consts, ...lists.extras];
  const live = `/**
 * Generated live accessors for Kanaderu page bindings.
 *
 * Do not edit. Run \`node scripts/generate-bindings.mjs\` after changing
 * \`src/hooking/catalog.ts\`. Each case names the classic-script identifier
 * directly so minified page bundles keep those names intact.
 */

export function readLive(name: string): unknown {
  try {
    switch (name) {
${readable.map(readCase).join("\n")}
      default:
        return undefined;
    }
  } catch {
    return undefined;
  }
}

export function writeLet(name: string, value: unknown): boolean {
  switch (name) {
${lists.lets.map(writeCase).join("\n")}
    default:
      return false;
  }
}

export function replaceLiveFn(name: string, value: unknown): boolean {
  switch (name) {
${lists.functions.map(writeCase).join("\n")}
    default:
      return false;
  }
}
`;
  const missingGlobals = readable.filter((name) => !declared.has(name));
  const globals = `/**
 * Generated Kanaderu globals that are not already typed in types.ts.
 *
 * Do not edit. Run \`node scripts/generate-bindings.mjs\` after changing
 * \`src/hooking/catalog.ts\`.
 */

export {};

declare global {
${missingGlobals.map((name) => `  var ${name}: any;`).join("\n")}
}
`;
  writeFileSync(path.join(root, "src/hooking/live.ts"), live);
  writeFileSync(path.join(root, "src/hooking/globals.ts"), globals);
  console.log("generated live bindings", {
    readable: readable.length,
    lets: lists.lets.length,
    hooks: lists.functions.length,
    globals: missingGlobals.length
  });
}

async function main() {
  const refresh = process.argv.includes("--from-game") || process.argv.includes("--from-file");
  if (refresh) await refreshCatalog();
  generateAccessors(readCatalogLists());
}

const invoked = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invoked) await main();
