# Creating a mod

[Guide index](README.md) · [Mod types](../src/modloader/types.ts) · [Registration code](../src/modloader/runtime.ts)

## Try a standalone userscript

Install one [loader build](../README.md#install) in your userscript manager. Create a separate script with the following contents. Allow it to run in frames. Matching the game URL covers both the direct game and the embedded game when the manager runs scripts in iframes.

~~~js
// ==UserScript==
// @name         Kanaderu run counter
// @namespace    example.kanaderu
// @version      1.0.0
// @match        https://sbcg.succi-brand.com/games/kanaderu/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  let count = 0;
  const mod = {
    id: "example-run-counter",
    name: "Run counter",
    version: "1.0.0",
    load(api) {
      api.hook("start", (next, h) => {
        const result = next(h);
        console.info("Start calls since enable", ++count);
        return result;
      });
    },
    unload() { count = 0; }
  };
  if (window.__kanaderu) window.__kanaderu.register(mod);
  else (window.__kanaderuPending ??= []).push(mod);
})();
~~~

Reload and start a run. The game console should show a count. The example counts calls to `start`, including retries. Open the userscript manager's mod menu to disable the counter, start again, then re-enable it. You should see exactly one log on the next start.

Use the page's JavaScript world so your script can see the loader. If your manager isolates scripts, check its injection settings. A script on the parent page can also find the same-origin game via `document.querySelector("#frame iframe, iframe[src*='kanaderu']")?.contentWindow`. Register against that window and use its document for DOM operations. Re-register when the iframe reloads. Running directly in the frame avoids that bookkeeping.

## Build a TypeScript mod into the loader

Install dependencies with `npm ci` from the repository root. Create `mods/example-counter/index.ts`. The directory is gitignored, so keep your mod sources under separate version control if you plan to share them.

~~~ts
import type { KanaderuMod } from "../../src/modloader/types.ts";

export const mod: KanaderuMod = {
  id: "example-counter",
  name: "Run counter",
  version: "1.0.0",
  load(api) {
    let count = 0;
    api.hook("start", (next, h) => {
      const result = next(h);
      console.info("Start calls since enable", ++count);
      return result;
    });
    api.provide({ count: () => count });
  }
};
~~~

Run these commands from the repository root using Node.js with native TypeScript type stripping, such as Node 24.

~~~sh
npm run typecheck
npm test
npm run build
~~~

[Discovery](../scripts/collect-mods.mjs) scans immediate, non-hidden directories under `mods/` in sorted order. Each needs an `index.ts` with a named `mod` export. Choose distinct folder names even after punctuation becomes underscores. The generated `src/modloader/external-mods.ts` is overwritten. Install either resulting `kanaderu-modloader.user.js` or `kanaderu-modloader.min.user.js`. Rebuild both with the same command after edits.

## Lifecycle and ownership

- Give each mod a stable, unique `id`, display `name` and string `version`. Duplicate IDs are ignored. Bundled mods register before queued external mods. Avoid the built-in IDs `version`, `custom`, `adofai`, `my-songs`, `editor` and `qol`.
- Optional `prepare()` runs once at boot for enabled bundled mods before the game is ready. It has no API argument. External scripts and later enable operations skip it.
- `load(api)` runs synchronously after the dispatcher is installed. The loader queues early external registrations until the bundled services are available. Use the supplied API for ownership. The global `window.__kanaderu.api` belongs to the loader.
- `api.provide(value)` publishes one value under your mod ID. Calling it again replaces the value. Another mod can read `api.use<{ count(): number }>("example-counter")?.count()` in TypeScript. A missing or disabled provider returns `undefined`. Look up optional dependencies again when needed. A cached object can outlive its provider.
- `unload()` receives no arguments. Keep cleanup functions in module scope. Remove DOM nodes, external listeners, subscriptions, timers and song sources. Cancel pending work or ignore late results. The loader automatically removes hooks, your published service, and custom song entries and subscriptions owned by your mod. A failed load also releases these resources but skips `unload`, so roll back partially mounted UI in a catch block.
- The loader does not await lifecycle promises. Start async work from `load` with an explicit rejection handler. Reserve `core: true` for required loader infrastructure. Core mods cannot be disabled or unregistered.

## Diagnose registration

Run the following in the game frame after boot.

~~~js
const loader = window.__kanaderu;
console.log(loader?.version, loader?.apiVersion, loader?.ready);
console.table(loader?.list());
~~~

`list()` reports `id`, localized `name`, `version`, `enabled`, `loaded`, `core` and `bundled`. An enabled mod with `loaded: false` after boot may have thrown during load. Check the first `[Kanaderu]` error. For local testing use `loader.setEnabled("example-counter", false)` and then `true`. Enable flags persist. `loader.unregister(id)` unloads and forgets a non-core registration for this page. Its userscript can register again on reload.

Next read the [hook guide](hooking-api.md), [UI guide](ui-api.md) or [custom song guide](custom-song-loaders.md).
