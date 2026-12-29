import type { HookApi } from "../hooking/api.ts";

export type KanaderuMod = {
  id: string;
  prepare?(): void;
  setup(api: HookApi): void;
  afterReady?(): void;
};
