# Kanaderu Modloader

Userscript that injects a Kanaderu modloader. The all-in-one build ships the version label, the ADOFAI custom chart importer, the custom chart song loader, the required My songs library, the optional chart editor, and the QOL mod. The same mod contract can also be loaded later from a separate userscript. The game runs at `https://sbcg.succi-brand.com/games/kanaderu/` and the parent page `https://sbcg.succi-brand.com/kanaderu/`.

Source lives in `src/`. `npm run build` writes both installable userscripts: the unminified [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js) and the minified [`kanaderu-modloader.min.user.js`](kanaderu-modloader.min.user.js). `npm run build:min` runs the same dual build. Every rebuild must write both files so they stay in sync. Edit TypeScript modules, then rebuild. Do not hand-edit the generated userscripts. Each userscript header includes `@downloadURL` and `@updateURL` pointing at its matching GitHub raw file on `master`.

## Working directory

Work directly in the repository folder the user specified. Make edits, run tests and build artifacts there. Do not use a separate working copy or stage changes in a side directory for later transfer.

## README policy

Do not edit the root `README.md`. If you spot a worthwhile change, suggest it to the user and briefly explain why it would help.

## Project layout

- [`docs/`](docs/README.md) — developer guides for creating mods, using the hooking and UI APIs, and registering custom song loaders with one or more Song mode entries. Keep the guides and examples in sync with public API changes.
- `src/meta.ts` — userscript name, version, match URLs, GM grants, and GitHub `@downloadURL` / `@updateURL` values for the min and non-min files
- `src/loader/index.ts` — userscript wrapper, game-path inject, parent-page iframe watch, manager menu toggles
- `src/page/main.ts` — page entry that boots the modloader
- `src/modloader/` — boot, dual register path, load/unload, enable flags, and the public `window.__kanaderu` API
- `src/i18n/` — language detection and string tables. Follows Kanaderu `LANG` / `sbcg-lang`
- `src/hooking/` — the only modules that name Kanaderu identifiers, plus the wrap/chain API mods use. [`catalog.ts`](src/hooking/catalog.ts) is the canonical binding list. [`live.ts`](src/hooking/live.ts) and [`globals.ts`](src/hooking/globals.ts) are generated from that catalog. [`snapshot.json`](src/hooking/snapshot.json) is the last accepted live scan. Refresh all of these with `npm run bindings`
- `src/ui/` — Kanaderu UI library. Clone existing game nodes. Do not invent overlay chrome
- `src/coremods/version/` — core version label: title-screen small `Modloader vx.x.x` and ` · Modloader vx.x.x` on `document.title` and `div.title`
- `src/coremods/adofai/` — ADOFAI importer: chart parse/timeline/zip, IndexedDB persistence, import dialog, and the `adofai` service
- `src/coremods/custom/` — custom chart song loader: song-list row, song-mode start/playback, and custom-run hooks. It provides the format-independent `custom` service. See [custom song loaders](docs/custom-song-loaders.md) for the chart contract and multi-entry examples
- `src/coremods/editor/` — optional 3D chart editor. See [the editor guide](docs/editor.md). Use the `my-songs` service for saves and the library shortcut. Only the temporary playtest source belongs to the editor.
- `src/coremods/my-songs/` — required song library. Keep .kanaderu files chart-only, keep audio separate in the existing kanaderu-editor IndexedDB database and register one custom source per saved song.
- `src/coremods/qol/` — QOL mod: no-fail, autoplay, combo counter, SFX volumes and mutes, scrubber, and scroll speed. Combo counter is on by default. QOL settings persist in `kanaderu-qol`. No Fail, Autoplay, the scrubber, and scroll speed apply only while a custom chart is playing
- `mods/` — gitignored custom-mod repo. Each `mods/<id>/index.ts` exports `const mod`. These are discovered at build time and compiled into the same userscript

Core mods and custom mods receive the public API in `load(api)`. They must not assign page functions such as `tick` or `start`. External userscripts use the same API through `window.__kanaderu`.

## Public API

After the page IIFE boots, the game window exposes:

- `window.__kanaderu.apiVersion` — currently `1`
- `window.__kanaderu.version` — loader version
- `window.__kanaderu.ready`
- `window.__kanaderu.api` — hooking helpers plus `ui`, `lang`, `t`, `provide`, `use`, and `unhookAll`
- `window.__kanaderu.register(mod)` / `unregister(id)` / `setEnabled(id, on)` / `list()`. `list()` includes each mod `version`.

