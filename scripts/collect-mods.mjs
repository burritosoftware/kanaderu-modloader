import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const modsDir = path.join(root, "mods");
const outFile = path.join(root, "src/modloader/external-mods.ts");

function ident(id) {
  const cleaned = id.replace(/[^A-Za-z0-9_]/g, "_");
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : "mod_" + cleaned;
}

const found = [];
if (existsSync(modsDir)) {
  for (const entry of readdirSync(modsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const indexPath = path.join(modsDir, entry.name, "index.ts");
    if (!existsSync(indexPath)) {
      throw new Error("Custom mod " + entry.name + " is missing index.ts");
    }
    const source = readFileSync(indexPath, "utf8");
    if (!/\bexport\s+const\s+mod\b/.test(source) && !/\bexport\s*\{[^}]*\bmod\b/.test(source)) {
      throw new Error("Custom mod " + entry.name + " must export const mod");
    }
    found.push(entry.name);
  }
}

found.sort();

const lines = [
  "import type { KanaderuMod } from \"./types.ts\";",
  ...found.map((id) => `import { mod as ${ident(id)}Mod } from \"../../mods/${id}/index.ts\";`),
  "",
  "export const externalMods: KanaderuMod[] = [" + found.map((id) => ident(id) + "Mod").join(", ") + "];",
  ""
];

writeFileSync(outFile, lines.join("\n"));
console.log("collected external mods", found);
