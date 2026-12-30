import type { CustomService } from "../custom/service.ts";
import type { SongSource } from "../custom/types.ts";
import { chartForPlay, readProject } from "./model.ts";
import { library, type RecordData } from "./storage.ts";

export function createLibrary(custom: CustomService, fallback: () => string, store = library) {
  const songs = new Map<string, { data: RecordData; source: SongSource }>();

  function publish(data: RecordData) {
    // Keep existing source IDs stable for Again and other consumers.
    const source = songs.get(data.id)?.source ?? custom.registerSource({ id: "editor-" + data.id });
    source.set(chartForPlay(data.project, fallback()), data.audio);
    songs.set(data.id, { data, source });
  }

  async function restore() {
    const records = await store.list();
    for (const data of records.sort((a,b) => a.modified - b.modified)) {
      if (songs.has(data.id)) continue;
      try { publish({ ...data, project: readProject(data.project) }); }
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

  return { restore, save, remove, entries: () => [...songs.values()].sort((a,b) => b.data.modified - a.data.modified) };
}
