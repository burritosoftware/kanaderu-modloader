# Chart editor

Enable **Chart editor** in the userscript manager and open **Editor** just left of **Adjust rhythm** on the title screen. The bundled mod works with the custom song loader independently of the ADOFAI importer.

## Make a chart

1. Enter the title and artist. Choose **Stars** from ★1 to ★10 or leave it **Unrated** to show ★? in Song mode. Both options display the Custom badge. **Load audio** opens a separate file picker. Choose a browser-supported sound file to see its waveform, or work silently. Changing the attached file clears undo history.
2. Set the BPM and **Snap** subdivision. In **Song settings**, offset moves the beat grid in milliseconds. Changing the grid leaves existing notes at their absolute times. End sets a minimum duration in seconds. The last note or longer audio extends it.
3. Choose Standard, Round, Large, Hold, Iron plate or Gold and tap the 3D board. Drag across empty space to draw a hold, or tap for a one-beat hold. Click a nail to inspect its type, start and size. Drag a nail to move it or drag a hold’s end dot to adjust its release. Use the numeric fields for exact times. Duplicate places a copy one step after the selected nail ends.
4. Drag the ruler, use the position slider or scroll to seek. **Place here** adds a snapped note at the red playhead. **View** rotates the board. Use **Zoom** or Ctrl/Cmd plus the wheel for dense sections. **Play** previews the timeline.
5. **Test play** starts the current draft in the game. **Test from here** starts at the playhead. Returning to the title reopens the draft. Neither action saves it.

With the board focused, 1–6 choose a nail in toolbar order and 7 chooses the eraser. Right-click also erases. Space toggles preview, Enter places a nail, arrows step through time and Shift plus an arrow moves the selected nail. Delete or Backspace removes it. Use Ctrl/Cmd+Z to undo and Ctrl/Cmd+Shift+Z to redo. Escape closes the editor.

## New nails in 2.0.1

- **Iron plate (5)** — Drag to set an interval of up to 16 seconds. Select the plate to adjust **Strikes** from 2 to 64, including the first and last nails. During play, press once and keep holding as the plate moves. Scroll continues throughout the plate.
- **Gold (6)** — Place a single nail and tap it once during play.

## Manage songs

**My songs** is a required core mod. Open it to the left of **Editor** on the title screen, or use the shortcut in the editor. **Back to editor** returns to your draft.

Use **Import** in My songs to pick a chart, optionally choose **Load audio** for a separate file, then **Save**. You can play, export or delete each song directly. **Edit** appears when the optional editor is enabled.

In the editor, **Save** requires at least one nail. It creates or updates one entry in Song mode. **My songs** lets you edit, export or delete individual entries. **Save a copy** creates an independent entry from the current draft. Use **New** for a blank chart. Closing the editor preserves the draft until reload or mod unload. Save before leaving the page.

The browser stores charts and their separate audio files in IndexedDB on the game’s origin. Disabling the editor leaves the library and its Song mode entries available. Deleting a saved entry removes its stored chart and audio. Clearing site data can erase the library. Keep backups of both files.

## Share a chart

**Export** downloads a UTF-8 JSON file with the extension `.kanaderu`. Share the audio separately. **Import** opens a fresh draft. Select the matching file with **Load audio** and save to add the song to the list. A filename is a hint only. The editor never fetches audio by name.

### Version 1 example

```json
{
  "format": "kanaderu",
  "version": 1,
  "song": "Workshop",
  "artist": "Example",
  "stars": 8,
  "bpm": 120,
  "grid": 2,
  "offsetMs": 50,
  "audioName": "workshop.wav",
  "endTime": 4,
  "volume": 1,
  "notes": [
    { "kind": "tap", "type": 1, "t": 0.05 },
    { "kind": "tap", "type": 2, "t": 0.55 },
    { "kind": "tap", "type": 3, "t": 1.05, "scale": 1.2 },
    { "kind": "hold", "t": 1.55, "end": 3.05 },
    { "kind": "plate", "t": 3.2, "end": 3.8, "count": 5 },
    { "kind": "tap", "type": 6, "t": 4 }
  ]
}
```

The format marker, version, song string and notes array are required. Times are absolute seconds from zero to 86400. Existing version 1 charts load without conversion. Tap types 1–3 follow toolbar order and 6 selects Gold. A plate needs a later end and an integer count. Keep both endpoints and the interval clear of other notes. Holds need a later release. Two holds can touch, but taps cannot coincide with other nails or hold endpoints. Scale ranges from 0.1 to 4 and defaults to 1.

The optional `stars` field accepts integers from 1 through 10. It stays the same across game difficulties. BPM ranges from 10 to 1000. Grid is the number of divisions per beat (1, 2, 3, 4, 6, 8 or 0 for free placement). Defaults are 120 BPM, two divisions, zero offset and automatic end. Volume ranges from 0 to 1. Pitch is fixed at 1. Optional artist, author and audioName strings default to empty.

The [editor](../src/coremods/editor/index.ts) calls `api.use("my-songs")` to save and open the library. See [My songs](../src/coremods/my-songs/index.ts) for a working example of [multiple custom song sources](custom-song-loaders.md) and [UI controls](ui-api.md).
