import type { HookApi } from "../hooking/api.ts";
import type { Lang, LocInput, LocVars } from "../i18n/index.ts";
import type { KanaderuUi } from "../ui/index.ts";

export type KanaderuApi = HookApi & {
  ui: KanaderuUi;
  lang(): Lang;
  t(text: LocInput, vars?: LocVars): string;
  provide(service: unknown): void;
  use<T = unknown>(id: string): T | undefined;
  unhookAll(): void;
};

export type KanaderuMod = {
  id: string;
  name: string;
  version: string;
  core?: boolean;
  prepare?(): void;
  load(api: KanaderuApi): void;
  unload?(): void;
};

export type ModRecord = {
  mod: KanaderuMod;
  bundled: boolean;
  lifetime?: AbortController;
  loaded: boolean;
  enabled: boolean;
};

export type KanaderuLoader = {
  apiVersion: number;
  version: string;
  ready: boolean;
  api: KanaderuApi | null;
  register(mod: KanaderuMod): void;
  unregister(id: string): void;
  setEnabled(id: string, enabled: boolean): void;
  list(): Array<{ id: string; name: string; version: string; enabled: boolean; loaded: boolean; core: boolean; bundled: boolean }>;
};
