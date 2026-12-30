import { MAX_SECONDS } from "../custom/runtime/constants.ts";

export async function decodeAudio(file: File): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(1, 1, 44100);
  const buffer = await context.decodeAudioData(await file.arrayBuffer());
  if (!buffer.duration || buffer.duration > MAX_SECONDS) throw new Error("range");
  return buffer;
}
