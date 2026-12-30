import type { KanaderuMod } from "../../modloader/types.ts";
import { exposeDebugApi, hideDebugApi } from "./debug-api.ts";
import { log } from "./log.ts";
import type { CustomService } from "../custom/service.ts";
import { adofaiService, connect, disconnect } from "./service.ts";
import { mountImportUi, openImportUi, setStatus, refreshImportUi, restoreSession, unmountImportUi } from "./ui/import-ui.ts";

export const adofaiMod: KanaderuMod = {
  id: "adofai",
  name: "ADOFAI Importer",
  version: "1.0.0",
  load(api) {
    const custom = api.use<CustomService>("custom");
    if (!custom) throw new Error("Custom song service unavailable");
    try {
      connect(custom, () => {
        setStatus("Load an ADOFAI chart, then choose it from the song list.");
        openImportUi(api);
      });
      mountImportUi(api);
    } catch (error) {
      disconnect();
      unmountImportUi();
      throw error;
    }
    api.provide(adofaiService);
    exposeDebugApi(api);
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
    disconnect();
    unmountImportUi();
    hideDebugApi();
    log.info("Importer unloaded");
  }
};
