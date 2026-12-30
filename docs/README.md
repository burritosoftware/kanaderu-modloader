# Kanaderu mod development

Start with [Creating a mod](creating-a-mod.md) to install a standalone userscript or build a TypeScript mod into the loader. The API guides use the same `load(api)` contract.

| Goal | Guide | Working example in the repository |
| --- | --- | --- |
| Register, disable and reload a mod | [Creating a mod](creating-a-mod.md) | [Version label](../src/coremods/version/index.ts) |
| Observe a run or wrap a game function | [Hooking API](hooking-api.md) | [QOL hooks](../src/coremods/qol/index.ts) |
| Add a translated dialog, switch or file picker | [UI API](ui-api.md) | [Import dialog](../src/coremods/adofai/ui/import-ui.ts) |
| Manage saved songs | [My songs](editor.md#manage-songs) | [Library](../src/coremods/my-songs/service.ts) |
| Create, store and test a .kanaderu chart | [Chart editor](editor.md) | [Editor](../src/coremods/editor/index.ts) |
| Publish a chart from a file or editor | [Custom song loaders](custom-song-loaders.md) | [ADOFAI adapter](../src/coremods/adofai/service.ts) |

The examples target loader API version 1. The custom song guide requires a build with `custom.registerSource`. Check for that method because older builds also report API version 1. Use the game frame's console for diagnostics. The parent page hosts the game in an iframe.
