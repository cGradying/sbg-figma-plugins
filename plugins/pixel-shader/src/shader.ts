export type SampleMode = 'average' | 'dominant' | 'center' | 'bright';
export type PixelShape = 'square' | 'rounded' | 'circle' | 'diamond';
export type DitherMode = 'none' | 'bayer2' | 'bayer4' | 'bayer8' | 'floyd' | 'atkinson' | 'noise';
export type PaletteId =
  | 'original'
  | 'posterize'
  | 'sbg-cosmic'
  | 'sbg-brand'
  | 'gameboy'
  | 'pico8'
  | 'cyberpunk'
  | 'noir-1bit'
  | 'custom';

export type ShaderConfig = {
  pixelSize: number;          // 2..64 px per cell
  pixelRatio: number;         // 0.5..2.0 width/height ratio (1 = square)
  sampleMode: SampleMode;
  pixelShape: PixelShape;
  gap: number;                // 0..6 px gap between cells
  gapTransparent: boolean;
  gapColor: string;           // #rrggbb

  palette: PaletteId;
  posterizeLevels: number;    // 2..24
  paletteStrength: number;    // 0..100
  customPalette: string[];    // hex colors

  dither: DitherMode;
  ditherStrength: number;     // 0..100
  seed: number;

  brightness: number;         // -100..100
  contrast: number;           // -100..100
  saturation: number;         // -100..100
  hue: number;                // -180..180
  tintColor: string;          // #rrggbb
  tintAmount: number;         // 0..100

  bevel: number;              // 0..100
  outline: number;            // 0..100
  chromatic: number;          // 0..8 px RGB split
  scanlines: number;          // 0..100
  scanlineGap: number;        // 2..8 px
  glow: number;               // 0..100
  vignette: number;           // 0..100
  preserveAlpha: boolean;
};

export type ShaderPreset = {
  id: string;
  name: string;
  tagline: string;
  patch: Partial<ShaderConfig>;
};

export type RgbaBuffer = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

export type VectorPixelRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  hex: string;
  opacity: number;
};

export type PaletteDef = {
  id: Exclude<PaletteId, 'original' | 'posterize' | 'custom'>;
  name: string;
  colors: readonly string[];
};

export const PALETTES: readonly PaletteDef[] = [
  {
    id: 'sbg-cosmic',
    name: 'SBG Cosmic',
    colors: ['#070215', '#1b1030', '#4c1d95', '#7c3aed', '#a66bff', '#d946ef', '#ff56e9', '#42b1ff', '#fbcf4f', '#f5f0ff'],
  },
  {
    id: 'sbg-brand',
    name: 'SBG Brand',
    colors: ['#151b25', '#181a29', '#303a48', '#ac5bfe', '#ff56e9', '#01e282', '#42b1ff', '#f4e05c', '#fdfdfd'],
  },
  {
    id: 'gameboy',
    name: 'Game Boy DMG',
    colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  },
  {
    id: 'pico8',
    name: 'PICO-8 (16)',
    colors: [
      '#000000', '#1d2b53', '#7e2553', '#008751',
      '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
      '#ff004d', '#ffa300', '#ffec27', '#00e436',
      '#29adff', '#83769c', '#ff77a8', '#ffccaa',
    ],
  },
  {
    id: 'cyberpunk',
    name: 'Neon Synth',
    colors: ['#090616', '#1c1038', '#43187a', '#9333ea', '#f43f5e', '#ff6ec7', '#22d3ee', '#fde047', '#ffffff'],
  },
  {
    id: 'noir-1bit',
    name: 'Noir 1-Bit',
    colors: ['#120d1d', '#f5f0ff'],
  },
];

export const DEFAULT_CONFIG: ShaderConfig = {
  pixelSize: 10,
  pixelRatio: 1,
  sampleMode: 'dominant',
  pixelShape: 'square',
  gap: 0,
  gapTransparent: false,
  gapColor: '#0f0c17',

  palette: 'original',
  posterizeLevels: 6,
  paletteStrength: 100,
  customPalette: ['#070215', '#4c1d95', '#a66bff', '#ff56e9', '#42b1ff', '#fbcf4f', '#ffffff'],

  dither: 'none',
  ditherStrength: 55,
  seed: 1,

  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  tintColor: '#a66bff',
  tintAmount: 0,

  bevel: 0,
  outline: 0,
  chromatic: 0,
  scanlines: 0,
  scanlineGap: 3,
  glow: 0,
  vignette: 0,
  preserveAlpha: true,
};

