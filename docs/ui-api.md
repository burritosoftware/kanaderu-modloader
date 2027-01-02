# UI API

[Guide index](README.md) · [UI implementation](../src/ui/index.ts) · [DOM constants](../src/hooking/dom.ts)

Use `api.ui` from the mod's `load` callback. The helpers clone existing Kanaderu controls so the game's theme, spacing and typography carry through. Keep controls in the game's existing hosts. A second stylesheet or overlay system is unnecessary.

## Build a translated settings dialog

Save this example as `mods/example-panel/index.ts` and [build the loader](creating-a-mod.md). The switch holds its value while the panel is open or hidden. Disabling the mod removes the panel and resets the switch.

~~~ts
import type { KanaderuMod } from "../../src/modloader/types.ts";

let cleanup: (() => void) | undefined;

export const mod: KanaderuMod = {
  id: "example-panel",
  name: "Practice settings",
  version: "1.0.0",
  load(api) {
    const ui = api.ui;
    const title = { en: "Practice", ja: "練習" };
    const label = { en: "Show hints", ja: "ヒントを表示" };
    const open = ui.cloneFooterButton(api.t(title), "practice-open");
    const hints = ui.cloneSwitch("practice-hints", api.t(label), false);
    const close = ui.cloneButton(api.t("Close"), "practice-close");
    const { box, body, actions } = ui.cloneDialog("practice-panel", api.t(title));
    body.append(hints);
    actions.append(close);
    ui.insertFooterButton(open);

    open.addEventListener("click", () => ui.openDialog(box));
    close.addEventListener("click", () => ui.closeDialog(box));
    hints.addEventListener("click", () => {
      ui.setSwitch(hints, !ui.switchChecked(hints));
    });

    if (api.original("i18nDom")) {
      api.hook("i18nDom", next => {
        next();
        open.textContent = api.t(title);
        close.textContent = api.t("Close");
        const heading = box.querySelector("#practice-panel-title");
        const caption = hints.querySelector("span");
        if (heading) heading.textContent = api.t(title);
        if (caption) caption.textContent = api.t(label);
      });
    }
    cleanup = () => { open.remove(); box.remove(); };
  },
  unload() {
    cleanup?.();
    cleanup = undefined;
  }
};
~~~

Use unique IDs across the whole page. `cloneDialog` appends a hidden dialog to the document immediately. Other clones are detached until inserted or appended. Creating detached controls first reduces cleanup if a template is missing.

## Controls and placement

