import { adofaiMod } from "./adofai/index.ts";
import { versionMod } from "./version/index.ts";
import type { KanaderuMod } from "../modloader/types.ts";

export const coreMods: KanaderuMod[] = [versionMod, adofaiMod];
