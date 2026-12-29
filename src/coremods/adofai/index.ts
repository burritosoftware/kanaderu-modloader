import type { KanaderuMod } from "../../modloader/types.ts";
import { exposeDebugApi } from "./debug-api.ts";
import { registerAdoFaiHooks } from "./hooks.ts";
import { wrapAudioContexts } from "./runtime/audio.ts";
import { mountPanel } from "./ui/panel.ts";
import { installSongButton } from "./ui/song-list.ts";

export const adofaiMod: KanaderuMod = {
  id: "adofai",
  prepare() {
    wrapAudioContexts();
  },
  setup(api) {
    registerAdoFaiHooks(api);
  },
  afterReady() {
    mountPanel();
    installSongButton();
    exposeDebugApi();
  }
};
