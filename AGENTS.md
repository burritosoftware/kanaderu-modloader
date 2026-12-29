# Kanaderu Modloader

Userscript that injects a Kanaderu modloader and ships the ADOFAI custom chart importer as the main bundled mod. The game runs at `https://sbcg.succi-brand.com/games/kanaderu/` and the parent page `https://sbcg.succi-brand.com/kanaderu/`.

Source lives in `src/`. `npm run build` writes the installable [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js). Edit TypeScript modules, then rebuild. Do not hand-edit the generated userscript.

## Project layout

- `src/meta.ts` — userscript name, version, and match URLs
- `src/loader/index.ts` — Tampermonkey wrapper, game-path inject, parent-page iframe watch
- `src/page/main.ts` — page entry that boots the modloader
- `src/modloader/` — game-ready boot, static mod registry, and mod contract
- `src/hooking/` — the only modules that name Kanaderu identifiers, plus the wrap/chain API mods use
- `src/coremods/version/` — core version label: title-screen small `Modloader vx.x.x` and ` · Modloader vx.x.x` on `document.title` and `div.title`
- `src/coremods/adofai/` — core ADOFAI importer: chart parse/timeline/zip, hooks, runtime, panel, song list, and debug API
- `mods/` — gitignored custom-mod repo. Each `mods/<id>/index.ts` exports `const mod`. These are discovered at build time and compiled into the same userscript.

Core mods and custom mods must import `src/hooking/api.ts`. They must not assign page functions such as `tick` or `start`.

## Adding a compiled-in mod

Core mods live in `src/coremods/` and are listed in `src/coremods/index.ts`. Custom mods live in the gitignored `mods/` folder.

1. Add `mods/<id>/index.ts` with `export const mod` implementing `KanaderuMod` (`id`, `setup(api)`, optional `prepare` and `afterReady`).
2. Rebuild. `scripts/collect-mods.mjs` discovers custom mods, and the page IIFE includes the modloader, hooking library, core mods, and every custom mod.

If the new mod needs a Kanaderu function the hooking library does not wrap yet, add that wrap in `src/hooking/` first.

## Chart timing

- Parse with the game floor model, not `angle / 180` alone. Three-planet sections use 120 degrees per beat. Twirl, SetSpeed, Pause duration, Hold, and MultiPlanet all change entry times.
- Song time is `(offsetMs / 1000 + floorEntryTime - floor1EntryTime) / pitch`. Floor entry times include the chart countdown. The first floor lands on the song offset, which is the start of gameplay.
- Pause `duration` is the wait in beats. `countdownTicks` is the countdown display and does not add extra wait.
- Midspins (`999`) are not nails.
- AutoPlayTiles sections are not player nails.
- A hold starts on the hold tile and ends when the planet reaches the next tile. That release tile is not a tap. If midspins follow the hold, every later tile that lands on the same release time is also not a tap. A new hold that starts on that same instant stays in the chart.
- Hold duration `0` is still a hold. Duration `N` adds `N` extra loops before the release tile.

## Playback

- Kanaderu bent nails stop the track until the nail is pulled. Custom holds freeze scroll from the hold start through the release, then the track resumes from that frozen place. Song time keeps moving during the hold, so nail positions and board scroll use visual time: song time minus every hold already spent.
- Seek must set the game clock so `now()` equals the requested song time, including audio latency. Starting the song from a lagging clock leaves the music ahead of the chart.
- Custom runs must stay marked debug, and picture stages must stay within the game's last picture. Boards past the vanilla stage count otherwise finish or freeze the run.
- Song files are `.ogg` or `.wav`.
- Song mode lists a custom chart at the top of `#sgl`. The button shows the chart song title and artist, with `Custom` instead of stars. Starting it uses the chosen Normal or Hard difficulty.
- A custom song-mode run must clear `SONG` before `start`. Leaving `SONG` set keeps the stock tune, song BPM, song board limit, and `songEnd`. Choosing a stock song must leave the imported chart inactive.

## Site updates

Kanaderu is one inline classic script plus Three.js. The modloader injects another classic script into the game document so it can read and rewrite page-scope bindings. There is no stable public API beyond `window.__k`.

When the website changes, repair the hooking library first. Leave `src/coremods/adofai/` alone unless chart conversion or importer behavior itself is wrong.

