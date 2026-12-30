import { decodeAudio } from "../my-songs/audio.ts";

export type Track = { file: File; buffer: AudioBuffer; peaks: Float32Array };

// Offline decoding avoids replacing the game's live AudioContext.
export async function decodeTrack(file: File): Promise<Track> {
  const buffer = await decodeAudio(file);
  const samples = buffer.getChannelData(0);
  const peaks = new Float32Array(Math.ceil(buffer.duration * 100));
  const size = buffer.sampleRate / 100;
  for (let i = 0; i < peaks.length; i++) {
    let peak = 0;
    const end = Math.min(samples.length, Math.floor((i + 1) * size));
    for (let j = Math.floor(i * size); j < end; j++) peak = Math.max(peak, Math.abs(samples[j]));
    peaks[i] = peak;
  }
  return { file, buffer, peaks };
}

export class Preview {
  track: Track | null = null;
  private audio = new Audio();
  private frame = 0;
  private token = 0;
  get playing() { return this.frame !== 0; }

  stop(): void {
    this.token++;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.audio.pause();
  }

  attach(track: Track | null): void {
    this.stop();
    if (this.audio.src) URL.revokeObjectURL(this.audio.src);
    this.audio.removeAttribute("src");
    this.track = track;
    if (track) this.audio.src = URL.createObjectURL(track.file);
  }

  play(start: number, end: number, volume: number, update: (time: number) => void, fail: () => void): void {
    this.stop();
    const request = this.token;
    let origin = performance.now() - start * 1000;
    let sound = !!this.track && start < this.track.buffer.duration;
    if (sound) {
      this.audio.currentTime = start;
      this.audio.volume = volume;
      this.audio.play().catch(() => {
        if (this.token === request) { this.stop(); fail(); }
      });
    }
    const tick = () => {
      const time = sound ? this.audio.currentTime : (performance.now() - origin) / 1000;
      if (sound && this.audio.ended) {
        sound = false;
        origin = performance.now() - time * 1000;
      }
      if (time >= end) this.stop();
      else this.frame = requestAnimationFrame(tick);
      update(Math.min(time, end));
    };
    this.frame = requestAnimationFrame(tick);
  }
}
