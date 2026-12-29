# Kanaderu Modloader + ADOFAI Importer Mod

Extremely vibed modloader for [Kanaderu](https://sbcg.succi-brand.com/games/kanaderu/). It includes the A Dance of Fire and Ice chart importer, so you can play ADOFAI charts in this game.

> [!WARNING] 
> The game itself is vibecoded, so this modloader is also vibecoded. It's written in a very hands-off approach, and not to a degree of quality I'd like, but it works.  
> If you are looking for a well-built rhythm game, check out [A Dance of Fire and Ice or Rhythm Doctor](https://7thbe.at/), both very good (and not vibecoded)!

## Install

1. Install Tampermonkey or Violentmonkey.
2. Add [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js).
3. Open https://sbcg.succi-brand.com/kanaderu/ or the game iframe URL directly https://sbcg.succi-brand.com/games/kanaderu/.

You can load a level `.zip`, a `.adofai` file, and a song `.ogg` or `.wav`. You can find ADOFAI charts at https://tuforums.com/levels. Please respect artists' usage policies when doing so.

## Develop (how to add more mods)

```bash
npm install
npm run build
npm test
```

- Mods are compiled with the modloader into a single userscript (`kanaderu-modloader.user.js`) that is loaded into your preferred userscript manager. Use `npm run build` to build the userscript to copy into your manager.
- Custom mods go in the `mods/` folder. each `mods/<id>/index.ts` exports `const mod`. `npm run build` regenerates `kanaderu-modloader.user.js`.
- Core mods live in `src/coremods/`, including the ADOFAI importer in `src/coremods/adofai/`, so if you want to contribute to built-in mods, put them there.
- After a Kanaderu site update, [`AGENTS.md`](AGENTS.md) houses documentation to aid a compatible coding agent in fixing anything that got changed.
- Edit the TypeScript sources under `src/`. The modloader lives in `src/modloader/` and `src/hooking/`.