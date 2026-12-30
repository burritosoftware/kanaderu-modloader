import { META } from "../meta.ts";
import { hookApi } from "../hooking/api.ts";
import { setHookOwner, unhookOwner } from "../hooking/dispatch.ts";
import { lang, t } from "../i18n/index.ts";
import { kanaderuUi } from "../ui/index.ts";
import { log } from "./log.ts";
import { bundledMods } from "./registry.ts";
import { dropService, provideService, useService } from "./services.ts";
import { readDisabledIds, writeDisabledIds } from "./storage.ts";
import type { KanaderuApi, KanaderuLoader, KanaderuMod, ModRecord } from "./types.ts";

export const API_VERSION = 1;

const records = new Map<string, ModRecord>();
let ready = false;
let publicApi: KanaderuApi | null = null;

function disabledSet(): Set<string> {
  return new Set(readDisabledIds());
}

function persistDisabled(): void {
  const ids = [...records.values()].filter((record) => !record.mod.core && !record.enabled).map((record) => record.mod.id);
  writeDisabledIds(ids);
}

function makeApi(modId: string, signal: AbortSignal): KanaderuApi {
  const api = {
    ...hookApi,
    ui: kanaderuUi,
    lang,
    t,
    provide(service: unknown) {
      provideService(modId, service);
    },
    use<T = unknown>(id: string) {
      return useService<T>(id, signal);
    },
    unhookAll() {
      unhookOwner(modId);
    },
    hook(name: Parameters<typeof hookApi.hook>[0], handler: Parameters<typeof hookApi.hook>[1]) {
      return hookApi.hook(name, handler, modId);
    }
  } as KanaderuApi;
  return api;
}

function validMod(mod: KanaderuMod): boolean {
  return !!mod && typeof mod.id === "string" && !!mod.id && typeof mod.load === "function";
}

function modVersion(mod: KanaderuMod): string {
  return typeof mod.version === "string" && mod.version ? mod.version : "0.0.0";
}

function modLabel(record: ModRecord): string {
  return record.mod.name ? record.mod.id + " (" + record.mod.name + ")" : record.mod.id;
}

function loadRecord(record: ModRecord): void {
  if (record.loaded || !ready) return;
  if (!record.enabled) {
    log.info("Skipping disabled mod", modLabel(record));
    return;
  }
  record.lifetime = new AbortController();
  const api = makeApi(record.mod.id, record.lifetime.signal);
  setHookOwner(record.mod.id);
  try {
    record.mod.load(api);
    record.loaded = true;
    log.info("Loaded mod", modLabel(record));
  } catch (err) {
    unhookOwner(record.mod.id);
    record.lifetime.abort();
    dropService(record.mod.id);
    record.loaded = false;
    log.error("Failed to load mod", record.mod.id, err);
  } finally {
    setHookOwner("loader");
  }
}

function unloadRecord(record: ModRecord): void {
  if (!record.loaded) return;
  try {
    record.mod.unload?.();
  } catch (err) {
    log.error("Failed to unload mod", record.mod.id, err);
  }
  unhookOwner(record.mod.id);
  record.lifetime?.abort();
  dropService(record.mod.id);
  record.loaded = false;
  log.info("Unloaded mod", modLabel(record));
}

export function registerMod(mod: KanaderuMod, bundled = false): void {
  if (!validMod(mod)) throw new Error("Invalid Kanaderu mod");
  if (!ready && !bundled) {
    (window.__kanaderuPending ??= []).push(mod);
    return;
  }
  if (records.has(mod.id)) {
    log.warn("Ignoring duplicate mod id", mod.id);
    return;
  }
  if (typeof mod.version !== "string" || !mod.version) {
    log.warn("Mod is missing a version", mod.id);
  }
  const enabled = !!mod.core || !disabledSet().has(mod.id);
  const record: ModRecord = { mod, bundled, loaded: false, enabled };
  records.set(mod.id, record);
  if (!ready) log.info("Registered mod", modLabel(record), bundled ? "bundled" : "external");
  if (ready) loadRecord(record);
}

export function unregisterMod(id: string): void {
  const record = records.get(id);
  if (!record) {
    log.warn("Cannot unregister unknown mod", id);
    return;
  }
  if (record.mod.core) {
    log.warn("Cannot unregister core mod", id);
    return;
  }
  unloadRecord(record);
  records.delete(id);
}

export function setModEnabled(id: string, enabled: boolean): void {
  const record = records.get(id);
  if (!record) {
    log.warn("Cannot toggle unknown mod", id);
    return;
  }
  if (record.mod.core) {
    log.warn("Cannot toggle core mod", id);
    return;
  }
  if (record.enabled === enabled) return;
  record.enabled = enabled;
  persistDisabled();
  log.info(enabled ? "Enabling mod" : "Disabling mod", modLabel(record));
  if (enabled) loadRecord(record);
  else unloadRecord(record);
}

export function listMods(): ReturnType<KanaderuLoader["list"]> {
  return [...records.values()].map((record) => ({
    id: record.mod.id,
    name: t(record.mod.name || record.mod.id),
    version: modVersion(record.mod),
    enabled: record.enabled,
    loaded: record.loaded,
    core: !!record.mod.core,
    bundled: record.bundled
  }));
}

export function prepareBundled(): void {
  const disabled = disabledSet();
  for (const mod of bundledMods) {
    if (mod.core || !disabled.has(mod.id)) {
      try { mod.prepare?.(); } catch (err) {
        log.error("Failed to prepare mod", mod.id, err);
      }
    }
  }
}

function drainPending(): void {
  const pending = window.__kanaderuPending;
  if (!Array.isArray(pending)) return;
  window.__kanaderuPending = [];
  for (const item of pending) {
    try { registerMod(item as KanaderuMod, false); } catch (err) {
      log.error("Failed to register pending mod", err);
    }
  }
}

export function publishLoader(): void {
  publicApi = makeApi("loader", new AbortController().signal);
  const loader: KanaderuLoader = {
    apiVersion: API_VERSION,
    version: META.version,
    ready: false,
    api: publicApi,
    register(mod) { registerMod(mod, false); },
    unregister(id) { unregisterMod(id); },
    setEnabled(id, enabled) { setModEnabled(id, enabled); },
    list() { return listMods(); }
  };
  window.__kanaderu = loader;
  log.info("Published window.__kanaderu API", API_VERSION);
}

export function finishBoot(): void {
  // Early external registrations need the bundled services too.
  ready = true;
  for (const mod of bundledMods) registerMod(mod, true);
  drainPending();
  const loader = window.__kanaderu as KanaderuLoader | undefined;
  if (loader) loader.ready = true;
  const loaded = [...records.values()].filter((record) => record.loaded).map((record) => record.mod.id);
  log.info("Modloader ready", loaded);
}