export const PRESETS: readonly ShaderPreset[] = [
  {
    id: 'clean',
    name: 'Clean Mosaic',
    tagline: 'Pure crisp pixels, original colors',
    patch: { ...DEFAULT_CONFIG, pixelSize: 12, sampleMode: 'dominant' },
  },
  {
    id: 'sbg-cyber',
    name: 'SBG Cyber',
    tagline: 'Violet cosmic palette, Bayer 4×4, subtle scanlines',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 10,
      sampleMode: 'dominant',
      palette: 'sbg-cosmic',
      paletteStrength: 68,
      dither: 'bayer4',
      ditherStrength: 52,
      contrast: 12,
      saturation: 15,
      scanlines: 22,
      scanlineGap: 3,
      glow: 20,
      vignette: 18,
    },
  },
  {
    id: 'crt-arcade',
    name: 'CRT Arcade',
    tagline: 'PICO-8 phosphor glow, RGB split & scanlines',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 8,
      sampleMode: 'average',
      palette: 'pico8',
      paletteStrength: 78,
      dither: 'bayer2',
      ditherStrength: 45,
      contrast: 15,
      chromatic: 2,
      scanlines: 38,
      scanlineGap: 3,
      glow: 32,
      vignette: 32,
    },
  },
  {
    id: 'gameboy',
    name: 'Game Boy',
    tagline: '4-shade DMG LCD green with grid gap',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 8,
      sampleMode: 'average',
      gap: 1,
      gapColor: '#0a260a',
      palette: 'gameboy',
      paletteStrength: 100,
      dither: 'bayer4',
      ditherStrength: 65,
      contrast: 18,
    },
  },
  {
    id: 'vapor-nebula',
    name: 'Vapor Nebula',
    tagline: 'SBG brand tones, Bayer 8×8 & soft violet tint',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 12,
      sampleMode: 'dominant',
      palette: 'sbg-brand',
      paletteStrength: 72,
      dither: 'bayer8',
      ditherStrength: 60,
      tintColor: '#a66bff',
      tintAmount: 18,
      glow: 26,
      bevel: 18,
    },
  },
  {
    id: 'poster-8bit',
    name: '8-Bit Poster',
    tagline: 'Chunky beveled tiles with Floyd-Steinberg dither',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 14,
      sampleMode: 'dominant',
      palette: 'posterize',
      posterizeLevels: 5,
      dither: 'floyd',
      ditherStrength: 68,
      contrast: 14,
      saturation: 20,
      bevel: 30,
      outline: 22,
    },
  },
  {
    id: 'led-dots',
    name: 'LED Matrix',
    tagline: 'Glowing circular pixel diodes on dark panel',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 12,
      pixelShape: 'circle',
      gap: 2,
      gapColor: '#0c0814',
      sampleMode: 'bright',
      contrast: 16,
      saturation: 22,
      glow: 40,
      vignette: 20,
    },
  },
  {
    id: 'noir-1bit',
    name: 'Noir 1-Bit',
    tagline: 'High-contrast Atkinson 1-bit dithering',
    patch: {
      ...DEFAULT_CONFIG,
      pixelSize: 6,
      sampleMode: 'average',
      palette: 'noir-1bit',
      paletteStrength: 100,
      dither: 'atkinson',
      ditherStrength: 85,
      contrast: 22,
    },
  },
];

const BAYER_2 = [
  0, 2,
  3, 1,
].map((v) => (v + 0.5) / 4 - 0.5);

const BAYER_4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => (v + 0.5) / 16 - 0.5);

