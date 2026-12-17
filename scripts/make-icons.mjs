// Generates the PWA / home-screen icons into public/icons/ with no dependencies.
// Run: node scripts/make-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG_TOP = [0x0d, 0x13, 0x30];
const BG_BOTTOM = [0x07, 0x0a, 0x17];
const PEGS = [
  [0xff, 0x5d, 0x73],
  [0xff, 0xd2, 0x3f],
  [0x3d, 0xdc, 0x97],
  [0x4c, 0xc9, 0xf0],
];

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v) => Math.max(0, Math.min(1, v));

/** size: px; pad: fraction of the icon kept clear (maskable icons need a safe zone). */
function render(size, pad) {
  const px = new Float32Array(size * size * 3);
  const inner = size * (1 - 2 * pad);
  const r = inner * 0.2;
  const centers = [
    [0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7],
  ].map(([x, y]) => [size * pad + inner * x, size * pad + inner * y]);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let c = mix(BG_TOP, BG_BOTTOM, y / size);
      centers.forEach(([cx, cy], i) => {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        // soft drop shadow
        const sh = clamp((r * 1.12 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy - r * 0.12)) / (r * 0.25));
        c = mix(c, [0, 0, 0], sh * 0.35);
        const cover = clamp(r - d + 0.5);
        if (cover > 0) {
          // glossy ball: darker towards the rim, a highlight top-left
          let peg = mix(PEGS[i], PEGS[i].map((v) => v * 0.6), clamp((d / r - 0.55) / 0.45));
          const hd = Math.hypot(x + 0.5 - (cx - r * 0.36), y + 0.5 - (cy - r * 0.44)) / r;
          peg = mix(peg, [255, 255, 255], clamp(1 - hd / 0.32) * 0.75);
          c = mix(c, peg, cover);
        }
      });
      px.set(c, (y * size + x) * 3);
    }
  }

  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let i = 0; i < size * 3; i++) raw[y * (size * 3 + 1) + 1 + i] = Math.round(px[y * size * 3 + i]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = new URL('../public/icons/', import.meta.url);
mkdirSync(out, { recursive: true });
const icons = [
  ['icon-192.png', 192, 0.08],
  ['icon-512.png', 512, 0.08],
  ['maskable-512.png', 512, 0.18],
  ['apple-touch-icon.png', 180, 0.1],
];
for (const [name, size, pad] of icons) {
  writeFileSync(new URL(name, out), render(size, pad));
  console.log('wrote public/icons/' + name);
}
