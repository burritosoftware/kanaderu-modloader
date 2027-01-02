export type GamePlan = {
  c: string;
  lv?: number;
  two?: boolean;
  n?: number;
  p?: number;
  up?: number;
  hb?: number;
  side?: number;
  both?: boolean;
};

export type GameMesh = {
  geometry: { dispose(): void };
  userData: { kept?: number; own?: number };
  castShadow?: boolean;
  receiveShadow?: boolean;
};

export type GameObject3D = {
  position: { x: number; y: number; z: number; set(x: number, y: number, z: number): void };
  rotation: { copy(other: unknown): void; set(x: number, y: number, z: number): void };
  scale: { copy(other: GameObject3D["scale"]): void; set(x: number, y: number, z: number): void; multiplyScalar(n: number): void };
  visible: boolean;
  add(...objects: unknown[]): void;
};

export type GameBoard = {
  i: number;
  x: number;
  ns: GameNote[];
  pl: Array<{ hp?: number; M?: unknown; m?: { parent?: GameObject3D } }>;
};

export type PlatePart = { r: number; i: number; e: [number, number, number] };
export type ChartRow = [number, number, number, PlatePart?];

export type GameHammer = {
  u: {
    hold: GameNote | null;
    gun?: { r: NonNullable<GameNote["run"]>; pid?: string; snd: [unknown, GameNote][] } | null;
    pid?: string;
    tick?: number;
  };
};

export type GameNote = {
  t: number;
  tp: number;
  t0?: number;
  kb: number;
  k: number;
  l: number;
  g: GameObject3D;
  b: GameMesh;
  h: GameMesh;
  x: number;
  S: number;
  f: number;
  st: number;
  y: number;
  y0: number;
  bd: GameBoard;
  pk: GameBoard["pl"][number];
  custom?: unknown;
  i?: number;
  run?: { L: GameNote[]; n: number; mi?: number; fr?: number; y: number };
  hd?: number;
  pd?: number;
  th?: number;
  s0?: number;
  snd?: unknown;
  pon?: unknown;
  free?: unknown;
  late?: unknown;
  fly?: unknown;
  bend?: unknown;
  dr?: unknown;
};

export type GameDebug = {
  used?: boolean;
  open?: boolean;
};

export type GamePicture = {
  n: number;
};

export type PauseState = {
  ts: number;
  tm?: number;
};

export type NailGeo = {
  g: unknown;
  h: unknown;
  S?: unknown;
};

export type NailSpec = {
  h: number;
};

declare global {
  var LANG: string | undefined;
  var plan: (i: number) => GamePlan;
  var chart: (i: number) => ChartRow[];
  var addRow: (i: number) => GameBoard;
  var grow: (ts: number) => void;
  var tick: (dt: number) => void;
  var stopDrum: () => void;
  var drum: (ts: number) => void;
  var start: (h?: number) => unknown;
  var buildRun: () => unknown;
  var lineXof: (ts: number) => number;
  var strikeAt: ((ts: number, lane: number, pid: number | string) => void) | undefined;
  var releaseAt: ((ts: number, lane: number, pid?: number | string) => void) | undefined;
  var hurt: (p: GameBoard["pl"][number] | null | undefined, x?: unknown) => void;
  var snap: (q: unknown, x?: unknown) => unknown;
  var finish: (c?: boolean) => unknown;
  var audioOn: () => void;
  var audioFresh: () => void;
  var pauseRun: () => unknown;
  var resumeRun: () => unknown;
  var hit: (k: unknown, vol?: unknown, rate?: unknown, when?: unknown, bus?: unknown) => unknown;
  var toTitle: () => unknown;
  var label: () => unknown;
  var boardDone: (i: number) => unknown;
  var songList: ((h?: number) => unknown) | undefined;
  var songGo: ((song: unknown) => unknown) | undefined;
  var songEnd: (() => unknown) | undefined;
  var i18nDom: (() => void) | undefined;
  var cnt: { sc: number } | null;
  var rkNote: ((on: boolean) => void) | undefined;
  var songRk: ((on: number) => unknown) | undefined;
  var songLast: unknown;
  var fresh: boolean;
  var now: () => number;
  var latency: () => number;
  var bpmOf: ((i: number) => number) | undefined;
  var freeRow: (board: GameBoard) => void;
  var MED: boolean;
  var gunOn: (note: GameNote, ts: number, hammer: GameHammer["u"], pid: string) => void;
  var drive: (note: GameNote, ts: number, hammer: GameHammer["u"], ez: number) => void;
  var good: ((pf: boolean, note?: GameNote) => void) | undefined;
  var bad: ((word: string) => void) | undefined;
  var shoot: ((note: GameNote, pf: boolean, hammer: GameHammer["u"]) => void) | undefined;
  var pullOn: (note: GameNote, ts: number) => void;
  var easy: ((i: number) => number) | undefined;
  var poseHammer: (dt: number, ts: number) => void;
  var heldOff: (() => void) | undefined;
  var scBoard: ((i: number) => void) | undefined;
  var picGo: ((stage: number, dur: number) => void) | undefined;
  var picReset: ((stage: number) => void) | undefined;
  var setBack: ((sky: unknown) => void) | undefined;
  var placeSky: ((stage: number) => unknown) | undefined;
  var nsOf: ((i: number) => number) | undefined;
  var rnd: () => number;
  var dent: (mesh: unknown, x: number, z: number, r: number, deep: number) => void;
  var ui: (() => void) | undefined;

  var mode: string;
  var notes: GameNote[];
  var boards: GameBoard[];
  var nextB: number;
  var lines: GameObject3D[] | null;
  var hams: GameHammer[];
  var ac: AudioContext | null;
  var t0: number;
  var simT: number;
  var clkA: number;
  var clkP: number;
  var latV: number;
  var pz: PauseState | null;
  var made: number;
  var tm: number;
  var popAt: number;
  var cur: number;
  var streak: number;
  var SONG: unknown;
  var songH: number;
  var busMus: AudioNode | undefined;
  var cal: unknown;
  var pic: GamePicture | undefined;

  var SPB: number;
  var MD: { L: number; life: number; ahead: number };
  var BB: number;
  var LASTP: number | undefined;
  var TOP: number | undefined;
  var THREE: {
    Group: new () => GameObject3D;
    Mesh: new (geometry: unknown, material: unknown) => GameMesh;
  };
  var nailG: Record<number, NailGeo>;
  var NT: NailSpec[];
  var MN: unknown[];
  var MH: unknown[];
  var OLDN: NailGeo;
  var OLD: number;
  var FAT: number;
  var dbg: GameDebug;
}

export {};