const BAYER_8 = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64 - 0.5);

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export function parseHex(hex: string): [number, number, number] {
  const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#000000';
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

export function toHex(r: number, g: number, b: number): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function hash2d(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function sanitizeConfig(raw: Partial<ShaderConfig> | null | undefined): ShaderConfig {
  const src = raw ?? {};
  const hexOr = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback);
  const custom = Array.isArray(src.customPalette)
    ? src.customPalette.filter((c): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)).map((c) => c.toLowerCase())
    : [];
  return {
    pixelSize: clamp(Math.round(Number(src.pixelSize ?? DEFAULT_CONFIG.pixelSize)), 2, 64),
    pixelRatio: clamp(Number(src.pixelRatio ?? DEFAULT_CONFIG.pixelRatio), 0.5, 2),
    sampleMode: (['average', 'dominant', 'center', 'bright'] as const).includes(src.sampleMode as SampleMode)
      ? (src.sampleMode as SampleMode)
      : DEFAULT_CONFIG.sampleMode,
    pixelShape: (['square', 'rounded', 'circle', 'diamond'] as const).includes(src.pixelShape as PixelShape)
      ? (src.pixelShape as PixelShape)
      : DEFAULT_CONFIG.pixelShape,
    gap: clamp(Math.round(Number(src.gap ?? DEFAULT_CONFIG.gap)), 0, 6),
    gapTransparent: Boolean(src.gapTransparent ?? DEFAULT_CONFIG.gapTransparent),
    gapColor: hexOr(src.gapColor, DEFAULT_CONFIG.gapColor),

    palette: (['original', 'posterize', 'sbg-cosmic', 'sbg-brand', 'gameboy', 'pico8', 'cyberpunk', 'noir-1bit', 'custom'] as const).includes(src.palette as PaletteId)
      ? (src.palette as PaletteId)
      : DEFAULT_CONFIG.palette,
    posterizeLevels: clamp(Math.round(Number(src.posterizeLevels ?? DEFAULT_CONFIG.posterizeLevels)), 2, 24),
    paletteStrength: clamp(Math.round(Number(src.paletteStrength ?? DEFAULT_CONFIG.paletteStrength)), 0, 100),
    customPalette: custom.length >= 2 ? custom.slice(0, 24) : [...DEFAULT_CONFIG.customPalette],

    dither: (['none', 'bayer2', 'bayer4', 'bayer8', 'floyd', 'atkinson', 'noise'] as const).includes(src.dither as DitherMode)
      ? (src.dither as DitherMode)
      : DEFAULT_CONFIG.dither,
    ditherStrength: clamp(Math.round(Number(src.ditherStrength ?? DEFAULT_CONFIG.ditherStrength)), 0, 100),
    seed: clamp(Math.round(Number(src.seed ?? DEFAULT_CONFIG.seed)), 1, 99999),

    brightness: clamp(Math.round(Number(src.brightness ?? DEFAULT_CONFIG.brightness)), -100, 100),
    contrast: clamp(Math.round(Number(src.contrast ?? DEFAULT_CONFIG.contrast)), -100, 100),
    saturation: clamp(Math.round(Number(src.saturation ?? DEFAULT_CONFIG.saturation)), -100, 100),
    hue: clamp(Math.round(Number(src.hue ?? DEFAULT_CONFIG.hue)), -180, 180),
    tintColor: hexOr(src.tintColor, DEFAULT_CONFIG.tintColor),
    tintAmount: clamp(Math.round(Number(src.tintAmount ?? DEFAULT_CONFIG.tintAmount)), 0, 100),

    bevel: clamp(Math.round(Number(src.bevel ?? DEFAULT_CONFIG.bevel)), 0, 100),
    outline: clamp(Math.round(Number(src.outline ?? DEFAULT_CONFIG.outline)), 0, 100),
    chromatic: clamp(Math.round(Number(src.chromatic ?? DEFAULT_CONFIG.chromatic)), 0, 8),
    scanlines: clamp(Math.round(Number(src.scanlines ?? DEFAULT_CONFIG.scanlines)), 0, 100),
    scanlineGap: clamp(Math.round(Number(src.scanlineGap ?? DEFAULT_CONFIG.scanlineGap)), 2, 8),
    glow: clamp(Math.round(Number(src.glow ?? DEFAULT_CONFIG.glow)), 0, 100),
    vignette: clamp(Math.round(Number(src.vignette ?? DEFAULT_CONFIG.vignette)), 0, 100),
    preserveAlpha: src.preserveAlpha !== false,
  };
}

function resolvePaletteRgb(cfg: ShaderConfig): [number, number, number][] | null {
  if (cfg.palette === 'original' || cfg.palette === 'posterize') return null;
  if (cfg.palette === 'custom') return cfg.customPalette.map(parseHex);
  const found = PALETTES.find((p) => p.id === cfg.palette);
  return found ? found.colors.map(parseHex) : null;
}