`api.hook(name, handler)` adds a handler owned by the loading mod and returns an unhook function. Disabling or unloading a mod also calls `unhookOwner` for that id.

The loader logs startup, hook install, mod load/unload, enable/disable, and failures with `[Kanaderu]` and `console.info` / `console.warn` / `console.error`. The ADOFAI importer logs chart/song load, restore, clear, and failures with `[Kanaderu:adofai]`. The custom chart loader uses the `[Kanaderu:custom]` prefix for custom start and playback failures. Do not add tick-level or other routine logs.

`api.ui` clones Kanaderu nodes:

- `cloneSongButton(id)` from `#sgl .sg:not(.all):not([data-custom-song])`. Never clone Shuffle or copy stock badge IDs
- `insertPlaybackButton(button)` positions a cloned footer action above sound and pause.
- `insertSongButton(button)` at the top of `#sgl`
- `cloneDialog(id, title)` from `#ask.box`
- `fitDialog(parts, width, scrollBody?)` to widen a cloned dialog
- `cloneButton(label, id)` from a dialog `.bt` button
- `buttonRow()` for a native `.bt` group
- `fitToolbarButton(button, tune?)` so toolbar labels stay on one line, with an optional compact size
- `cloneFooterButton(label, id)` from `#calb`
- `insertFooterButton(button, before?)` before a footer child or at the left of `.foot`, with the game's 10px gap
- `cloneSwitch(id, label, checked)` from `#edl`
- `cloneHudMeter(id)` from `#ms`
- `hiddenFileInput`, `rangeInput`, `numberInput`, `textInput`, and `selectInput` only because Kanaderu has no such widgets

Mods must not ship a second stylesheet or recreate song rows, dialogs, or switches from scratch. File inputs stay hidden and open from a cloned button.

`api.provide(service)` publishes a service under the current mod id. `api.use("adofai")` reads it. The ADOFAI service exposes `chart()`, `active()`, `seekTo()`, `songChartTime()`, `scrubMax()`, `startAt()`, `scrollPct()`, `setScrollPct()`, `now()`, and `onChange()`.

`api.lang()` returns the current Kanaderu language: `ja`, `en`, `ko`, or `th`. `api.t(text, vars?)` resolves a string for that language. Pass a current English source string to use the built-in table, or a custom map `{ en, ja?, ko?, th? }`. Missing translations fall back to English. `{name}` placeholders are replaced from `vars`. Custom mods are not required to translate, but they should use these helpers instead of reading `LANG` or `sbcg-lang` themselves. Re-apply custom labels from an `i18nDom` hook.

Kanaderu language comes from `?lang`, then `localStorage["sbcg-lang"]`, then `navigator.language`. The game stores the live value on `self.LANG`. Changing the parent-page language picker reloads the iframe. Core-mod labels follow that language and keep the current English text when the language is English.

If a userscript starts before the loader, push the mod onto `window.__kanaderuPending` on the game window, or onto the parent window so the loader can copy it into the iframe.

## Mod contract

```ts
export const mod = {
  id: "example",
  name: "Example",
  version: "1.0.0",
  prepare() {},
  load(api) {
    api.hook("tick", (next, dt) => next(dt));
  },
  unload() {}
};
```

- `id` must be unique. Duplicate ids are ignored
- `version` is required. Bundled mods ship with a version, and the manager menu shows it
- `prepare` runs before the game is ready, and only for enabled bundled mods
- `load(api)` runs after the dispatcher is installed
- `unload()` must remove UI, stop playback side effects, and drop services. Hooks owned by the mod are removed by the loader
- `core: true` mods cannot be toggled. The version label, custom chart loader and My songs are core
- A compiled-in mod and an external userscript with the same `id` cannot both load. The first registration wins

## Adding a compiled-in mod

Core mods live in `src/coremods/` and are listed in `src/coremods/index.ts`. Custom mods live in the gitignored `mods/` folder.

1. Add `mods/<id>/index.ts` with `export const mod` implementing `KanaderuMod`.
2. Rebuild with `npm run build`. That writes both the minified and unminified userscripts. `scripts/collect-mods.mjs` discovers custom mods, and the page IIFE includes the modloader, hooking library, UI library, core mods, and every custom mod.

