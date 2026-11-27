import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    table[n] = c;
  }
  return table;
}
const crcTable = makeCrcTable();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  const crc = crc32(typeAndData);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function makePng(width, height, renderPixel) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdr = createChunk('IHDR', ihdrData);

  const rowLength = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowLength);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const pOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = renderPixel(x, y, width, height);
      rawData[pOffset] = r;
      rawData[pOffset + 1] = g;
      rawData[pOffset + 2] = b;
      rawData[pOffset + 3] = a;
    }
  }
  const idatData = zlib.deflateSync(rawData);
  const idat = createChunk('IDAT', idatData);
  const iend = createChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, ihdr, idat, iend]);
}

// Procedural rendering of Hungry Snake Icon
function renderSnakeIconPixel(px, py, width, height, isMaskable) {
  // Normalize coords to [-1, 1]
  const nx = (px / width) * 2 - 1;
  const ny = (py / height) * 2 - 1;
  const dist = Math.sqrt(nx * nx + ny * ny);

  // Background: Deep luxurious emerald/slate gradient with subtle vignette
  const gradT = (ny + 1) * 0.5;
  let bgR = Math.floor(15 + gradT * 10);
  let bgG = Math.floor(23 + gradT * 15);
  let bgB = Math.floor(42 + gradT * 10);

  // Scale down artwork slightly for maskable safe margin
  const scale = isMaskable ? 0.72 : 0.88;
  const sx = nx / scale;
  const sy = ny / scale;

  // Center Coiled Snake body calculation
  // Parametric coiled circle/spiral
  const rCoil = Math.sqrt(sx * sx + sy * sy);
  const angle = Math.atan2(sy, sx);

  // Coiled serpent body ring
  const targetR = 0.48;
  const distToRing = Math.abs(rCoil - targetR);

  let r = bgR, g = bgG, b = bgB, a = 255;

  // Outer subtle golden ring halo
  if (rCoil < 0.82 && rCoil > 0.78) {
    r = 217; g = 119; b = 6; a = 180;
  }

  // Coiled Snake Body
  if (distToRing < 0.16) {
    const bodyPhase = (0.16 - distToRing) / 0.16;
    // Golden amber / emerald scales
    r = Math.floor(180 + bodyPhase * 75);
    g = Math.floor(83 + bodyPhase * 100);
    b = Math.floor(9 + bodyPhase * 20);

    // Spine darker groove
    if (distToRing < 0.03) {
      r = Math.floor(r * 0.75);
      g = Math.floor(g * 0.75);
      b = Math.floor(b * 0.75);
    }
  }

  // Snake Head at top right: around (0.35, -0.32)
  const headDx = sx - 0.36;
  const headDy = sy - (-0.32);
  const headDist = Math.sqrt(headDx * headDx * 1.5 + headDy * headDy * 2.2);

  if (headDist < 0.22) {
    const headPhase = (0.22 - headDist) / 0.22;
    r = Math.floor(217 + headPhase * 38);
    g = Math.floor(119 + headPhase * 70);
    b = Math.floor(6 + headPhase * 15);

    // Snout highlight
    if (headDx > 0.08) {
      r = 254; g = 240; b = 138;
    }

    // Glowing serpent eye at (0.34, -0.36)
    const eyeDx = sx - 0.34;
    const eyeDy = sy - (-0.36);
    const eyeDist = Math.sqrt(eyeDx * eyeDx + eyeDy * eyeDy);
    if (eyeDist < 0.045) {
      r = 251; g = 191; b = 36; // bright yellow sclera
      if (Math.abs(eyeDx) < 0.012 && eyeDist < 0.038) {
        r = 15; g = 23; b = 42; // vertical dark slit
      }
    }
  }

  // Forked red tongue flicking out from snout
  const tongueDx = sx - 0.52;
  const tongueDy = sy - (-0.32);
  if (tongueDx > 0 && tongueDx < 0.14 && Math.abs(tongueDy) < 0.04) {
    if (tongueDx < 0.07 && Math.abs(tongueDy) < 0.015) {
      r = 244; g = 63; b = 94; // red tongue stalk
    } else if (tongueDx >= 0.07 && Math.abs(Math.abs(tongueDy) - (tongueDx - 0.07) * 0.8) < 0.016) {
      r = 244; g = 63; b = 94; // forked tines
    }
  }

  // Ripe Red Strawberry at bottom left: around (-0.32, 0.32)
  const berryDx = sx - (-0.32);
  const berryDy = sy - 0.32;
  const berryDist = Math.sqrt(berryDx * berryDx * 1.2 + berryDy * berryDy * 0.9);

  if (berryDist < 0.18) {
    const bPhase = (0.18 - berryDist) / 0.18;
    r = Math.floor(225 + bPhase * 30);
    g = Math.floor(29 + bPhase * 20);
    b = Math.floor(72 + bPhase * 20);

    // Seed yellow flecks
    const seedGrid = (Math.sin(berryDx * 45) * Math.cos(berryDy * 45));
    if (seedGrid > 0.7) {
      r = 254; g = 240; b = 138;
    }
  }

  // Green strawberry calyx leaves at top of berry
  const calyxDx = sx - (-0.32);
  const calyxDy = sy - 0.18;
  const calyxDist = Math.sqrt(calyxDx * calyxDx + calyxDy * calyxDy);
  if (calyxDist < 0.08 && calyxDy < 0.02) {
    r = 34; g = 197; b = 94;
  }

  return [r, g, b, a];
}

const outDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// 1. Generate standard PNG icons
console.log('Generating PWA icons...');
const icon192 = makePng(192, 192, (x, y, w, h) => renderSnakeIconPixel(x, y, w, h, false));
fs.writeFileSync(path.join(outDir, 'pwa-192x192.png'), icon192);
console.log('✓ Created public/pwa-192x192.png');

const icon512 = makePng(512, 512, (x, y, w, h) => renderSnakeIconPixel(x, y, w, h, false));
fs.writeFileSync(path.join(outDir, 'pwa-512x512.png'), icon512);
console.log('✓ Created public/pwa-512x512.png');

const iconMaskable512 = makePng(512, 512, (x, y, w, h) => renderSnakeIconPixel(x, y, w, h, true));
fs.writeFileSync(path.join(outDir, 'pwa-maskable-512x512.png'), iconMaskable512);
console.log('✓ Created public/pwa-maskable-512x512.png (maskable safe padded)');

const iconApple = makePng(180, 180, (x, y, w, h) => renderSnakeIconPixel(x, y, w, h, false));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), iconApple);
console.log('✓ Created public/apple-touch-icon.png');

// 2. Vector SVG Icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#090d16"/>
    </radialGradient>
    <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="50%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <radialGradient id="berryGrad" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#fda4af"/>
      <stop offset="40%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="210" fill="none" stroke="#d97706" stroke-width="3" opacity="0.4"/>
  <!-- Coiled Serpent -->
  <path d="M 170 380 C 100 320 100 210 170 150 C 240 90 350 90 410 160 C 460 220 440 330 360 380 C 290 420 200 400 170 340 C 140 280 180 200 250 200 C 310 200 350 250 330 300" fill="none" stroke="url(#snakeGrad)" stroke-width="48" stroke-linecap="round"/>
  <!-- Snake Head -->
  <g transform="translate(390, 180) rotate(-25)">
    <ellipse cx="0" cy="0" rx="42" ry="26" fill="#f59e0b"/>
    <polygon points="20,-16 46,0 20,16" fill="#f59e0b"/>
    <circle cx="10" cy="-10" r="7" fill="#fef08a"/>
    <line x1="10" y1="-15" x2="10" y2="-5" stroke="#090d16" stroke-width="3"/>
    <!-- Forked tongue -->
    <path d="M 42 0 L 64 0 L 76 -8 M 64 0 L 76 8" fill="none" stroke="#f43f5e" stroke-width="4" stroke-linecap="round"/>
  </g>
  <!-- Strawberry Powerup -->
  <g transform="translate(190, 310)">
    <path d="M 0 0 C 22 -15 45 5 35 35 C 25 55 5 70 0 75 C -5 70 -25 55 -35 35 C -45 5 -22 -15 0 0 Z" fill="url(#berryGrad)"/>
    <!-- Green calyx -->
    <path d="M -18 -8 Q 0 0 18 -8 Q 12 8 0 4 Q -12 8 -18 -8 Z" fill="#22c55e"/>
    <!-- Sparkles -->
    <circle cx="45" cy="50" r="4" fill="#fbbf24"/>
    <circle cx="-38" cy="15" r="3" fill="#fbbf24"/>
  </g>
</svg>`;
fs.writeFileSync(path.join(outDir, 'icon.svg'), svgContent);
console.log('✓ Created public/icon.svg');
console.log('PWA icons generation complete!');
