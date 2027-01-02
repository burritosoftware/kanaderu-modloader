English | [日本語](README.ja.md) | [한국어](README.ko.md) | [ไทย](README.th.md)

# Kanaderu Modloader

Extremely vibed modloader for [Kanaderu](https://sbcg.succi-brand.com/games/kanaderu/). It includes the A Dance of Fire and Ice chart importer, so you can play ADOFAI charts in this game, as well as a rudimentary level editor, song browser, and QOL improvements like No Fail, Autoplay, scroll speed, a song scrubber, SFX toggles, intro/outro skip, etc.

For mod developers, Kanaderu Modloader provides hooking and UI API helpers, a dispatcher for your custom additions, and a runtime song loader, allowing for easier extensibility of the game without having to directly patch game code. It also defines a standardized custom chart format `.kanaderu` for chart creation.

> [!WARNING] 
> The game itself is vibecoded, so this modloader is also vibecoded. It's written in a very hands-off approach, and not to a degree of quality I'd like, but it works and is surprisingly robust.  
> If you are looking for a well-built rhythm game, check out [A Dance of Fire and Ice or Rhythm Doctor](https://7thbe.at/), both very good (and not vibecoded)!

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/) for desktop browsers or Android, or [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887) on iOS.
2. Add [`kanaderu-modloader.min.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.min.user.js) (recommended, saves space) or [`kanaderu-modloader.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js) (code inspectable)
3. Open https://sbcg.succi-brand.com/kanaderu/ or the game iframe URL directly https://sbcg.succi-brand.com/games/kanaderu/.

## Usage
Use the userscript manager menu to enable or disable the ADOFAI importer, QOL, or any extra mods. Some core mods are required for the modloader to function and cannot be disabled.

### ADOFAI Importer
Use the **ADOFAI** button to import a .adofai level and song (.ogg or .wav). It will then appear in song mode at the top of the list. You can find ADOFAI charts at https://tuforums.com/levels. Please respect artists' usage policies when doing so.

### Quality-of-Life Improvements
QOL options such as No Fail, Autoplay, the combo counter, SFX mutes, the scrubber, and scroll speed are in the **QOL** button next to it. The combo counter is on by default, and QOL settings stay saved. No Fail, Autoplay, the scrubber, and scroll speed apply only to custom charts, to prevent cheating on the base game.

### Custom Songs
**My songs** lets you import, play, export and delete charts from your song list. Songs will appear for play in the Normal/Hard/Nightmare song mode lists.

### Level Editor
Open the **Editor** to make a chart. Saving a [`.kanaderu` file](docs/editor.md) contains only the chart. Keep the audio file separately and send both together when sharing.

## Custom Mods

See the [developer guides](docs/README.md) for [creating a mod](docs/creating-a-mod.md), [hooks](docs/hooking-api.md), [UI controls](docs/ui-api.md) and [custom song loaders](docs/custom-song-loaders.md). You can point a coding agent at this repository and ask it to create a Kanaderu mod compatible with this modloader and respective APIs available.

You can install mods either by baking them into the userscript, or by installing them as an external, separate userscript. Custom mods have access to hooking and UI APIs that allow for easier development.

### External Mods (recommended)
Mod objects be shipped as a separate userscript that calls `window.__kanaderu.register(mod)`.

### Baked-In Mods
Custom mods can go in the `mods/` folder. Each `mods/<id>/index.ts` exports `const mod`. You then rebuild with `npm run build` to produce new minified and unminified userscripts that contain the mod.

> [!TIP]
> Core mods themselves are baked-in mods, and they live in `src/coremods/`. For reference in building mods, you can find the ADOFAI importer at `src/coremods/adofai/`, the custom chart song loader at `src/coremods/custom/`, and the quality-of-life mod at `src/coremods/qol/`.

## Building

```bash
npm install # install build dependencies
npm run build
npm test # run tests
```

- After a Kanaderu site update, [`AGENTS.md`](AGENTS.md) houses documentation to aid a compatible coding agent in fixing anything that got changed.
- Edit the TypeScript sources under `src/`. The modloader lives in `src/modloader/`, `src/hooking/`, and `src/ui/`.

Running `npm run build` writes both [`kanaderu-modloader.min.user.js`](kanaderu-modloader.min.user.js) and [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js) with the loader and core mods plus any baked-in mods. Use the minified file in your manager. The unminified file is for code inspection.