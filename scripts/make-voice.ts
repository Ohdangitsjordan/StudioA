// Reads a video's script.md aloud with the free Kokoro voice (runs on this computer).
// Usage: npm.cmd run voice -- <slug>
// Only reads lines that are new or changed, so small script edits are quick.
// Writes audio/clips/, audio/voiceover.wav and voice-timing.json.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { KokoroTTS } from "kokoro-js";
import { parseScript, timeLines } from "../src/lib/script.ts";

const VOICE = "am_michael";
const RATE = 24000; // Kokoro's samples per second
const PAUSES = { line: 0.5, section: 1.1 };

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm.cmd run voice -- <video-slug>");
  process.exit(1);
}
const dir = `videos/${slug}`;
const lines = parseScript(readFileSync(`${dir}/script.md`, "utf8"));
// The name includes a fingerprint of the words, so an edited line gets a new clip.
const clipPath = ({ id, text }: { id: string; text: string }) => {
  const fingerprint = createHash("sha256").update(VOICE + text).digest("hex").slice(0, 10);
  return `${dir}/audio/clips/${id}-${fingerprint}.wav`;
};

const HEADER = 44;
const writeWav = (path: string, samples: Int16Array) => {
  const file = Buffer.alloc(HEADER + samples.length * 2);
  file.write("RIFF", 0);
  file.writeUInt32LE(file.length - 8, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20); // PCM
  file.writeUInt16LE(1, 22); // mono
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 2, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => file.writeInt16LE(s, HEADER + i * 2));
  writeFileSync(path, file);
};
const readClip = (path: string) => {
  const file = readFileSync(path);
  return Int16Array.from({ length: (file.length - HEADER) / 2 }, (_, i) => file.readInt16LE(HEADER + i * 2));
};

mkdirSync(`${dir}/audio/clips`, { recursive: true });
const missing = lines.filter((line) => !existsSync(clipPath(line)));
console.log(`${missing.length} of ${lines.length} lines to read`);
if (missing.length > 0) {
  const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
  for (const line of missing) {
    const { audio } = await tts.generate(line.text, { voice: VOICE });
    // 0.8 leaves headroom, so loud words don't crackle.
    writeWav(clipPath(line), Int16Array.from(audio, (s) => Math.max(-1, Math.min(1, s * 0.8)) * 32767));
    console.log(`${line.id}: ${(audio.length / RATE).toFixed(1)}s`);
  }
}

const clips = lines.map((line) => readClip(clipPath(line)));
const timing = timeLines(lines, clips.map((c) => c.length / RATE), PAUSES);
const total = timing[timing.length - 1].end;
const all = new Int16Array(Math.ceil(total * RATE));
timing.forEach((t, i) => all.set(clips[i], Math.min(Math.round(t.start * RATE), all.length - clips[i].length)));
writeWav(`${dir}/audio/voiceover.wav`, all);
const round = (n: number) => Math.round(n * 1000) / 1000;
const saved = timing.map((t, i) => ({ id: t.id, start: round(t.start), end: round(t.end), text: lines[i].text }));
writeFileSync(`${dir}/voice-timing.json`, JSON.stringify(saved, null, 2) + "\n");
console.log(`Voiceover: ${Math.floor(total / 60)}m ${Math.round(total % 60)}s`);
