import { gameReady, readGameLang } from "../hooking/api.ts";
import { installDispatcher } from "../hooking/dispatch.ts";
import { setLiveLangReader } from "../i18n/index.ts";
import { META } from "../meta.ts";
import { log } from "./log.ts";
import { finishBoot, prepareBundled, publishLoader } from "./runtime.ts";

export function bootModLoader(): void {
  const win = window as Window & {
    __kanaderuModLoaderPage?: boolean;
  };
  if (win.__kanaderuModLoaderPage) {
    log.warn("Page bundle already started");
    return;
  }
  win.__kanaderuModLoaderPage = true;
  setLiveLangReader(readGameLang);

  log.info("Starting modloader", META.version);
  prepareBundled();
  publishLoader();

  const boot = () => {
    if (!gameReady()) {
      setTimeout(boot, 50);
      return;
    }
    try {
      installDispatcher();
    } catch (err) {
      log.error("Failed to install game hooks", err);
      return;
    }
    log.info("Game ready, hooks installed");
    finishBoot();
  };

  boot();
}
