# Hooking API

[Guide index](README.md) · [Binding catalog](../src/hooking/catalog.ts) · [Dispatcher and signatures](../src/hooking/dispatch.ts) · [Public helpers](../src/hooking/api.ts) · [Game types](../src/hooking/types.ts)

## Wrap a call

Install hooks in `load(api)`. The dispatcher wraps every Kanaderu `function` declaration listed in [`HOOK_NAMES`](../src/hooking/catalog.ts). A handler receives `next` and the current arguments. Forward all arguments explicitly and return the result. Calling `next()` without arguments forwards zero arguments.

~~~ts
import type { KanaderuMod } from "../../src/modloader/types.ts";

export const mod: KanaderuMod = {
  id: "example-results",
  name: "Song results",
  version: "1.0.0",
  load(api) {
    if (!api.original("songEnd")) return;
    api.hook("songEnd", next => {
      const song = api.getSong();
      const streak = api.getStreak();
      const result = next();
      console.info("Song ended", song, streak);
      return result;
    });
  }
};
~~~

If A registers before B, the order is A before, B before, game, B after, A after. Forward once for normal behavior. Omitting `next` skips later handlers and the game. Return a valid replacement for value-producing hooks. For example, the custom loader supplies its own `chart` during custom runs, so a later `chart` observer may only see stock charts. Use the [custom service](custom-song-loaders.md) for custom playback state.

Keep handlers synchronous. The dispatcher propagates exceptions to its caller. Catch failures in your own optional work and avoid retrying `next` after an exception because it may have already changed game state. Use `try/finally` to restore temporary flags. Avoid per-frame allocation, repeated DOM queries and logging inside `tick`.

## Hook reference

`api.HOOK_NAMES` is the full hook list. Arguments below exclude `next`. A question mark indicates an optional argument. Preserve unknown return values. See `HookFns` for the typed signatures of the hooks with special contracts. Other game functions use `(...args) => result`.

| Hook | Arguments | Purpose or result |
| --- | --- | --- |
| `plan` | `i` | Board index → `GamePlan` |
| `chart` | `i` | Board index → rows of `[halfBeat, type, lane]` with optional fourth plate metadata `{ r, i, e }` |
| `addRow` | `i` | Creates and returns a `GameBoard` |
| `grow` | `ts` | Maintains visible boards at game time |
| `tick` | `dt` | Frame update with elapsed delta |
| `drum` | `ts` | Music scheduling at game time |
| `start` | `h?` | Starts a run with the chosen difficulty |
| `buildRun` | none | Rebuilds run state |
| `strikeAt` | `ts, lane, pid` | Hammer strike from a key or pointer. The ID is a key code or numeric pointer ID. For custom tracks, `api.withStrikePosition(ts, x, next)` temporarily aligns the native bare-wood lookup with the visual scroll distance. Keep the original timestamp for nail judgments. |
| `releaseAt` | `ts, lane, pid?` | Hammer release. QOL lets releases without an input ID pass through. |
| `good` | `pf, note?` | Successful judgment. `pf` is true for PERFECT. A finished plate calls this once for the whole run. |
| `bad` | `word` | Failed judgment. The game clears `streak` here. |
| `shoot` | `note, pf, hammer` | One iron-plate nail. QOL counts each successful plate nail toward combo. |
| `hurt` | `p, x?` | Damage to a possibly missing plank |
| `snap` | `q, x?` | Board break. Call `next(q, x)` first and check for `api.getMode() === "snap"` before reacting to a failure. No Fail may cancel the break. |
| `finish` | `c?` | Run finish with optional clear flag |
| `audioOn`, `audioFresh` | none | Activate or recreate game audio |
| `pauseRun`, `resumeRun` | none | Pause and resume transitions |
| `hit` | `k, vol?, rate?, when?, bus?` | Sound effect key and playback parameters. QOL scales the native volume for new effects and preserves rate, scheduled time and bus. |
| `toTitle` | none | Return to title |
| `label` | none | Refresh the game label |
| `boardDone` | `i` | Board completion |
| `songList` | `h?` | Populate the difficulty's song list |
| `songGo` | `song` | Song selection or Again. Forward the native Shuffle object with its `med` flag intact. |
| `songEnd` | none | Song results. The custom loader uses `api.withUnrankedSongResult(next)` to skip native best-score and submission logic while preserving judgement counts. |
| `songRk` | `on` | Select Song mode (1) or Shuffle (2) rankings, or reset (0) |
| `rkNote` | `on` | Show or dismiss the ranking prompt |
| `i18nDom` | none | Refresh translated DOM |

Required hooks are `api.REQUIRED_HOOKS`. Every other name in `api.HOOK_NAMES` is optional. Guard optional hooks with `api.original(name)`. Registering a handler for a missing optional function succeeds but it will never fire. An unknown hook name throws.

QOL's **Skip intro** and **Skip outro** switches enable manual footer actions for custom tracks only. Regular songs, Shuffle and Main mode never enable either action. Both default to on. Intro skips only the negative countdown. Outro waits for the final judgment and calls the hooked `songEnd`, leaving official rankings and custom score suppression in their normal paths. See [the skip controller](../src/coremods/qol/skip.ts).

QOL 2.0 exposes `api.use("qol")?.setSfxVolume("hammer", 60)` for effects. Channels are `"nail"`, `"hammer"` and `"bg"`. Each level ranges from 0 to 100 percent of the volume passed to `hit`. The default is 100. Changes apply to subsequent effects. The independent switches and master mute preserve these levels.

## Choose the right call path

- `next(...args)` continues this invocation. Use it inside the handler.
- `api.current(name)` reads the live function. Calling it can enter the whole chain again. `api.callStart(h)`, `api.callGrow(ts)` and similar helpers also invoke live bindings. Calling one from its own handler can recurse.
- `api.original(name)` returns the captured game function or `undefined`. Calling it bypasses every handler for this call. Use it sparingly. The game's `window.__k.start` also bypasses the hooked start.
- `const off = api.hook(...)` gives an individual removal function. `api.unhookAll()` removes your mod's hooks. Disable and unload do this automatically. The chain is a live array, so avoid changing it midway through dispatch.

## Read game state safely

For type 5 rows, `r` identifies the plate, `i` indexes a strike from zero and `e` gives the ending board offset, ending half-beat and strike count. The game groups the strikes in `note.run.L`. The bundled Autoplay uses `api.callGunOn(note, hammer)` once per plate. Type 6 uses the regular tap path. Importers should publish [chart notes](custom-song-loaders.md) and let the loader produce these rows.

Use `api.getMode()`, `api.getSong()`, `api.getSongH()`, `api.readNow()`, `api.getAc()` and `api.readLatency()` for the common live values. `api.getBinding(name)` reads any name in `api.PAGE_BINDINGS`. `api.setBinding(name, value)` writes a `let` from `api.LET_BINDINGS`. `api.callBinding(name, ...args)` calls a live function or const helper. `ts` is an absolute time in seconds while `dt` is a delta. `getNotes()`, `getBoards()` and `getHams()` return live structures. Copy the values you want to retain before forwarding a call that may rebuild them. The game may replace its audio context during a run.

Several page bindings are classic-script lexical variables. Reading `window.SONG` or assigning `window.tick` can miss them or break other mods. Use the helpers in [bindings.ts](../src/hooking/bindings.ts). The canonical name lists live in [catalog.ts](../src/hooking/catalog.ts). After a Kanaderu update, run `npm run bindings` and update only the files named in its drift report, then typecheck and rebuild both userscripts. Test passthrough with the mod enabled, disabled and enabled again.