If the new mod needs a Kanaderu function the hooking library does not wrap yet, add that wrap in `src/hooking/` first.

## Adding an external userscript mod

Match the same two Kanaderu URLs. Use `@grant none`. Wait for the game window, then register:

```js
function gameWindow() {
  if (/\/games\/kanaderu\/?/.test(location.pathname)) return window;
  const frame = document.querySelector("#frame iframe, iframe[src*='kanaderu']");
  return frame && frame.contentWindow;
}

function register() {
  const win = gameWindow();
  if (!win) return setTimeout(register, 50);
  const mod = {
    id: "example",
    name: "Example",
    version: "1.0.0",
    load(api) {
      api.hook("tick", (next, dt) => next(dt));
    },
    unload() {}
  };
  if (win.__kanaderu) win.__kanaderu.register(mod);
  else {
    win.__kanaderuPending = win.__kanaderuPending || [];
    win.__kanaderuPending.push(mod);
  }
}

register();
```

The all-in-one userscript already contains the official mods. An external copy of `adofai`, `custom`, `my-songs`, `editor`, or `qol` is ignored if that id is already registered.

## Manager toggles

The loader userscript grants `GM_registerMenuCommand`, `GM_unregisterMenuCommand`, `GM_getValue`, `GM_setValue`, and `unsafeWindow`. The manager menu starts with `Modloader vx.x.x · x mods enabled`, then `Click a mod to enable/disable`, a blank entry, `Mods:`, and the toggleable mods sorted by name as `Name vx.x.x · Enabled` or `Name vx.x.x · Disabled`. After another blank entry, `Core mods:` lists required mods sorted by name as `Name vx.x.x · Enabled (required)`. Core mods cannot be turned off. Those manager labels follow the site language, and stay in that English wording when the language is English. Flags persist in `kanaderu-disabled-mods`. The page IIFE also mirrors them to `localStorage` and `window.__kanaderuDisabled`.

Disabling ADOFAI returns to the title only for its own run. Other loaders keep their entries and playback. Disabling QOL leaves custom chart playback intact.

## Chart timing

- Parse with the game floor model, not `angle / 180` alone. Three-planet sections use 120 degrees per beat. Twirl, SetSpeed, Pause duration, Hold, and MultiPlanet all change entry times.
- Song time is `(offsetMs / 1000 + floorEntryTime - floor1EntryTime) / pitch`. Floor entry times include the chart countdown. The first floor lands on the song offset, which is the start of gameplay.
- Pause `duration` is the wait in beats. `countdownTicks` is the countdown display and does not add extra wait.
- Midspins (`999`) are not nails.
- AutoPlayTiles sections are not player nails.
- A hold starts on the hold tile and ends when the planet reaches the next tile. That release tile is not a tap. If midspins follow the hold, every later tile that lands on the same release time is also not a tap. A new hold that starts on that same instant stays in the chart.
- Hold duration `0` is still a hold. Duration `N` adds `N` extra loops before the release tile.

## Playback

- Type 5 is an iron plate. Publish one `kind: "plate"` note with `t`, `end` and `count`. The loader supplies native strike rows and their shared run metadata. Hold the button while the board scrolls. Type 6 is a gold tap. Keep existing version 1 charts readable.
- Shuffle uses `MED`, `body.med`, `#sg_all` and `songRk(2)`. Forward its native selection and ranking calls. Clear medley state on custom start. Check stock NEW badges, Shuffle, plate playback across a board boundary and gold taps during browser tests.