1. Fetch `https://sbcg.succi-brand.com/games/kanaderu/` and extract the largest inline script. The shell page `https://sbcg.succi-brand.com/kanaderu/` only hosts the iframe.
2. Confirm injection still works: no CSP that blocks inline script, same-origin iframe, `window.__k` present, and `typeof tick === "function"` in the game document.
3. Diff the catalog below against the live script. For each name, record whether it is a `function` declaration, a `let`, or a `const`.
4. Probe from the game page with bare identifiers, not `window.*`. `let` bindings such as `SONG`, `songH`, `mode`, `notes`, and `t0` are not `window` properties. `window.SONG` is the wrong lookup. Function declarations such as `tick` and `start` are assignable. `const latency` and `const beatOf` can be called, not replaced.
5. Re-read every function the hooking library wraps. A signature or side-effect change matters even when the name stays the same. Song mode is the template: `songGo` sets `SONG` and calls `start(songH)`. While `SONG` is set, `plan`, `bpmOf`, `drum`, `endI`, `tick`, and `boardDone` follow the stock song.
6. Re-check DOM used by the UI controllers: `#sgl`, `#sgb`, `#sgs`, song button class `sg`, body `data-m` and `song`, title heading `#ttl`, subtitle `#tts`, overlay `div.title`, parent iframe `#frame iframe, iframe[src*='kanaderu']`. The version mod re-applies its labels after `i18nDom()`.
7. Re-measure clock assumptions if sync breaks: `now()` subtracts `latency()`, start lead is `LEAD` plus `LEADB` beats, `audioFresh()` recreates the AudioContext, and seek must set `t0 = ac.currentTime - ts - latency()`.
8. Change `src/hooking/bindings.ts`, `src/hooking/dispatch.ts`, and the ADOFAI song-list or panel selectors if those DOM ids changed. Rebuild with `npm run build`.
9. Run `npm test`, then browser-check a custom Main start, a custom Song-mode start on Normal and Hard, and a stock song.
10. Treat `window.__k.start` as the original unhooked start. Tests that need the mod must call the hooked global `start()`.

The page bundle must stay an unminified classic IIFE. Module scope and renamed identifiers cannot assign page `let`s or replace page functions. The loader injects that bundle as `script.textContent`.

### Binding catalog

Hooked functions: `plan`, `chart`, `addRow`, `grow`, `tick`, `drum`, `start`, `buildRun`, `hurt`, `snap`, `finish`, `audioOn`, `audioFresh`, `pauseRun`, `resumeRun`, `hit`, `toTitle`, `label`, `boardDone`, `songList`, `i18nDom`.

Mutated or read `let`s: `mode`, `notes`, `boards`, `nextB`, `ac`, `t0`, `simT`, `clkA`, `clkP`, `latV`, `pz`, `made`, `tm`, `popAt`, `cur`, `SONG`, `songH`, `lines`, `hams`, `busMus`, `cal`, `pic`.

Read-only consts and helpers: `now`, `latency`, `bpmOf`, `beatOf`, `freeRow`, `drive`, `pullOn`, `easy`, `poseHammer`, `heldOff`, `scBoard`, `picGo`, `picReset`, `setBack`, `placeSky`, `nsOf`, `rnd`, `dent`, `songRk`, `SPB`, `MD`, `BB`, `LASTP`, `TOP`, `THREE`, `nailG`, `NT`, `MN`, `MH`, `OLDN`, `OLD`, `FAT`, `dbg`. The HUD refresh is the page `ui` function. `window.__k` is the debug object.

SFX keys: nail `t`/`k`/`g`, `tk`, `gu`, `pon`, `pf`; hammer `dent`, `crack`, `bent`, `boom`, `wood`, `cb`; music bus `busMus`; calibration `cal`. Background includes the made-text chime.

## Testing

- Run `npm test` or `node test/timeline.test.mjs`.
- Local Camellia and yararara chart packs live in `charts/`. That folder is gitignored.
- The OFNR chart used for hold and WAV checks lives at `/Users/zyjay/Downloads/Once Forgotten, Nothing Remains/ofnr.adofai` with `OnceForgottenNothingRemains.wav`.
- Mute all SFX before playback tests. The song should stay audible.
- Check the section around 8:40 on OFNR: hold floor 10831 releases at the same instant as floor 10834, and that release tile must not also be a nail.
