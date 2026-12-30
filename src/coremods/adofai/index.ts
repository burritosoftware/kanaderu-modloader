import type { KanaderuMod } from "../../modloader/types.ts";
import { exposeDebugApi, hideDebugApi } from "./debug-api.ts";
import { log } from "./log.ts";
import { stopSong, wrapAudioContexts } from "./runtime/audio.ts";
import { setScrollPct } from "./runtime/spawn.ts";
import { notifyImporter, state } from "./runtime/state.ts";
import { adofaiService } from "./service.ts";
import { mountImportUi, refreshImportUi, restoreSession, unmountImportUi } from "./ui/import-ui.ts";

export const adofaiMod: KanaderuMod = {
  id: "adofai",
  name: "ADOFAI Importer",
  version: "1.0.0",
  prepare() {
    wrapAudioContexts();
  },
  load(api) {
    api.provide(adofaiService);
    mountImportUi(api);
    exposeDebugApi();
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        refreshImportUi();
      });
    }
    log.info("Importer loaded");
    void restoreSession();
  },
  unload() {
    if (state.active || state.wantCustom) {
      try { apiToTitle(); } catch (err) {
        log.warn("Could not return to the title while unloading", err);
      }
    }
    stopSong();
    state.active = false;
    state.wantCustom = false;
    setScrollPct(100);
    unmountImportUi();
    hideDebugApi();
    notifyImporter();
    log.info("Importer unloaded");
  }
};

function apiToTitle(): void {
  const toTitle = window.__kanaderu && (window as Window & { __kanaderu?: { api?: { callToTitle?: () => unknown } } }).__kanaderu?.api?.callToTitle;
  if (typeof toTitle === "function") toTitle();
}