- Kanaderu bent nails stop the track until the nail is pulled. Custom holds freeze scroll from the hold start through the release, then the track resumes from that frozen place. Song time keeps moving during the hold, so nail positions and board scroll use visual time: song time minus every hold already spent.
- Seek must set the game clock so `now()` equals the requested song time, including audio latency. Starting the song from a lagging clock leaves the music ahead of the chart.
- Custom runs must stay marked debug. Native songEnd ignores that flag for ranking. Suppress ranking setup, best scores, submissions and the #rk button with #rkn for custom songs through results, even after state.active clears. Song mode already hides the building pictures, so custom playback no longer drives Main-mode picture stages.
- Song files are `.ogg` or `.wav`.
- Song mode lists a custom chart at the top of `#sgl`. Use `api.ui.setSongButton` for the title, artist, localized Custom badge and native star mark. An optional integer `stars` from 1 to 10 shows ★1–★10. Unrated songs show ★?. Empty actions keep a text label. Starting it uses the chosen Normal, Hard, or Nightmare difficulty.
- Each source registers a separate row with `api.use("custom").registerSource({ id, title, hint, color, badge, onEmpty })`. Dispose all handles on unload. The empty ADOFAI row opens the import dialog.
- A custom chart starts through the song-mode path: hide `#sgb`, set `SONG` to a synthetic song with a unique id, add `body.song`, set `fresh=false`, then `start(songH)`. Native `songGo` looks the id up in `SONGS`, so the custom loader hooks `songGo` and starts the imported chart itself. Again after the result screen also calls `songGo(songLast)`. Returning to the title or using Again starts the chart from the beginning. A stored `startAt` applies only to the next start, such as editor Test from here.
- While `SONG` is set, `boardDone` returns immediately, `picStep` hides the building pictures, and `body.song` hides `#pt`. Custom playback still replaces `plan`, `chart`, `grow`, `drum`, and board scroll so the imported nails and song play. Custom runs end with `songEnd`, not Main-mode `finish`.
- Choosing a stock song, or starting Main mode, must leave the imported chart inactive. Stock `songGo` must still run for real `SONGS` ids.
- QOL skip switches enable manual prompts for custom tracks only. Do not skip playable time or unresolved judgments. Keep stock results on the native ranking path and custom results unranked. Skip intro ends at song zero and never counts as a scrubber seek.
- No Fail, Autoplay, the scrubber, and scroll speed apply only while the custom chart is active. Native Main mode and stock Song mode keep vanilla fail and hit rules.
- Use `api.use("custom")?.isCustomTrack()` to test active custom playback. Pass a song object to classify it during selection or results. QOL blocks manual strikes and releases only during custom Autoplay. The localized `#scl` score label records Autoplay and No Fail independently through results, even if switched off. Add Scrubber only after a committed in-run seek. Keep all three feature names in English and include the local translation and custom-only qualifier in non-English settings. Keep pause, resume and UI input working.
- Loaded chart and song bytes persist in IndexedDB `kanaderu-adofai` until Clear.
- Import controls live in a cloned `#ask` dialog opened from the `ADOFAI` footer button or empty song row. The ADOFAI footer button is title-only. The custom chart still appears at the top of `#sgl`. QOL controls live in a cloned `#ask` dialog opened from a footer button. That button sits at the left of `.foot` on the title screen and moves to the left of the volume button during gameplay. The combo counter sits under `#ms` and is on by default. QOL settings persist in localStorage `kanaderu-qol`.

## Performance and rhythm-game architecture

Protect input timing, audio sync and consistent frame delivery. A single long frame can delay a strike or release even when average FPS looks good. Keep startup light on phones and make the cost of a run predictable as the chart and saved library grow.

### Choose when work runs

- **Boot.** Install every available catalog hook once. Publish services, connect the editor to My songs, restore Song mode rows, insert footer buttons and mount the combo and skip controls. In the parent, keep one load listener per iframe element. Mutations may rediscover the same frame many times. A replacement frame needs its own listener.
- **First open.** Clone each dialog once on demand. Handle entry from the empty ADOFAI row, My songs Edit and the editor's library shortcut as well as footer clicks. Create the editor board and preview audio only in the editor on the title screen. QOL can first open during play by explicit user action. Language changes and service updates must work before any dialog exists. Unload must clean up listeners, observers, audio and UI even if the panel never opened.
- **Restore.** Keep ADOFAI bytes encoded until the existing playback decoder needs them. Manual import can validate audio immediately. The v1 My songs store combines chart and audio in each record. Walk it with a cursor, retain metadata and the presence of audio, and release each record. Avoid `getAll()` and retaining every File on its source. An audio filename alone does not prove a file is attached.
- **Selection.** Fetch only the chosen saved file before Play, Edit or Song mode start, including direct `songGo`. Recheck the selected record and screen after awaiting storage. A superseded read must not start a run or replace a newer save. A read failure must not turn a song with audio into a silent chart. Keep storage and library work out of gameplay hooks.
- **Play.** Use the latency-adjusted song clock for judgments and the existing visual-time conversion for board positions. Frame deltas are for animation. Preserve input timestamps, hold releases, pause/resume, seek and restart behavior across slow frames. Never delay a judgment to batch UI work.

