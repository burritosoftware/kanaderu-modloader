import { ScopedService } from "../../modloader/services.ts";
import type { KanaderuMod } from "../../modloader/types.ts";
import { registerCustomHooks } from "./hooks.ts";
import { wrapAudioContexts } from "./runtime/audio.ts";
import { createService } from "./service.ts";

export const customMod: KanaderuMod = {
  id: "custom",
  name: "Custom charts",
  version: "1.1.0",
  core: true,
  prepare: wrapAudioContexts,
  load(api) {
    registerCustomHooks(api);
    api.provide(new ScopedService(signal => createService(api, signal)));
  }
};
