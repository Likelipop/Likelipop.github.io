import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createPNG(width, height, rgbaBuffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(6, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  function createChunk(type, data) {
    const len = data.length;
    const buf = Buffer.alloc(12 + len);
    buf.writeUInt32BE(len, 0);
    buf.write(type, 4, 4, 'ascii');
    data.copy(buf, 8);
    let crc = 0xffffffff;
    const typeAndData = buf.subarray(4, 8 + len);
    for (let i = 0; i < typeAndData.length; i++) {
      let byte = typeAndData[i];
      for (let j = 0; j < 8; j++) {
        const bit = (crc ^ byte) & 1;
        crc = (crc >>> 1) ^ (bit ? 0xedb88320 : 0);
        byte >>>= 1;
      }
    }
    buf.writeInt32BE(~crc, 8 + len);
    return buf;
  }

  const ihdrChunk = createChunk('IHDR', ihdr);

  const scanlineLength = 1 + width * 4;
  const rawData = Buffer.alloc(height * scanlineLength);
  for (let y = 0; y < height; y++) {
    rawData[y * scanlineLength] = 0;
    rgbaBuffer.copy(
      rawData,
      y * scanlineLength + 1,
      y * width * 4,
      (y + 1) * width * 4
    );
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const FRAME_COUNT = 8;
const FRAME_W = 32;
const FRAME_H = 32;
const TOTAL_W = FRAME_COUNT * FRAME_W;
const TOTAL_H = FRAME_H;
const buffer = Buffer.alloc(TOTAL_W * TOTAL_H * 4, 0);

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= TOTAL_W || y < 0 || y >= TOTAL_H) return;
  const idx = (y * TOTAL_W + x) * 4;
  buffer[idx] = r;
  buffer[idx + 1] = g;
  buffer[idx + 2] = b;
  buffer[idx + 3] = a;
}

for (let frame = 0; frame < FRAME_COUNT; frame++) {
  const ox = frame * FRAME_W;
  const progress = frame / (FRAME_COUNT - 1);

  const princessAlpha = Math.max(0, 1 - progress * 1.5);
  const vineHeight = Math.min(26, Math.floor(progress * 30));
  const orbAlpha = progress > 0.4 ? Math.min(1, (progress - 0.4) * 2) : 0;

  if (princessAlpha > 0.05) {
    const a = Math.floor(255 * princessAlpha);
    for (let py = 12; py < 28; py++) {
      const halfW = py < 18 ? 4 : Math.floor((py - 12) * 0.4) + 4;
      for (let px = 16 - halfW; px <= 16 + halfW; px++) {
        if (Math.sin(px * 13 + py * 7 + frame * 5) > (1 - progress * 1.3)) continue;
        setPixel(ox + px, py, 236, 72, 153, a);
      }
    }
    for (let py = 6; py < 14; py++) {
      for (let px = 12; px <= 20; px++) {
        if (Math.cos(px * 7 + py * 11 + frame * 3) > (1 - progress * 1.3)) continue;
        setPixel(ox + px, py, 253, 224, 71, a);
      }
    }
    for (let py = 8; py < 13; py++) {
      for (let px = 14; px <= 18; px++) {
        setPixel(ox + px, py, 254, 215, 170, a);
      }
    }
  }

  if (vineHeight > 0 && progress < 0.8) {
    const vineA = Math.floor(255 * (1 - Math.max(0, (progress - 0.5) * 2)));
    for (let v = 0; v < vineHeight; v++) {
      const py = 31 - v;
      const wave = Math.floor(Math.sin(v * 0.5 + frame) * 5);
      setPixel(ox + 16 + wave, py, 147, 51, 234, vineA);
      setPixel(ox + 16 - wave, py, 88, 28, 135, vineA);
      if (v % 5 === 0) {
        setPixel(ox + 16 + wave + 2, py - 1, 168, 85, 247, vineA);
        setPixel(ox + 16 - wave - 2, py - 1, 168, 85, 247, vineA);
      }
    }
  }

  if (progress > 0.2 && progress < 0.9) {
    for (let i = 0; i < 12; i++) {
      const pAngle = (i * 37 + frame * 19) % 360;
      const rad = (pAngle * Math.PI) / 180;
      const dist = 4 + ((frame * 7 + i * 5) % 14);
      const px = Math.floor(16 + Math.cos(rad) * dist);
      const py = Math.floor(18 + Math.sin(rad) * dist * 0.8 + (frame * 2));
      setPixel(ox + px, py, 192, 132, 252, 220);
    }
  }

  if (orbAlpha > 0.05) {
    const a = Math.floor(255 * orbAlpha);
    const radius = 2 + Math.floor(progress * 3);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= radius) {
          if (d <= radius * 0.4) {
            setPixel(ox + 16 + dx, 14 + dy, 255, 255, 255, a);
          } else if (d <= radius * 0.7) {
            setPixel(ox + 16 + dx, 14 + dy, 253, 224, 71, a);
          } else {
            setPixel(ox + 16 + dx, 14 + dy, 245, 158, 11, Math.floor(a * 0.8));
          }
        }
      }
    }
  }
}

const pngData = createPNG(TOTAL_W, TOTAL_H, buffer);
const outPath = path.resolve('public/games/echoes-of-bloom/characters/princess_dissolve.png');
fs.writeFileSync(outPath, pngData);
console.log('✅ Generated princess_dissolve.png at:', outPath);