### Write small, predictable hooks

- Use synchronous handlers with an early return to `next(...args)` when the mod does not apply. Forward arguments and return values exactly. Keep the installed wrapper after the last unhook. The empty path passes the original receiver and `arguments` without building a rest array. Nonempty calls traverse the live handler list in registration order.
- Keep generated `readLive` cases as direct identifiers under one outer `try/catch`. Missing and uninitialized bindings return `undefined`. Preserve the single classic page IIFE and public names. Lazy UI saves construction work, while bundle size still affects parsing.
- In `tick`, `grow`, `hit`, strike and release paths, avoid new full-chart scans, repeated sorting, temporary collections, layout reads, logging and asynchronous setup. Prepare reusable data when the chart changes. Give cached values an explicit owner and reset point. Check seeks in both directions, Again and unload for stale state.
- Update only changed HUD values. Sync combo styles on mount, reattachment, start and localization. Keep computed-style reads out of ordinary ticks and hits. Use the QOL tick for continuous scrubber and scroll updates and refresh on open or input. Preserve per-frame custom `onChange` for other subscribers and the distinct committed-seek notification.
- Profile before changing Autoplay scans, SFX classification or handler dispatch. Preserve hit order, sound routing, hook identity and stock behavior. Keep optimizations local to the module that owns the work.

### Verify performance changes

1. Run `npm test`, `npm run typecheck` and `npm run build`. Run `node scripts/bench-dispatch.mjs` before and after under the same Node version and comparable load, with matching builds. Compare raw and gzip bytes for both userscripts and both page bundles. Check empty, one-handler and two-handler medians. Keep noisy timings out of pass/fail tests.
2. Reload with a saved ADOFAI chart and multiple audio-backed library entries. Verify rows and footer actions appear before any of the four dialogs, editor canvas or preview Audio exist. Count restore decodes with an available AudioContext. Expect zero. Check that only the selected library entry is fetched and that audio plays after refresh.
3. Use a browser performance trace for gameplay claims. Repeat the same dense section on the same device, difficulty, scroll speed and settings. Inspect long frames, garbage collection, forced layout and audio or input drift around holds, plate boundaries and seeks. Check steady play with QOL closed and open. An attached combo meter should cause zero style copies over 100 ordinary ticks.
4. Record the setup and the observed change. Node call timings measure dispatch overhead. Browser operation counts show work avoided. Measure phone startup or frame times directly before claiming a speedup there. Add deterministic regression tests for behavior and operation counts where practical.

## Site updates

Kanaderu is one inline classic script plus Three.js. The modloader injects another classic script into the game document so it can read and rewrite page-scope bindings. The stable public API is `window.__kanaderu`. `window.__k` remains the game debug object.

When the website changes, repair the hooking library first. Leave `src/coremods/adofai/` alone unless chart conversion or importer behavior itself is wrong. Leave `src/coremods/custom/` alone unless custom song-mode start or playback itself is wrong. Repair `src/ui/` if Kanaderu dialog, song-button, or switch markup changed.

1. Run `npm run bindings`. That fetches `https://sbcg.succi-brand.com/games/kanaderu/` from the game match in `src/meta.ts`, extracts the largest inline script, rebuilds [`src/hooking/catalog.ts`](src/hooking/catalog.ts), regenerates the live accessors, and prints a drift report. The shell page `https://sbcg.succi-brand.com/kanaderu/` only hosts the iframe. Use `node scripts/generate-bindings.mjs --from-file <saved.html>` to refresh from a saved page.
   Save the first report before repeating the scan. The generator refreshes the snapshot and overwrites `src/hooking/drift-report.json`, so a second scan can say "no drift" while the working tree still contains site changes. Compare the catalog and snapshot with the last accepted revision.
