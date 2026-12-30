import { mySongsMod } from "./my-songs/index.ts";
import { editorMod } from "./editor/index.ts";
import { adofaiMod } from "./adofai/index.ts";
import { customMod } from "./custom/index.ts";
import { qolMod } from "./qol/index.ts";
import { versionMod } from "./version/index.ts";
import type { KanaderuMod } from "../modloader/types.ts";

export const coreMods: KanaderuMod[] = [versionMod, customMod, adofaiMod, qolMod, mySongsMod, editorMod];
