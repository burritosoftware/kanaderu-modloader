import { parseAdoFai } from "./parse.ts";
import { buildTimeline } from "./timeline.ts";
import type { ChartTimeline, ZipEntry } from "./types.ts";

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser cannot unzip deflated level archives");
  }
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function unzip(buffer: ArrayBuffer): Promise<ZipEntry[]> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= 0; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Not a zip file");
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const files: ZipEntry[] = [];
  for (let n = 0; n < count; n++) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error("Bad zip directory");
    const method = view.getUint16(offset + 10, true);
    const comp = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localOff = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
    const localNameLen = view.getUint16(localOff + 26, true);
    const localExtra = view.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + localNameLen + localExtra;
    const packed = bytes.subarray(dataStart, dataStart + comp);
    let data: Uint8Array;
    if (method === 0) data = packed;
    else if (method === 8) data = await inflateRaw(packed);
    else throw new Error("Unsupported zip compression");
    files.push({ name, data });
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

export function pickLevelFiles(files: ZipEntry[]): { chart: ChartTimeline; ogg: ZipEntry | undefined } {
  const ado = files.find((f) => /\.adofai$/i.test(f.name) && !/backup/i.test(f.name))
    || files.find((f) => /\.adofai$/i.test(f.name));
  if (!ado) throw new Error("Zip has no .adofai file");
  const text = new TextDecoder("utf-8").decode(ado.data);
  const chart = buildTimeline(parseAdoFai(text));
  const base = (chart.songFilename || "").split("/").pop()!.toLowerCase();
  const audio = files.find((f) => f.name.split("/").pop()!.toLowerCase() === base)
    || files.find((f) => /\.(ogg|wav|mp3|aiff|aif)$/i.test(f.name));
  return { chart, ogg: audio };
}