2. Confirm injection still works: no CSP that blocks inline script, same-origin iframe, `window.__k` present, and `typeof tick === "function"` in the game document.
3. Read the drift report from `npm run bindings`. It lists catalog name changes, watched signature changes, watched body changes, clock-value changes, typed helpers the live function can no longer satisfy, and missing DOM targets, plus the files to update.
4. Probe from the game page with bare identifiers, not `window.*`. `let` bindings such as `SONG`, `songH`, `mode`, `notes`, and `t0` are not `window` properties. `window.SONG` is the wrong lookup. Function declarations such as `tick` and `start` are assignable. `const latency` and `const beatOf` can be called, not replaced.
5. Re-read only the functions named under `bodies` or `signatures` in the drift report. A signature or side-effect change matters even when the name stays the same. Song mode is the template: `songGo` sets `SONG` and calls `start(songH)`. While `SONG` is set, `plan`, `bpmOf`, `drum`, `endI`, `tick`, and `boardDone` follow the stock song. Custom charts keep `SONG` set for that song-mode path, then override playback hooks.
6. Repair only the DOM targets named in the drift report. The usual set is `#sgl`, `#sgb`, `#sgs`, song button class `sg`, `#ask`, `#edl`, `#sgx`, `#calb`, `.foot`, body `data-m` and `song`, title heading `#ttl`, subtitle `#tts`, overlay `div.title`, parent iframe `#frame iframe, iframe[src*='kanaderu']`, parent language select `#lang`. Confirm the game still sets `self.LANG` from `?lang`, `sbcg-lang`, then `navigator.language`. Core mods re-apply their localized labels after `i18nDom()`.
7. If the drift report lists `now`, `latency`, `LEAD`, `LEADB`, or `audioFresh`, re-measure clock assumptions: `now()` subtracts `latency()`, start lead is `LEAD` plus `LEADB` beats, `audioFresh()` recreates the AudioContext, and seek must set `t0 = ac.currentTime - ts - latency()`.
8. Update the files named in the drift report. That includes typed helpers in `src/hooking/bindings.ts` and `src/hooking/types.ts` when a signature or side effect changed, and `src/hooking/dom.ts` plus `src/ui/` when a DOM target changed. Rebuild with `npm run build`. That command must write both the minified and unminified userscripts.
9. Run `npm test`, then browser-check Main mode with a chart loaded, a custom Song-mode start on Normal and Hard with no building visuals, a stock song, persistence across refresh, No Fail, Autoplay, the scrubber, and scroll speed only during the custom run, and manager toggles.
10. Treat `window.__k.start` as the original unhooked start. Tests that need the mod must call the hooked global `start()`.

The default page bundle must stay an unminified classic IIFE. Module scope and renamed identifiers cannot assign page `let`s or replace page functions. The loader injects that bundle as `script.textContent`. The minified export may compress that IIFE, but Kanaderu binding names such as `tick`, `SONG`, `fresh`, and `songLast` must stay intact.

### Binding catalog

The full live list is [`src/hooking/catalog.ts`](src/hooking/catalog.ts), written by `npm run bindings`. `HOOK_NAMES` is every Kanaderu `function` declaration and is hookable. `LET_BINDINGS` are readable and writable. `CONST_BINDINGS` are readable or callable. `PAGE_BINDINGS` is the union the build asserts against, plus `THREE` and `LANG`. Required boot hooks are `REQUIRED_HOOKS`. `scripts/build.mjs` imports `PAGE_BINDINGS` from the catalog and must not keep a second list.

The HUD refresh is the page `ui` function. `window.__k` is the debug object. `self.LANG` is the live game language.

SFX keys: nail `t`/`k`/`g`, `tk`, `gu`, `pon`, `pf`, `gn`, `bl`, `cy`; hammer `dent`, `crack`, `bent`, `boom`, `wood`, `cb`; music bus `busMus`; calibration `cal`. Background includes the made-text chime. QOL stores independent 0–100% volumes for nail, hammer and background effects. Master mute disables the controls and preserves each switch and level.

## Testing

- Run `npm test` for timeline, localization, editor round trips, and custom loader integration tests.
- Local Camellia and yararara chart packs live in `charts/`. That folder is gitignored.
- The OFNR chart used for hold and WAV checks lives at `/Users/username/Downloads/Once Forgotten, Nothing Remains/ofnr.adofai` with `OnceForgottenNothingRemains.wav`.
- Mute all SFX before playback tests. The song should stay audible.
- Check the section around 8:40 on OFNR: hold floor 10831 releases at the same instant as floor 10834, and that release tile must not also be a nail.
- `window.__adofaiMod` remains a debug helper for chart load, seek, and QOL setters.
