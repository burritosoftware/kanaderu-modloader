export type AdoAction = {
  floor?: number;
  eventType?: string;
  active?: boolean;
  angleOffset?: number;
  beatsPerMinute?: number;
  bpmMultiplier?: number;
  speedType?: string;
  duration?: number | string;
  planets?: string | number;
  enabled?: boolean;
  trackStyle?: string;
  justThisTile?: boolean | string;
  startTile?: unknown;
  endTile?: unknown;
  gapLength?: number;
};

export type AdoSettings = {
  bpm?: number | string;
  pitch?: number | string;
  offset?: number | string;
  volume?: number | string;
  song?: string;
  artist?: string;
  author?: string;
  songFilename?: string;
  trackStyle?: string;
  countdownTicks?: number | string;
};

export type AdoLevel = {
  angleData?: unknown[];
  pathData?: string;
  actions?: AdoAction[];
  settings?: AdoSettings;
};

export type FloorLook = {
  styles: string[];
  twirl: boolean[];
};

export type FloorState = {
  entry: number;
  exit: number;
  ccw: boolean;
  mid: boolean;
  speed: number;
  planets: number;
  hold: number;
  extra: number;
  t: number;
  auto: boolean;
};

export type TapNote = {
  t: number;
  kind: "tap";
  floor: number;
  mid: boolean;
  twirl: boolean;
  style: string;
  type: 1 | 2 | 3;
  autoHit?: boolean;
  seen?: number;
};

export type HoldNote = {
  t: number;
  end: number;
  kind: "hold";
  floor: number;
  twirl: boolean;
  style: string;
  type: 4;
  autoHit?: boolean;
  seen?: number;
};

export type ChartNote = TapNote | HoldNote;

export type ChartTimeline = {
  notes: ChartNote[];
  endTime: number;
  song: string;
  artist: string;
  author: string;
  bpm: number;
  offset: number;
  pitch: number;
  volume: number;
  songFilename: string;
  tileCount: number;
  trackStyle: string;
};

export type ZipEntry = {
  name: string;
  data: Uint8Array;
};