| Method | Behavior |
| --- | --- |
| `cloneFooterButton(label, id?)` | Copies the calibration button and clears its original action and translation marker. |
| `insertFooterButton(button, before?)` | Inserts before a direct footer child or defaults to the left edge with a 10px gap. Cloned footer buttons track the native Adjust rhythm font size across resizes. The [editor](../src/coremods/editor/index.ts) passes the element identified by `api.GAME_DOM.calibrationButton`. |
| `insertPlaybackButton(button)` | Positions a cloned footer button above sound and pause. Set `hidden` and `disabled` together when unavailable, recheck eligibility on click and remove the button on unload. |
| `cloneDialog(id, title)` | Returns `{ box, panel, body, actions }`. Add content to `body` and dialog buttons to `actions`. The heading ID is `id + "-title"`. |
| `fitDialog(parts, width, scrollBody?)` | Widens a cloned dialog. Pass `scrollBody` to keep Close visible while the body scrolls. |
| `openDialog(box)`, `closeDialog(box)` | Toggle `hidden`. Clicking the backdrop also closes the dialog. Opening a dialog does not pause gameplay. |
| `cloneButton(label, id?)` | Clones a dialog action. Add a click listener and append it to a `.bt` row or `actions`. |
| `buttonRow()` | Returns a wrapping `.bt` row that uses the native dialog button layout. |
| `fitToolbarButton(button, tune?)` | Keeps a cloned dialog button from shrinking and uses a compact 34px toolbar size. Pass `tune` to override `minHeight`, `padding`, `fontSize`, `fontWeight`, `lineHeight`, or `flex`. Dialog Close actions should keep the native 50px button. |
| `cloneSwitch(id, label, checked?)` | Returns a button, initially off by default. Supply your own click behavior. |
| `setSwitch(button, checked)`, `switchChecked(button)` | Write the visual state and `aria-checked` together, or read the boolean. |
| `statusText(id)` | Returns a paragraph with preserved line breaks. Use `textContent` for user data. |
| `fieldLabel(id, text?)` | Returns a bold setting label. Pair it with a slider or number field through `aria-labelledby`. |
| `mutedText(id?)` | Returns secondary dialog text in the native muted ink. |
| `valueText(id)` | Returns a tabular numeric readout for times and percentages. |
| `section(id, title)` | Returns `{ group, header, heading }` for a labeled settings group. |
| `listRow()` | Returns a wrapping `.bt` row with a native divider, for library entries. |
| `setDimmed(el, dimmed)`, `paintStatus(el, error)` | Dim unavailable controls, or mark status text as an error. |
| `hiddenFileInput(id, accept)` | Returns a hidden single-file input. Open it with `input.click()` from a user click. |
| `rangeInput(id, min, max, step, value)` | Returns a slider. Listen to `input` for a live preview or `change` for a committed value. |
| `numberInput(id, min, max, value)` | Returns a numeric input with step 1. Check `valueAsNumber` and validity before accepting changes. |
| `textInput(id)`, `selectInput(id)` | Return a text field or select that matches the number input chrome. |
| `labeledField(caption, control, minWidth?)` | Wraps a control in a native-weight label. |
| `badge(label, variant?)` | Returns a compact label in the yellow `"new"` or white `"endless"` style. Pass localized text such as `api.t("Custom")`. |
| `cloneSongButton(id)` | Returns `{ button, title, by, mark }` from the first ordinary stock song row. Skips Shuffle (`.all`) and custom rows (`[data-custom-song]`). |
| `setSongButton(parts, row)` | Supply `title`, `artist`, optional `color`, `badges` (an array of `{ label, variant? }`) and `mark: { label, stars? }`. Numeric stars show a rating, `null` shows ★? and omitting stars shows the action label. Pass localized labels for accessibility. |
| `insertSongButton(button)` | Moves the supplied node to the beginning of the list. |

Give sliders, number, text, and select fields a visible associated label or an accessible name. A file input's `accept` is a picker hint. Validate content, handle read errors and reset `input.value = ""` so the same file can be selected twice. See the [JSON importer](custom-song-loaders.md) for an example. Use `cloneHudMeter(id)` and `syncHudMeter(parts)` when a HUD readout should follow the native miss counter.

## Song mode rows

For playable entries and actions such as “Open editor”, use [`custom.registerSource`](custom-song-loaders.md). Pass `color` and `badge` to style individual entries. It owns cloning, insertion, translated labels, list rebuilds, selection and replay. Register once per entry, even if the same mod owns the entire list.

For a completely different row design using the stock template, call `cloneSongButton` when a stock row exists, set the three text fields and update the button's `aria-label`. Keep the button reference and reinsert it after `next(h)` in `songList` because the game can rebuild the list. Remove it on unload. A raw UI button by itself has no playback behavior.

## Localization and cleanup

`api.lang()` returns `en`, `ja`, `ko` or `th`. `api.t("Close")` looks up a built-in English key. Supply your own map for custom text, for example `api.t({ en: "{count} notes", ja: "{count} ノーツ" }, { count: 12 })`. Missing map translations fall back to English. Repaint labels after the game's `i18nDom` call and preserve nested switch markup.

The dialog stops pointer, keyboard and click propagation to the game. It does not manage external event listeners, timers or focus for you. Keep a cleanup function for anything attached to the document or window. If a clone throws, check that the game frame contains the expected template from `api.ui.GAME_DOM`. Insertion helpers skip missing hosts. Test opening, closing, translating and re-enabling the mod without duplicates.
