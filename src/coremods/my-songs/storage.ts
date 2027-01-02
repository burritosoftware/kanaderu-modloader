import { readProject, type Project } from "./model.ts";

export type RecordData = { id: string; project: Project; audio: File | null; modified: number };

export function serialize(project: Project): string {
  return JSON.stringify({ format: "kanaderu", version: 1, ...readProject(project) }, null, 2);
}

export function deserialize(text: string): Project {
  const data = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (data.format !== "kanaderu" || data.version !== 1) throw new Error("invalid");
  return readProject(data);
}

let database: Promise<IDBDatabase> | undefined;

function open(): Promise<IDBDatabase> {
  return database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("kanaderu-editor", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("songs", { keyPath: "id" });
    request.onerror = () => { database = undefined; reject(request.error); };
    request.onsuccess = () => resolve(request.result);
  });
}

// Each update is atomic. Audio stays a File in IndexedDB, outside the JSON.
async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("songs", mode);
    const request = run(tx.objectStore("songs"));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

// The existing store combines charts and files. Project one cursor value at
// a time so neither the result array nor restored sources retain the files.
async function metadata() {
  const records: Array<Omit<RecordData, "audio"> & { hasAudio: boolean }> = [];
  await transaction("readonly", store => {
    const request = store.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return;
      const { id, project, modified, audio } = cursor.value as RecordData;
      records.push({ id, project, modified, hasAudio: !!audio });
      cursor.continue();
    };
    return request;
  });
  return records;
}

export const library = {
  metadata,
  get: (id: string): Promise<RecordData | undefined> => transaction("readonly", store => store.get(id)),
  save: (record: RecordData) => transaction("readwrite", store => store.put(record)),
  remove: (id: string) => transaction("readwrite", store => store.delete(id))
};

export function download(p: Project) {
  const file = new Blob([serialize(p)],{type:"application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = (p.song.replace(/[^\p{L}\p{N} _.-]/gu,"").trim() || "chart") + ".kanaderu";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}
