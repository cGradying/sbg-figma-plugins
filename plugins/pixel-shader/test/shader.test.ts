import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_CONFIG,
  PALETTES,
  PRESETS,
  applyPixelShader,
  buildVectorPixelRects,
  parseHex,
  sanitizeConfig,
} from '../src/shader.ts';
import type { RgbaBuffer } from '../src/shader.ts';

function makeGradient(width: number, height: number): RgbaBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = Math.round((x / Math.max(1, width - 1)) * 255);
      data[i + 1] = Math.round((y / Math.max(1, height - 1)) * 255);
      data[i + 2] = 140;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

test('pixelation quantizes blocks uniformly across each cell', () => {
  const src = makeGradient(32, 32);
  const out = applyPixelShader(src, { ...DEFAULT_CONFIG, pixelSize: 8, sampleMode: 'average' });
  assert.equal(out.width, 32);
  assert.equal(out.height, 32);
  // Every pixel inside cell (0,0) [0..7, 0..7] should share identical RGB
  const r0 = out.data[0];
  const g0 = out.data[1];
  const b0 = out.data[2];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const i = (y * 32 + x) * 4;
      assert.equal(out.data[i], r0);
      assert.equal(out.data[i + 1], g0);
      assert.equal(out.data[i + 2], b0);
    }
  }
});

test('gameboy palette maps every pixel strictly onto its 4 DMG colors', () => {
  const src = makeGradient(24, 24);
  const out = applyPixelShader(src, {
    ...DEFAULT_CONFIG,
    pixelSize: 4,
    palette: 'gameboy',
    paletteStrength: 100,
    dither: 'bayer4',
    ditherStrength: 60,
  });
  const allowed = new Set(PALETTES.find((p) => p.id === 'gameboy')!.colors.map((c) => parseHex(c).join(',')));
  for (let i = 0; i < out.data.length; i += 4) {
    const key = `${out.data[i]},${out.data[i + 1]},${out.data[i + 2]}`;
    assert.ok(allowed.has(key), `unexpected color ${key}`);
  }
});

test('all built-in presets run cleanly and preserve dimensions', () => {
  const src = makeGradient(40, 30);
  for (const preset of PRESETS) {
    const cfg = sanitizeConfig({ ...DEFAULT_CONFIG, ...preset.patch });
    const out = applyPixelShader(src, cfg);
    assert.equal(out.width, 40, preset.id);
    assert.equal(out.height, 30, preset.id);
    assert.equal(out.data.length, 40 * 30 * 4, preset.id);
  }
});

test('vector pixel builder merges identical horizontal runs', () => {
  const src: RgbaBuffer = {
    width: 32,
    height: 16,
    data: new Uint8ClampedArray(32 * 16 * 4),
  };
  for (let i = 0; i < src.data.length; i += 4) {
    src.data[i] = 166;
    src.data[i + 1] = 107;
    src.data[i + 2] = 255;
    src.data[i + 3] = 255;
  }
  const rects = buildVectorPixelRects(src, { ...DEFAULT_CONFIG, pixelSize: 8, gap: 0 });
  // 2 rows, each row is a single full-width merged run
  assert.equal(rects.length, 2);
  assert.equal(rects[0]!.w, 32);
  assert.equal(rects[0]!.hex, '#a66bff');
});

test('gap and circle shape carve outside pixels cleanly', () => {
  const src = makeGradient(24, 24);
  const out = applyPixelShader(src, {
    ...DEFAULT_CONFIG,
    pixelSize: 12,
    pixelShape: 'circle',
    gap: 2,
    gapTransparent: true,
  });
  // Corner (0,0) of a circle cell must be transparent
  assert.equal(out.data[3], 0);
  // Center (6,6) of the first 12x12 cell must be opaque
  assert.equal(out.data[(6 * 24 + 6) * 4 + 3], 255);
});
