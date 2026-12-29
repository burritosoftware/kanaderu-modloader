import { coreMods } from "../coremods/index.ts";
import { externalMods } from "./external-mods.ts";
import type { KanaderuMod } from "./types.ts";

export const bundledMods: KanaderuMod[] = [...coreMods, ...externalMods];
