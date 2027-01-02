import type { CustomService } from "../custom/service.ts";
import { prepareSong } from "../custom/song-list.ts";
import type { SongSource } from "../custom/types.ts";
import { chartForPlay, readProject } from "./model.ts";
import { library, type RecordData } from "./storage.ts";

export function createLibrary(custom: CustomService, store = library) {
  const songs = new Map<string, { data: RecordData; source: SongSource; deferred: boolean }>();

  function publish(data: RecordData, deferred = false) {
    // Keep existing source IDs stable for Again and other consumers.
    const { id } = data;
    const options = {
      id: "editor-" + id, title: "Untitled",
      [prepareSong]: (current: () => boolean) => songs.get(id)?.deferred ? loadAudio(id, current) : undefined
    };
    const source = songs.get(id)?.source ?? custom.registerSource(options);
    source.set(chartForPlay(data.project), data.audio);
    songs.set(id, { data, source, deferred });
  }

  async function loadAudio(id: string, current = () => true) {
    const entry = songs.get(id);
    if (!entry) throw new Error("Missing saved song");
    if (entry.deferred) {
      const saved = await store.get(id);
      if (!current() || songs.get(id) !== entry) return;
      if (!saved?.audio || saved.modified !== entry.data.modified) throw new Error("Missing or changed saved audio");
      entry.source.set(chartForPlay(entry.data.project), saved.audio);
      entry.data.audio = saved.audio;
      entry.deferred = false;
    }
    return entry.data;
  }

  async function restore() {
    const records = await store.metadata();
    for (const { hasAudio, ...data } of records.sort((a,b) => a.modified - b.modified)) {
      if (songs.has(data.id)) continue;
      try { publish({ ...data, project: readProject(data.project), audio: null }, hasAudio); }
      catch (err) { console.warn("[Kanaderu:my-songs] Could not restore song", err); }
    }
  }

  async function save(data: RecordData) {
    const record = { ...data, project: readProject(data.project) };
    if (!record.project.notes.length) throw new Error("empty");
    await store.save(record);
    publish(record);
  }

  async function remove(id: string) {
    await store.remove(id);
    songs.get(id)?.source.dispose();
    songs.delete(id);
  }

  return { restore, loadAudio, save, remove, entries: () => [...songs.values()].sort((a,b) => b.data.modified - a.data.modified) };
}