// Perceptual redmean color distance gives cleaner palette matches than plain Euclidean RGB.
function nearestColor(r: number, g: number, b: number, pal: readonly [number, number, number][]): [number, number, number] {
  let best = pal[0]!;
  let bestD = Infinity;
  for (let i = 0; i < pal.length; i++) {
    const c = pal[i]!;
    const rm = (r + c[0]) * 0.5;
    const dr = r - c[0];
    const dg = g - c[1];
    const db = b - c[2];
    const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

function adjustTone(
  r: number,
  g: number,
  b: number,
  cfg: ShaderConfig,
  tintRgb: [number, number, number],
): [number, number, number] {
  // Brightness & contrast
  const bOff = (cfg.brightness / 100) * 128;
  const cFactor = cfg.contrast >= 0 ? 1 + (cfg.contrast / 100) * 2.2 : 1 + cfg.contrast / 115;
  let nr = (r + bOff - 128) * cFactor + 128;
  let ng = (g + bOff - 128) * cFactor + 128;
  let nb = (b + bOff - 128) * cFactor + 128;

  // Saturation
  if (cfg.saturation !== 0) {
    const luma = 0.299 * nr + 0.587 * ng + 0.114 * nb;
    const sat = 1 + cfg.saturation / 100;
    nr = luma + (nr - luma) * sat;
    ng = luma + (ng - luma) * sat;
    nb = luma + (nb - luma) * sat;
  }

  // Hue rotation (Rodrigues matrix around luminance axis)
  if (cfg.hue !== 0) {
    const rad = (cfg.hue * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const k = 1 / 3;
    const s3 = Math.sqrt(k);
    const m00 = cosA + (1 - cosA) * k;
    const m01 = k * (1 - cosA) - s3 * sinA;
    const m02 = k * (1 - cosA) + s3 * sinA;
    const m10 = k * (1 - cosA) + s3 * sinA;
    const m11 = cosA + k * (1 - cosA);
    const m12 = k * (1 - cosA) - s3 * sinA;
    const m20 = k * (1 - cosA) - s3 * sinA;
    const m21 = k * (1 - cosA) + s3 * sinA;
    const m22 = cosA + k * (1 - cosA);
    const rr = nr * m00 + ng * m01 + nb * m02;
    const gg = nr * m10 + ng * m11 + nb * m12;
    const bb = nr * m20 + ng * m21 + nb * m22;
    nr = rr;
    ng = gg;
    nb = bb;
  }

  // Brand color tint
  if (cfg.tintAmount > 0) {
    const t = cfg.tintAmount / 100;
    nr = nr + (tintRgb[0] - nr) * t;
    ng = ng + (tintRgb[1] - ng) * t;
    nb = nb + (tintRgb[2] - nb) * t;
  }

  return [clamp(nr, 0, 255), clamp(ng, 0, 255), clamp(nb, 0, 255)];
}

export type CellGrid = {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  r: Float32Array;
  g: Float32Array;
  b: Float32Array;
  a: Float32Array;
};

export function sampleAndShadeCells(input: RgbaBuffer, rawCfg: ShaderConfig): CellGrid {
  const cfg = sanitizeConfig(rawCfg);
  const { width: W, height: H, data: src } = input;
  const cellH = Math.max(1, cfg.pixelSize);
  const cellW = Math.max(1, cfg.pixelSize * cfg.pixelRatio);
  const cols = Math.max(1, Math.round(W / cellW));
  const rows = Math.max(1, Math.round(H / cellH));
  const actualCW = W / cols;
  const actualCH = H / rows;
  const N = cols * rows;

  const cr = new Float32Array(N);
  const cg = new Float32Array(N);
  const cb = new Float32Array(N);
  const ca = new Float32Array(N);

  const Q = 5;
  const QB = Q * Q * Q;
  const hist = cfg.sampleMode === 'dominant' ? new Float32Array(QB) : null;

  for (let cy = 0; cy < rows; cy++) {
    const y0 = Math.floor(cy * actualCH);
    const y1 = Math.min(H, Math.max(y0 + 1, Math.floor((cy + 1) * actualCH)));
    for (let cx = 0; cx < cols; cx++) {
      const x0 = Math.floor(cx * actualCW);
      const x1 = Math.min(W, Math.max(x0 + 1, Math.floor((cx + 1) * actualCW)));
      const ci = cy * cols + cx;

      if (cfg.sampleMode === 'center') {
        const mx = Math.min(W - 1, Math.floor((x0 + x1) * 0.5));
        const my = Math.min(H - 1, Math.floor((y0 + y1) * 0.5));
        const idx = (my * W + mx) * 4;
        cr[ci] = src[idx]!;
        cg[ci] = src[idx + 1]!;
        cb[ci] = src[idx + 2]!;
        ca[ci] = cfg.preserveAlpha ? src[idx + 3]! : 255;
      } else if (cfg.sampleMode === 'bright') {
        let bestL = -1;
        let br = 0, bg = 0, bb = 0, aSum = 0, cnt = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const idx = (y * W + x) * 4;
            const a = src[idx + 3]!;
            aSum += a;
            cnt++;
            if (a > 0) {
              const l = (0.299 * src[idx]! + 0.587 * src[idx + 1]! + 0.114 * src[idx + 2]!) * (a / 255);
              if (l > bestL) {
                bestL = l;
                br = src[idx]!;
                bg = src[idx + 1]!;
                bb = src[idx + 2]!;
              }
            }
          }
        }
        cr[ci] = br;
        cg[ci] = bg;
        cb[ci] = bb;
        ca[ci] = cfg.preserveAlpha ? (cnt ? aSum / cnt : 0) : 255;
      } else {
        // average or dominant
        let sr = 0, sg = 0, sb = 0, sa = 0, cnt = 0;
        if (hist) hist.fill(0);
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const idx = (y * W + x) * 4;
            const a = src[idx + 3]!;
            cnt++;
            if (a > 0) {
              const r = src[idx]!;
              const g = src[idx + 1]!;
              const b = src[idx + 2]!;
              sr += r * a;
              sg += g * a;
              sb += b * a;
              sa += a;
              if (hist) {
                const bi = (((r * Q) >> 8) * Q + ((g * Q) >> 8)) * Q + ((b * Q) >> 8);
                hist[bi] = hist[bi]! + a;
              }
            }
          }
        }
        const meanA = cnt ? sa / cnt : 0;
        ca[ci] = cfg.preserveAlpha ? meanA : 255;
        if (sa > 0) {
          let r = sr / sa;
          let g = sg / sa;
          let b = sb / sa;
          if (hist) {
            let bestBi = 0, bestW = -1;
            for (let bi = 0; bi < QB; bi++) {
              if (hist[bi]! > bestW) {
                bestW = hist[bi]!;
                bestBi = bi;
              }
            }
            let dr = 0, dg = 0, db = 0, dw = 0;
            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const idx = (y * W + x) * 4;
                const a = src[idx + 3]!;
                if (a > 0) {
                  const bi = (((src[idx]! * Q) >> 8) * Q + ((src[idx + 1]! * Q) >> 8)) * Q + ((src[idx + 2]! * Q) >> 8);
                  if (bi === bestBi) {
                    dr += src[idx]! * a;
                    dg += src[idx + 1]! * a;
                    db += src[idx + 2]! * a;
                    dw += a;
                  }
                }
              }
            }
            if (dw > 0) {
              r = dr / dw;
              g = dg / dw;
              b = db / dw;
            }
          }
          cr[ci] = r;
          cg[ci] = g;
          cb[ci] = b;
        }
      }
    }
  }

  // Tone adjustments
  const tintRgb = parseHex(cfg.tintColor);
  for (let i = 0; i < N; i++) {
    if (ca[i]! <= 0) continue;
    const [nr, ng, nb] = adjustTone(cr[i]!, cg[i]!, cb[i]!, cfg, tintRgb);
    cr[i] = nr;
    cg[i] = ng;
    cb[i] = nb;
  }

  // Pixel-space edge ink (Sobel gradient)
  if (cfg.outline > 0 && cols > 2 && rows > 2) {
    const luma = new Float32Array(N);
    for (let i = 0; i < N; i++) luma[i] = 0.299 * cr[i]! + 0.587 * cg[i]! + 0.114 * cb[i]!;
    const strength = (cfg.outline / 100) * 1.4;
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const ci = y * cols + x;
        if (ca[ci]! <= 0) continue;
        const tl = luma[(y - 1) * cols + (x - 1)]!;
        const t = luma[(y - 1) * cols + x]!;
        const tr = luma[(y - 1) * cols + (x + 1)]!;
        const l = luma[y * cols + (x - 1)]!;
        const r = luma[y * cols + (x + 1)]!;
        const bl = luma[(y + 1) * cols + (x - 1)]!;
        const b = luma[(y + 1) * cols + x]!;
        const br = luma[(y + 1) * cols + (x + 1)]!;
        const gx = -tl + tr - 2 * l + 2 * r - bl + br;
        const gy = -tl - 2 * t - tr + bl + 2 * b + br;
        const mag = Math.min(1, Math.hypot(gx, gy) / 360);
        if (mag > 0.14) {
          const dark = Math.max(0.08, 1 - mag * strength);
          cr[ci] = cr[ci]! * dark;
          cg[ci] = cg[ci]! * dark;
          cb[ci] = cb[ci]! * dark;
        }
      }
    }
  }

  // Quantization & Dithering
  const palRgb = resolvePaletteRgb(cfg);
  const needsQuant = cfg.palette !== 'original';
  const ditherAmt = cfg.dither === 'none' ? 0 : cfg.ditherStrength / 100;
  const palBlend = cfg.paletteStrength / 100;
  const levels = Math.max(2, cfg.posterizeLevels);
  const step = 255 / (levels - 1);

  const quantize = (r: number, g: number, b: number): [number, number, number] => {
    if (palRgb) return nearestColor(r, g, b, palRgb);
    if (cfg.palette === 'posterize') {
      return [
        Math.round(clamp(r, 0, 255) / step) * step,
        Math.round(clamp(g, 0, 255) / step) * step,
        Math.round(clamp(b, 0, 255) / step) * step,
      ];
    }
    return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255)];
  };

  if (needsQuant || ditherAmt > 0) {
    const isErrDiff = cfg.dither === 'floyd' || cfg.dither === 'atkinson';
    if (isErrDiff) {
      const workR = new Float32Array(cr);
      const workG = new Float32Array(cg);
      const workB = new Float32Array(cb);
      const errScale = ditherAmt;
      const spread = (nx: number, ny: number, er: number, eg: number, eb: number, w: number) => {
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) return;
        const ni = ny * cols + nx;
        if (ca[ni]! <= 0) return;
        workR[ni] = workR[ni]! + er * w * errScale;
        workG[ni] = workG[ni]! + eg * w * errScale;
        workB[ni] = workB[ni]! + eb * w * errScale;
      };
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const ci = y * cols + x;
          if (ca[ci]! <= 0) continue;
          const oldR = clamp(workR[ci]!, 0, 255);
          const oldG = clamp(workG[ci]!, 0, 255);
          const oldB = clamp(workB[ci]!, 0, 255);
          const [qr, qg, qb] = needsQuant
            ? quantize(oldR, oldG, oldB)
            : [Math.round(oldR / 32) * 32, Math.round(oldG / 32) * 32, Math.round(oldB / 32) * 32];
          const er = oldR - qr;
          const eg = oldG - qg;
          const eb = oldB - qb;
          const mix = needsQuant ? palBlend : ditherAmt * 0.5;
          cr[ci] = clamp(cr[ci]! + (qr - cr[ci]!) * mix, 0, 255);
          cg[ci] = clamp(cg[ci]! + (qg - cg[ci]!) * mix, 0, 255);
          cb[ci] = clamp(cb[ci]! + (qb - cb[ci]!) * mix, 0, 255);
          if (cfg.dither === 'floyd') {
            spread(x + 1, y, er, eg, eb, 7 / 16);
            spread(x - 1, y + 1, er, eg, eb, 3 / 16);
            spread(x, y + 1, er, eg, eb, 5 / 16);
            spread(x + 1, y + 1, er, eg, eb, 1 / 16);
          } else {
            // Atkinson diffuses 6/8 of the error for crisp retro highlights
            const f = 1 / 8;
            spread(x + 1, y, er, eg, eb, f);
            spread(x + 2, y, er, eg, eb, f);
            spread(x - 1, y + 1, er, eg, eb, f);
            spread(x, y + 1, er, eg, eb, f);
            spread(x + 1, y + 1, er, eg, eb, f);
            spread(x, y + 2, er, eg, eb, f);
          }
        }
      }
    } else {
      const spreadAmp = (palRgb ? (palRgb.length <= 4 ? 110 : 68) : cfg.palette === 'posterize' ? step : 42) * ditherAmt;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const ci = y * cols + x;
          if (ca[ci]! <= 0) continue;
          let dVal = 0;
          if (cfg.dither === 'bayer2') dVal = BAYER_2[(y & 1) * 2 + (x & 1)]!;
          else if (cfg.dither === 'bayer4') dVal = BAYER_4[(y & 3) * 4 + (x & 3)]!;
          else if (cfg.dither === 'bayer8') dVal = BAYER_8[(y & 7) * 8 + (x & 7)]!;
          else if (cfg.dither === 'noise') dVal = hash2d(x, y, cfg.seed) - 0.5;

          const tr = clamp(cr[ci]! + dVal * spreadAmp, 0, 255);
          const tg = clamp(cg[ci]! + dVal * spreadAmp, 0, 255);
          const tb = clamp(cb[ci]! + dVal * spreadAmp, 0, 255);

          if (needsQuant) {
            const [qr, qg, qb] = quantize(tr, tg, tb);
            cr[ci] = cr[ci]! + (qr - cr[ci]!) * palBlend;
            cg[ci] = cg[ci]! + (qg - cg[ci]!) * palBlend;
            cb[ci] = cb[ci]! + (qb - cb[ci]!) * palBlend;
          } else {
            cr[ci] = tr;
            cg[ci] = tg;
            cb[ci] = tb;
          }
        }
      }
    }
  }

  return { cols, rows, cellW: actualCW, cellH: actualCH, r: cr, g: cg, b: cb, a: ca };
}

