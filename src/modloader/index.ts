import { gameReady, hookApi } from "../hooking/api.ts";
import { installDispatcher } from "../hooking/dispatch.ts";
import { bundledMods } from "./registry.ts";

export function bootModLoader(): void {
  const win = window as Window & {
    __adofaiMod?: unknown;
    __kanaderuModLoaderPage?: boolean;
  };
  if (win.__kanaderuModLoaderPage || win.__adofaiMod) return;
  win.__kanaderuModLoaderPage = true;

  for (const mod of bundledMods) mod.prepare?.();

  const boot = () => {
    if (!gameReady()) {
      setTimeout(boot, 50);
      return;
    }
    installDispatcher();
    for (const mod of bundledMods) mod.setup(hookApi);
    for (const mod of bundledMods) mod.afterReady?.();
  };

  boot();
}
