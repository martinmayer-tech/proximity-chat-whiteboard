import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Writes two seconds of a voice-like test signal as a 48 kHz mono WAV file and returns its path.
 * Chromium loops it as the fake microphone. A 140 Hz sawtooth carries harmonics across the
 * speech band, and a 4 Hz swell mimics syllables. Browser noise suppression passes it, unlike
 * steady noise, and it never pauses like the default beep, so ear levels stay steady.
 */
export function fakeVoiceFile(): string {
  const rate = 48_000;
  const samples = rate * 2;
  const data = Buffer.alloc(samples * 2);
  for (let i = 0; i < samples; i++) {
    const time = i / rate;
    const saw = 2 * ((140 * time) % 1) - 1;
    const swell = 0.5 - 0.5 * Math.cos(2 * Math.PI * 4 * time);
    data.writeInt16LE(Math.round(0.4 * saw * swell * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  const path = join(tmpdir(), "canvas-web-fake-voice.wav");
  writeFileSync(path, Buffer.concat([header, data]));
  return path;
}