export function applyPixelShader(input: RgbaBuffer, rawCfg: ShaderConfig): RgbaBuffer {
  const cfg = sanitizeConfig(rawCfg);
  const { width: W, height: H } = input;
  const grid = sampleAndShadeCells(input, cfg);
  const { cols, rows, cellW, cellH, r: cr, g: cg, b: cb, a: ca } = grid;

  const out = new Uint8ClampedArray(W * H * 4);
  const gapRgb = parseHex(cfg.gapColor);
  const halfGap = cfg.gap * 0.5;
  const bevelAmt = (cfg.bevel / 100) * 58;

  for (let y = 0; y < H; y++) {
    const cy = Math.min(rows - 1, Math.floor(y / cellH));
    const y0 = cy * cellH;
    const ly = y - y0;
    const ny = (ly + 0.5) / cellH; // 0..1 inside cell

    for (let x = 0; x < W; x++) {
      const cx = Math.min(cols - 1, Math.floor(x / cellW));
      const x0 = cx * cellW;
      const lx = x - x0;
      const nx = (lx + 0.5) / cellW;
      const ci = cy * cols + cx;
      const idx = (y * W + x) * 4;

      const alpha = ca[ci]!;
      let inside = true;
      if (halfGap > 0) {
        if (lx < halfGap || lx >= cellW - halfGap || ly < halfGap || ly >= cellH - halfGap) inside = false;
      }

      if (inside && cfg.pixelShape !== 'square') {
        const innerW = Math.max(1, cellW - cfg.gap);
        const innerH = Math.max(1, cellH - cfg.gap);
        const ux = ((lx - halfGap + 0.5) / innerW) * 2 - 1; // -1..1
        const uy = ((ly - halfGap + 0.5) / innerH) * 2 - 1;
        if (cfg.pixelShape === 'circle') {
          if (ux * ux + uy * uy > 1) inside = false;
        } else if (cfg.pixelShape === 'diamond') {
          if (Math.abs(ux) + Math.abs(uy) > 1) inside = false;
        } else if (cfg.pixelShape === 'rounded') {
          const ax = Math.max(0, Math.abs(ux) - 0.58);
          const ay = Math.max(0, Math.abs(uy) - 0.58);
          if (ax * ax + ay * ay > 0.42 * 0.42) inside = false;
        }
      }

      if (!inside || alpha <= 1) {
        if (cfg.gapTransparent || alpha <= 1) {
          out[idx] = 0;
          out[idx + 1] = 0;
          out[idx + 2] = 0;
          out[idx + 3] = 0;
        } else {
          out[idx] = gapRgb[0];
          out[idx + 1] = gapRgb[1];
          out[idx + 2] = gapRgb[2];
          out[idx + 3] = Math.round(alpha);
        }
        continue;
      }

      let pr = cr[ci]!;
      let pg = cg[ci]!;
      let pb = cb[ci]!;

      if (bevelAmt > 0) {
        const isTopLeft = nx < 0.18 || ny < 0.18;
        const isBotRight = nx > 0.82 || ny > 0.82;
        if (isTopLeft && !isBotRight) {
          pr += bevelAmt;
          pg += bevelAmt;
          pb += bevelAmt;
        } else if (isBotRight && !isTopLeft) {
          pr -= bevelAmt;
          pg -= bevelAmt;
          pb -= bevelAmt;
        }
      }

      out[idx] = clamp(Math.round(pr), 0, 255);
      out[idx + 1] = clamp(Math.round(pg), 0, 255);
      out[idx + 2] = clamp(Math.round(pb), 0, 255);
      out[idx + 3] = clamp(Math.round(alpha), 0, 255);
    }
  }

  // Chromatic aberration (RGB horizontal pixel offset)
  if (cfg.chromatic > 0) {
    const copy = new Uint8ClampedArray(out);
    const shift = cfg.chromatic;
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        const i = (row + x) * 4;
        const rx = clamp(x - shift, 0, W - 1);
        const bx = clamp(x + shift, 0, W - 1);
        out[i] = copy[(row + rx) * 4]!;
        out[i + 2] = copy[(row + bx) * 4 + 2]!;
      }
    }
  }

  // Bloom / Glow (fast separable box blur on bright highlights)
  if (cfg.glow > 0) {
    const strength = (cfg.glow / 100) * 0.85;
    const rad = Math.max(2, Math.min(10, Math.round(cfg.pixelSize * 0.45)));
    const brightR = new Float32Array(W * H);
    const brightG = new Float32Array(W * H);
    const brightB = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const p = i * 4;
      const a = out[p + 3]! / 255;
      const l = (0.299 * out[p]! + 0.587 * out[p + 1]! + 0.114 * out[p + 2]!) * a;
      if (l > 125) {
        const k = (l - 125) / 130;
        brightR[i] = out[p]! * k;
        brightG[i] = out[p + 1]! * k;
        brightB[i] = out[p + 2]! * k;
      }
    }
    const tmpR = new Float32Array(W * H);
    const tmpG = new Float32Array(W * H);
    const tmpB = new Float32Array(W * H);
    const win = rad * 2 + 1;
    // Horizontal pass
    for (let y = 0; y < H; y++) {
      const row = y * W;
      let sr = 0, sg = 0, sb = 0;
      for (let dx = -rad; dx <= rad; dx++) {
        const sx = clamp(dx, 0, W - 1);
        sr += brightR[row + sx]!;
        sg += brightG[row + sx]!;
        sb += brightB[row + sx]!;
      }
      for (let x = 0; x < W; x++) {
        tmpR[row + x] = sr / win;
        tmpG[row + x] = sg / win;
        tmpB[row + x] = sb / win;
        const removeX = clamp(x - rad, 0, W - 1);
        const addX = clamp(x + rad + 1, 0, W - 1);
        sr += brightR[row + addX]! - brightR[row + removeX]!;
        sg += brightG[row + addX]! - brightG[row + removeX]!;
        sb += brightB[row + addX]! - brightB[row + removeX]!;
      }
    }
    // Vertical pass + additive screen blend
    for (let x = 0; x < W; x++) {
      let sr = 0, sg = 0, sb = 0;
      for (let dy = -rad; dy <= rad; dy++) {
        const sy = clamp(dy, 0, H - 1);
        sr += tmpR[sy * W + x]!;
        sg += tmpG[sy * W + x]!;
        sb += tmpB[sy * W + x]!;
      }
      for (let y = 0; y < H; y++) {
        const p = (y * W + x) * 4;
        if (out[p + 3]! > 0) {
          const gr = (sr / win) * strength;
          const gg = (sg / win) * strength;
          const gb = (sb / win) * strength;
          out[p] = clamp(Math.round(out[p]! + gr * (1 - out[p]! / 320)), 0, 255);
          out[p + 1] = clamp(Math.round(out[p + 1]! + gg * (1 - out[p + 1]! / 320)), 0, 255);
          out[p + 2] = clamp(Math.round(out[p + 2]! + gb * (1 - out[p + 2]! / 320)), 0, 255);
        }
        const removeY = clamp(y - rad, 0, H - 1);
        const addY = clamp(y + rad + 1, 0, H - 1);
        sr += tmpR[addY * W + x]! - tmpR[removeY * W + x]!;
        sg += tmpG[addY * W + x]! - tmpG[removeY * W + x]!;
        sb += tmpB[addY * W + x]! - tmpB[removeY * W + x]!;
      }
    }
  }

  // Scanlines & Vignette
  if (cfg.scanlines > 0 || cfg.vignette > 0) {
    const scanDark = 1 - (cfg.scanlines / 100) * 0.62;
    const scanPeriod = Math.max(2, cfg.scanlineGap);
    const vigAmt = (cfg.vignette / 100) * 0.78;
    const invW = 2 / W;
    const invH = 2 / H;
    for (let y = 0; y < H; y++) {
      const isScan = cfg.scanlines > 0 && (y % scanPeriod) === 0;
      const dy = y * invH - 1;
      const dy2 = dy * dy;
      for (let x = 0; x < W; x++) {
        const p = (y * W + x) * 4;
        if (out[p + 3]! === 0) continue;
        let mul = isScan ? scanDark : 1;
        if (vigAmt > 0) {
          const dx = x * invW - 1;
          const dist2 = Math.min(1.6, dx * dx + dy2);
          mul *= Math.max(0.18, 1 - dist2 * vigAmt * 0.55);
        }
        if (mul !== 1) {
          out[p] = Math.round(out[p]! * mul);
          out[p + 1] = Math.round(out[p + 1]! * mul);
          out[p + 2] = Math.round(out[p + 2]! * mul);
        }
      }
    }
  }

  return { width: W, height: H, data: out };
}

