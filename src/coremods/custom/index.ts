import type { KanaderuApi, KanaderuMod } from "../../modloader/types.ts";
import { stopSong } from "../adofai/runtime/audio.ts";
import { notifyImporter, onImporterChange, state } from "../adofai/runtime/state.ts";
import { registerCustomHooks } from "./hooks.ts";
import { installSongButton, refreshSongButton, removeSongButton } from "./song-list.ts";

let apiRef: KanaderuApi | null = null;
let stopWatch: (() => void) | null = null;

export const customMod: KanaderuMod = {
  id: "custom",
  name: "Custom charts",
  version: "1.0.0",
  core: true,
  load(api) {
    apiRef = api;
    registerCustomHooks(api);
    installSongButton(api);
    stopWatch = onImporterChange(() => refreshSongButton());
  },
  unload() {
    stopWatch?.();
    stopWatch = null;
    if (state.active || state.wantCustom) {
      try { apiRef?.callToTitle(); } catch { /* title return is best-effort while unloading */ }
    }
    stopSong();
    state.active = false;
    state.wantCustom = false;
    removeSongButton();
    notifyImporter();
    apiRef = null;
  }
};