/**
 * Merges horizontal runs of identical-colored pixel cells into compact rectangles
 * for crisp editable Figma vector pixel layers.
 */
export function buildVectorPixelRects(input: RgbaBuffer, rawCfg: ShaderConfig): VectorPixelRect[] {
  const cfg = sanitizeConfig(rawCfg);
  const grid = sampleAndShadeCells(input, cfg);
  const { cols, rows, cellW, cellH, r, g, b, a } = grid;
  const rects: VectorPixelRect[] = [];
  const gap = cfg.gap;

  for (let y = 0; y < rows; y++) {
    let x = 0;
    while (x < cols) {
      const ci = y * cols + x;
      const op = Math.round((a[ci]! / 255) * 100) / 100;
      if (op <= 0.02) {
        x++;
        continue;
      }
      const hex = toHex(r[ci]!, g[ci]!, b[ci]!);
      let span = 1;
      if (gap === 0) {
        while (x + span < cols) {
          const ni = y * cols + (x + span);
          const nop = Math.round((a[ni]! / 255) * 100) / 100;
          if (nop !== op || toHex(r[ni]!, g[ni]!, b[ni]!) !== hex) break;
          span++;
        }
      }
      const rx = Number((x * cellW + gap * 0.5).toFixed(2));
      const ry = Number((y * cellH + gap * 0.5).toFixed(2));
      const rw = Math.max(0.5, Number((span * cellW - gap).toFixed(2)));
      const rh = Math.max(0.5, Number((cellH - gap).toFixed(2)));
      rects.push({ x: rx, y: ry, w: rw, h: rh, hex, opacity: op });
      x += span;
    }
  }
  return rects;
}
