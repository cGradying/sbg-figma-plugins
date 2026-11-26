export type SkyPresetId = 'sbg-void' | 'sbg-nebula' | 'dusk' | 'midnight' | 'royal-rift' | 'obsidian' | 'custom';

export type StarfieldConfig = {
  width: number;
  height: number;
  seed: number;

  skyPreset: SkyPresetId;
  skyStart: string;
  skyMid: string;
  skyEnd: string;
  skyAngle: number;           // degrees 0..360

  pixelScale: number;         // 1..6 px per pixel-star unit
  dustDensity: number;        // 0..100 (micro pixel stardust like sbg-cosmic-stars.png)
  starDensity: number;        // 0..100 (crisp bright pixel stars)
  twinkleCount: number;       // 0..60 (pixel-art plus/cross stars)
  clusterStrength: number;    // 0..100 (Milky Way / nebula band clustering)
  clusterAngle: number;       // -90..90 degrees
  starBrightness: number;     // 20..100%
  colorVariety: number;       // 0..100 (0 = pure white, 100 = rich lavender/gold/cyan mix)

  flareCount: number;         // 0..12 (pixel-banner 4-point hero flares)
  flareSize: number;          // 8..56 px base radius
  goldRatio: number;          // 0..100% of flares tinted SBG gold (#fde68a / #fbcf4f)

  nebulaIntensity: number;    // 0..100%
  nebulaCount: number;        // 0..8
  nebulaColor1: string;       // primary nebula violet
  nebulaColor2: string;       // secondary nebula pink/gold
  nebulaPixelated: boolean;   // snap nebula clouds to pixel grid

  cometCount: number;         // 0..4 (pixel-banner shooting comets)

  gridOpacity: number;        // 0..40% subtle SBG pixel grid overlay
  gridSize: number;           // 18..96 px cell spacing
  vignette: number;           // 0..80% edge depth vignette
};

export type SkyPreset = {
  id: Exclude<SkyPresetId, 'custom'>;
  name: string;
  start: string;
  mid: string;
  end: string;
  nebula1: string;
  nebula2: string;
};

export const SKY_PRESETS: readonly SkyPreset[] = [
  {
    id: 'sbg-void',
    name: 'SBG Cosmic Void',
    start: '#05020d',
    mid: '#0b041a',
    end: '#120726',
    nebula1: '#6d28d9',
    nebula2: '#9333ea',
  },
  {
    id: 'sbg-nebula',
    name: 'SBG Nebula Night',
    start: '#070215',
    mid: '#13082e',
    end: '#1c0c42',
    nebula1: '#7c3aed',
    nebula2: '#d946ef',
  },
  {
    id: 'dusk',
    name: 'Dusk Horizon',
    start: '#140c1a',
    mid: '#222023',
    end: '#321947',
    nebula1: '#522a6f',
    nebula2: '#f29cb7',
  },
  {
    id: 'midnight',
    name: 'Midnight Cloud',
    start: '#050914',
    mid: '#0d162c',
    end: '#191036',
    nebula1: '#4f46e5',
    nebula2: '#38bdf8',
  },
  {
    id: 'royal-rift',
    name: 'Royal Rift',
    start: '#090318',
    mid: '#210b4c',
    end: '#3a0e6e',
    nebula1: '#a855f7',
    nebula2: '#fbcf4f',
  },
  {
    id: 'obsidian',
    name: 'Deep Obsidian',
    start: '#04020a',
    mid: '#070412',
    end: '#0c071b',
    nebula1: '#4c1d95',
    nebula2: '#7c3aed',
  },
];

export type BackgroundPreset = {
  id: string;
  name: string;
  tagline: string;
  patch: Partial<StarfieldConfig>;
};

export const DEFAULT_CONFIG: StarfieldConfig = {
  width: 1280,
  height: 286,
  seed: 42,

  skyPreset: 'sbg-void',
  skyStart: '#05020d',
  skyMid: '#0b041a',
  skyEnd: '#120726',
  skyAngle: 135,

  pixelScale: 2,
  dustDensity: 65,
  starDensity: 58,
  twinkleCount: 16,
  clusterStrength: 55,
  clusterAngle: -16,
  starBrightness: 92,
  colorVariety: 72,

  flareCount: 3,
  flareSize: 20,
  goldRatio: 40,

  nebulaIntensity: 38,
  nebulaCount: 4,
  nebulaColor1: '#6d28d9',
  nebulaColor2: '#9333ea',
  nebulaPixelated: false,

  cometCount: 1,

  gridOpacity: 0,
  gridSize: 36,
  vignette: 32,
};

export const BG_PRESETS: readonly BackgroundPreset[] = [
  {
    id: 'pixel-banner',
    name: 'Pixel Banner',
    tagline: 'Signature AWS SBG cosmic rift with pixel stars, nebula & gold flare',
    patch: {
      skyPreset: 'sbg-void',
      skyStart: '#05020d',
      skyMid: '#0b041a',
      skyEnd: '#120726',
      pixelScale: 2,
      dustDensity: 68,
      starDensity: 60,
      twinkleCount: 16,
      clusterStrength: 58,
      flareCount: 3,
      flareSize: 20,
      goldRatio: 40,
      nebulaIntensity: 40,
      nebulaCount: 4,
      nebulaColor1: '#6d28d9',
      nebulaColor2: '#9333ea',
      nebulaPixelated: false,
      cometCount: 1,
      gridOpacity: 0,
      vignette: 32,
    },
  },
  {
    id: 'nebula-dense',
    name: 'Star Cloud',
    tagline: 'Dense lavender stardust galaxy band & vivid violet nebula',
    patch: {
      skyPreset: 'sbg-nebula',
      skyStart: '#070215',
      skyMid: '#13082e',
      skyEnd: '#1c0c42',
      pixelScale: 2,
      dustDensity: 90,
      starDensity: 72,
      twinkleCount: 24,
      clusterStrength: 78,
      flareCount: 5,
      flareSize: 24,
      goldRatio: 35,
      nebulaIntensity: 62,
      nebulaCount: 6,
      nebulaColor1: '#7c3aed',
      nebulaColor2: '#d946ef',
      nebulaPixelated: false,
      cometCount: 1,
      gridOpacity: 0,
      vignette: 26,
    },
  },
  {
    id: 'retro-8bit',
    name: '8-Bit Sky',
    tagline: 'Chunky 4px pixel stars, pixelated nebula & crisp cross twinkles',
    patch: {
      skyPreset: 'royal-rift',
      skyStart: '#090318',
      skyMid: '#210b4c',
      skyEnd: '#3a0e6e',
      pixelScale: 4,
      dustDensity: 45,
      starDensity: 54,
      twinkleCount: 22,
      clusterStrength: 45,
      flareCount: 2,
      flareSize: 22,
      goldRatio: 50,
      nebulaIntensity: 45,
      nebulaCount: 4,
      nebulaColor1: '#a855f7',
      nebulaColor2: '#fbcf4f',
      nebulaPixelated: true,
      cometCount: 0,
      gridOpacity: 10,
      gridSize: 36,
      vignette: 22,
    },
  },
  {
    id: 'minimal-void',
    name: 'Calm Void',
    tagline: 'Clean dark backdrop for text overlays with sparse fine stars',
    patch: {
      skyPreset: 'obsidian',
      skyStart: '#04020a',
      skyMid: '#070412',
      skyEnd: '#0c071b',
      pixelScale: 2,
      dustDensity: 34,
      starDensity: 30,
      twinkleCount: 6,
      clusterStrength: 30,
      flareCount: 1,
      flareSize: 16,
      goldRatio: 50,
      nebulaIntensity: 18,
      nebulaCount: 2,
      nebulaColor1: '#4c1d95',
      nebulaColor2: '#7c3aed',
      nebulaPixelated: false,
      cometCount: 0,
      gridOpacity: 8,
      gridSize: 54,
      vignette: 42,
    },
  },
];

export type PixelStar = {
  x: number;
  y: number;
  size: number;
  hex: string;
  alpha: number;
  kind: 'dust' | 'star' | 'cross';
};

export type HeroFlare = {
  x: number;
  y: number;
  r: number;
  color: string;
  haloColor: string;
  alpha: number;
};

export type NebulaCloud = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  color: string;
  alpha: number;
};

export type Comet = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  headR: number;
  alpha: number;
};

export type StarfieldPlan = {
  width: number;
  height: number;
  pixelScale: number;
  sky: { start: string; mid: string; end: string; angle: number };
  nebulas: NebulaCloud[];
  stars: PixelStar[];
  flares: HeroFlare[];
  comets: Comet[];
  grid: { size: number; opacity: number } | null;
  vignette: number;
};

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export function parseHex(hex: string): [number, number, number] {
  const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#000000';
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
}

// Fast deterministic Mulberry32 PRNG
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2d(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number): number {
  return (
    valueNoise(x, y, seed) * 0.55 +
    valueNoise(x * 2.03 + 11.7, y * 2.03 + 7.3, seed + 31) * 0.30 +
    valueNoise(x * 4.1 + 23.1, y * 4.1 + 19.4, seed + 79) * 0.15
  );
}

export function sanitizeConfig(raw: Partial<StarfieldConfig> | null | undefined): StarfieldConfig {
  const src = raw ?? {};
  const hexOr = (v: unknown, fb: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fb);
  const presetId = (['sbg-void', 'sbg-nebula', 'dusk', 'midnight', 'royal-rift', 'obsidian', 'custom'] as const).includes(src.skyPreset as SkyPresetId)
    ? (src.skyPreset as SkyPresetId)
    : DEFAULT_CONFIG.skyPreset;
  const matched = SKY_PRESETS.find((p) => p.id === presetId);
  return {
    width: clamp(Math.round(Number(src.width ?? DEFAULT_CONFIG.width)), 120, 4096),
    height: clamp(Math.round(Number(src.height ?? DEFAULT_CONFIG.height)), 120, 4096),
    seed: clamp(Math.round(Number(src.seed ?? DEFAULT_CONFIG.seed)), 1, 999999),

    skyPreset: presetId,
    skyStart: hexOr(src.skyStart, matched?.start ?? DEFAULT_CONFIG.skyStart),
    skyMid: hexOr(src.skyMid, matched?.mid ?? DEFAULT_CONFIG.skyMid),
    skyEnd: hexOr(src.skyEnd, matched?.end ?? DEFAULT_CONFIG.skyEnd),
    skyAngle: clamp(Math.round(Number(src.skyAngle ?? DEFAULT_CONFIG.skyAngle)), 0, 360),

    pixelScale: clamp(Math.round(Number(src.pixelScale ?? DEFAULT_CONFIG.pixelScale)), 1, 6),
    dustDensity: clamp(Math.round(Number(src.dustDensity ?? DEFAULT_CONFIG.dustDensity)), 0, 100),
    starDensity: clamp(Math.round(Number(src.starDensity ?? DEFAULT_CONFIG.starDensity)), 0, 100),
    twinkleCount: clamp(Math.round(Number(src.twinkleCount ?? DEFAULT_CONFIG.twinkleCount)), 0, 60),
    clusterStrength: clamp(Math.round(Number(src.clusterStrength ?? DEFAULT_CONFIG.clusterStrength)), 0, 100),
    clusterAngle: clamp(Math.round(Number(src.clusterAngle ?? DEFAULT_CONFIG.clusterAngle)), -90, 90),
    starBrightness: clamp(Math.round(Number(src.starBrightness ?? DEFAULT_CONFIG.starBrightness)), 20, 100),
    colorVariety: clamp(Math.round(Number(src.colorVariety ?? DEFAULT_CONFIG.colorVariety)), 0, 100),

    flareCount: clamp(Math.round(Number(src.flareCount ?? DEFAULT_CONFIG.flareCount)), 0, 12),
    flareSize: clamp(Math.round(Number(src.flareSize ?? DEFAULT_CONFIG.flareSize)), 8, 56),
    goldRatio: clamp(Math.round(Number(src.goldRatio ?? DEFAULT_CONFIG.goldRatio)), 0, 100),

    nebulaIntensity: clamp(Math.round(Number(src.nebulaIntensity ?? DEFAULT_CONFIG.nebulaIntensity)), 0, 100),
    nebulaCount: clamp(Math.round(Number(src.nebulaCount ?? DEFAULT_CONFIG.nebulaCount)), 0, 8),
    nebulaColor1: hexOr(src.nebulaColor1, matched?.nebula1 ?? DEFAULT_CONFIG.nebulaColor1),
    nebulaColor2: hexOr(src.nebulaColor2, matched?.nebula2 ?? DEFAULT_CONFIG.nebulaColor2),
    nebulaPixelated: Boolean(src.nebulaPixelated ?? DEFAULT_CONFIG.nebulaPixelated),

    cometCount: clamp(Math.round(Number(src.cometCount ?? DEFAULT_CONFIG.cometCount)), 0, 4),

    gridOpacity: clamp(Math.round(Number(src.gridOpacity ?? DEFAULT_CONFIG.gridOpacity)), 0, 40),
    gridSize: clamp(Math.round(Number(src.gridSize ?? DEFAULT_CONFIG.gridSize)), 18, 96),
    vignette: clamp(Math.round(Number(src.vignette ?? DEFAULT_CONFIG.vignette)), 0, 80),
  };
}

const DUST_COLORS = ['#c4b5fd', '#a78bfa', '#93c5fd', '#ddd6fe', '#e9d5ff', '#b4a5e8', '#e2e8f0'];
const STAR_COLORS = ['#ffffff', '#ffffff', '#f5f0ff', '#ddd6fe', '#c4b5fd', '#fde68a', '#bae6fd', '#f5d0fe'];

function pickStarColor(rng: () => number, palette: readonly string[], variety: number): string {
  if (rng() * 100 > variety) return '#ffffff';
  return palette[Math.floor(rng() * palette.length)]!;
}

/**
 * Generates a deterministic, pixel-snapped cosmic starfield matching the AWS SBG Pixel Banner look.
 */
export function generateStarfield(rawCfg: StarfieldConfig): StarfieldPlan {
  const cfg = sanitizeConfig(rawCfg);
  const { width: W, height: H, pixelScale: ps } = cfg;
  const rng = mulberry32(cfg.seed);
  const area = W * H;
  // Scale counts cleanly with canvas area relative to 1280x286 (~366k px²)
  const areaFactor = clamp(Math.sqrt(area / 366080), 0.45, 2.6);
  const brightMul = cfg.starBrightness / 100;
  const clusterAmt = cfg.clusterStrength / 100;
  const bandRad = (cfg.clusterAngle * Math.PI) / 180;
  const cosB = Math.cos(bandRad);
  const sinB = Math.sin(bandRad);
  const snap = (v: number) => Math.floor(v / ps) * ps;

  // Evaluates natural galaxy band + organic fBm density (0..1)
  const densityAt = (nx: number, ny: number): number => {
    const cx = nx - 0.5;
    const cy = ny - 0.5;
    const rotY = -cx * sinB + cy * cosB;
    const band = Math.exp(-(rotY * rotY) / 0.085);
    const noise = fbm(nx * 4.2, ny * 4.2, cfg.seed + 17);
    return clamp(band * 0.62 + noise * 0.52, 0, 1);
  };

  // 1. Nebula aura clouds
  const nebulas: NebulaCloud[] = [];
  if (cfg.nebulaIntensity > 0 && cfg.nebulaCount > 0) {
    const nBase = (cfg.nebulaIntensity / 100) * 0.34;
    for (let i = 0; i < cfg.nebulaCount; i++) {
      const t = (i + 0.5) / cfg.nebulaCount;
      const nx = clamp(t + (rng() - 0.5) * 0.42, 0.08, 0.92);
      const ny = clamp(0.5 + (nx - 0.5) * Math.tan(bandRad) * 0.35 + (rng() - 0.5) * 0.46, 0.12, 0.88);
      const minDim = Math.min(W, H);
      const rx = minDim * (0.45 + rng() * 0.65);
      const ry = minDim * (0.34 + rng() * 0.52);
      const color = i % 2 === 0 ? cfg.nebulaColor1 : cfg.nebulaColor2;
      nebulas.push({
        x: Math.round(nx * W),
        y: Math.round(ny * H),
        rx: Math.round(rx),
        ry: Math.round(ry),
        color,
        alpha: Number((nBase * (0.65 + rng() * 0.55)).toFixed(3)),
      });
    }
  }

  // 2. Pixel stars: micro dust + medium/bright stars + pixel crosses
  const stars: PixelStar[] = [];
  const usedCells = new Set<number>();
  const gridCols = Math.max(1, Math.ceil(W / ps));

  const tryAddStar = (x: number, y: number, size: number, hex: string, alpha: number, kind: PixelStar['kind']) => {
    const sx = clamp(snap(x), 0, Math.max(0, W - size));
    const sy = clamp(snap(y), 0, Math.max(0, H - size));
    const key = Math.floor(sy / ps) * gridCols + Math.floor(sx / ps);
    if (usedCells.has(key)) return false;
    usedCells.add(key);
    stars.push({ x: sx, y: sy, size, hex, alpha: Number(clamp(alpha * brightMul, 0.06, 1).toFixed(3)), kind });
    return true;
  };

  // Micro pixel stardust (like sbg-cosmic-stars.png lavender-white cosmic dust)
  const dustTarget = Math.round((cfg.dustDensity / 100) * 1450 * areaFactor);
  let attempts = 0;
  let dustAdded = 0;
  while (dustAdded < dustTarget && attempts < dustTarget * 4) {
    attempts++;
    const nx = rng();
    const ny = rng();
    if (clusterAmt > 0) {
      const d = densityAt(nx, ny);
      if (rng() > (1 - clusterAmt) + clusterAmt * (0.22 + d * 0.95)) continue;
    }
    const hex = pickStarColor(rng, DUST_COLORS, Math.min(100, cfg.colorVariety + 18));
    const alpha = 0.14 + Math.pow(rng(), 1.6) * 0.44;
    if (tryAddStar(nx * W, ny * H, ps, hex, alpha, 'dust')) dustAdded++;
  }

  // Crisp medium & bright pixel stars (1x and occasional 2x pixel blocks)
  const starTarget = Math.round((cfg.starDensity / 100) * 340 * areaFactor);
  attempts = 0;
  let starsAdded = 0;
  while (starsAdded < starTarget && attempts < starTarget * 4) {
    attempts++;
    const nx = rng();
    const ny = rng();
    if (clusterAmt > 0) {
      const d = densityAt(nx, ny);
      if (rng() > (1 - clusterAmt * 0.7) + clusterAmt * 0.7 * (0.35 + d * 0.85)) continue;
    }
    const isBig = rng() < 0.18;
    const hex = pickStarColor(rng, STAR_COLORS, cfg.colorVariety);
    const alpha = isBig ? 0.72 + rng() * 0.28 : 0.48 + rng() * 0.48;
    if (tryAddStar(nx * W, ny * H, isBig ? ps * 2 : ps, hex, alpha, 'star')) starsAdded++;
  }

  // Crisp pixel-art plus/cross twinkles (3x3 pixel blocks)
  const twinkleTarget = Math.round(cfg.twinkleCount * clamp(areaFactor, 0.7, 1.8));
  for (let i = 0; i < twinkleTarget; i++) {
    const nx = 0.03 + rng() * 0.94;
    const ny = 0.05 + rng() * 0.90;
    const isGold = rng() * 100 < cfg.goldRatio * 0.65;
    const hex = isGold ? '#fde68a' : pickStarColor(rng, ['#ffffff', '#f5f0ff', '#e9d5ff', '#bae6fd'], cfg.colorVariety);
    tryAddStar(nx * W, ny * H, ps, hex, 0.75 + rng() * 0.25, 'cross');
  }

  // 3. Hero 4-point flares (exact pixel-banner signature flares, spaced cleanly)
  const flares: HeroFlare[] = [];
  const minSpacing = Math.min(W, H) * 0.22;
  for (let i = 0; i < cfg.flareCount; i++) {
    let fx = W * (0.1 + rng() * 0.8);
    let fy = H * (0.14 + rng() * 0.72);
    for (let retry = 0; retry < 12; retry++) {
      const cx = W * (0.08 + rng() * 0.84);
      const cy = H * (0.12 + rng() * 0.76);
      if (flares.every((f) => Math.hypot(f.x - cx, f.y - cy) >= minSpacing)) {
        fx = cx;
        fy = cy;
        break;
      }
    }
    const isGold = i > 0 ? rng() * 100 < cfg.goldRatio : cfg.goldRatio >= 85;
    const r = Math.round(cfg.flareSize * (i === 0 ? 1.05 : 0.48 + rng() * 0.62));
    flares.push({
      x: Math.round(fx),
      y: Math.round(fy),
      r: Math.max(6, r),
      color: isGold ? '#fde68a' : '#ffffff',
      haloColor: isGold ? '#fbcf4f' : '#e9d5ff',
      alpha: Number(clamp((0.84 + rng() * 0.14) * brightMul, 0.25, 1).toFixed(3)),
    });
  }

  // 4. Shooting comets (matching drawCosmicComet in pixel-banner-maker)
  const comets: Comet[] = [];
  for (let i = 0; i < cfg.cometCount; i++) {
    const x0 = Math.round(W * (0.2 + rng() * 0.72));
    const y0 = Math.round(H * (0.1 + rng() * 0.55));
    const len = Math.round(Math.min(W, H) * (0.16 + rng() * 0.16));
    const angle = 2.45 + (rng() - 0.5) * 0.28; // diagonal streak matching pixel banner
    comets.push({
      x0,
      y0,
      x1: Math.round(x0 + Math.cos(angle) * len),
      y1: Math.round(y0 + Math.sin(angle) * len),
      headR: Number((1.8 + rng() * 1.1).toFixed(2)),
      alpha: Number(clamp((0.76 + rng() * 0.2) * brightMul, 0.2, 1).toFixed(3)),
    });
  }

  return {
    width: W,
    height: H,
    pixelScale: ps,
    sky: { start: cfg.skyStart, mid: cfg.skyMid, end: cfg.skyEnd, angle: cfg.skyAngle },
    nebulas,
    stars,
    flares,
    comets,
    grid: cfg.gridOpacity > 0 ? { size: cfg.gridSize, opacity: cfg.gridOpacity / 100 } : null,
    vignette: cfg.vignette / 100,
  };
}

/**
 * Exact 4-point cosmic flare from AWS SBG pixel-banner-maker.
 */
function drawFourPointFlare(
  x: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  col: string,
  alpha: number,
  haloCol: string,
) {
  x.save();
  x.globalAlpha = alpha;
  const gl = x.createRadialGradient(cx, cy, 0, cx, cy, r * 0.56);
  gl.addColorStop(0, '#ffffff');
  gl.addColorStop(0.3, rgba(haloCol, 0.68));
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gl;
  x.beginPath();
  x.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
  x.fill();

  const arm = (rx: number, ry: number, lw: number) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(cx - rx, cy);
    x.quadraticCurveTo(cx, cy - lw, cx + rx, cy);
    x.quadraticCurveTo(cx, cy + lw, cx - rx, cy);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(cx, cy - ry);
    x.quadraticCurveTo(cx - lw, cy, cx, cy + ry);
    x.quadraticCurveTo(cx + lw, cy, cx, cy - ry);
    x.closePath();
    x.fill();
  };
  arm(r, r * 1.12, Math.max(1.2, r * 0.065));
  x.translate(cx, cy);
  x.rotate(0.45);
  x.translate(-cx, -cy);
  arm(r * 0.34, r * 0.34, Math.max(0.8, r * 0.035));
  x.restore();
}

function drawCosmicComet(ctx: CanvasRenderingContext2D, c: Comet) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = c.alpha;
  const tail = ctx.createLinearGradient(c.x0, c.y0, c.x1, c.y1);
  tail.addColorStop(0, '#ffffff');
  tail.addColorStop(0.28, '#fde68a');
  tail.addColorStop(0.62, 'rgba(168,85,247,0.45)');
  tail.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.strokeStyle = tail;
  ctx.lineWidth = Math.max(1.5, c.headR * 1.15);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c.x0, c.y0);
  ctx.lineTo(c.x1, c.y1);
  ctx.stroke();

  drawFourPointFlare(ctx, c.x0, c.y0, c.headR * 3.1, '#ffffff', 0.95, '#fde68a');
  ctx.restore();
}

export function renderStarfield(ctx: CanvasRenderingContext2D, plan: StarfieldPlan, nebulaPixelated = false) {
  const { width: W, height: H, pixelScale: ps } = plan;
  ctx.save();

  // 1. Deep space gradient sky
  const rad = ((plan.sky.angle - 90) * Math.PI) / 180;
  const dx = Math.cos(rad) * W * 0.5;
  const dy = Math.sin(rad) * H * 0.5;
  const skyG = ctx.createLinearGradient(W * 0.5 - dx, H * 0.5 - dy, W * 0.5 + dx, H * 0.5 + dy);
  skyG.addColorStop(0, plan.sky.start);
  skyG.addColorStop(0.5, plan.sky.mid);
  skyG.addColorStop(1, plan.sky.end);
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, W, H);

  // 2. Nebula glow clouds (smooth or pixel-stepped)
  if (plan.nebulas.length > 0) {
    if (nebulaPixelated && typeof document !== 'undefined') {
      const step = Math.max(4, ps * 3);
      const nw = Math.max(8, Math.ceil(W / step));
      const nh = Math.max(8, Math.ceil(H / step));
      const off = document.createElement('canvas');
      off.width = nw;
      off.height = nh;
      const octx = off.getContext('2d')!;
      octx.globalCompositeOperation = 'screen';
      for (const n of plan.nebulas) {
        const cx = (n.x / W) * nw;
        const cy = (n.y / H) * nh;
        const radPx = Math.max(2, (Math.max(n.rx, n.ry) / Math.max(W, H)) * Math.max(nw, nh));
        const g = octx.createRadialGradient(cx, cy, 0, cx, cy, radPx);
        g.addColorStop(0, rgba(n.color, n.alpha));
        g.addColorStop(0.55, rgba(n.color, n.alpha * 0.38));
        g.addColorStop(1, rgba(n.color, 0));
        octx.fillStyle = g;
        octx.fillRect(0, 0, nw, nh);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, W, H);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const n of plan.nebulas) {
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.scale(1, n.ry / Math.max(1, n.rx));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, n.rx);
        g.addColorStop(0, rgba(n.color, n.alpha));
        g.addColorStop(0.52, rgba(n.color, n.alpha * 0.42));
        g.addColorStop(1, rgba(n.color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(-n.rx, -n.rx, n.rx * 2, n.rx * 2);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // 3. Optional subtle SBG pixel grid
  if (plan.grid && plan.grid.opacity > 0) {
    ctx.save();
    ctx.strokeStyle = rgba('#e9d5ff', plan.grid.opacity);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = plan.grid.size; x < W; x += plan.grid.size) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (let y = plan.grid.size; y < H; y += plan.grid.size) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 4. Pixel-snapped stars (dust, bright stars, pixel crosses)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const s of plan.stars) {
    if (s.kind === 'cross') {
      ctx.fillStyle = s.hex;
      ctx.globalAlpha = s.alpha;
      ctx.fillRect(s.x, s.y, s.size, s.size);
      ctx.globalAlpha = s.alpha * 0.48;
      ctx.fillRect(s.x - s.size, s.y, s.size, s.size);
      ctx.fillRect(s.x + s.size, s.y, s.size, s.size);
      ctx.fillRect(s.x, s.y - s.size, s.size, s.size);
      ctx.fillRect(s.x, s.y + s.size, s.size, s.size);
    } else {
      ctx.fillStyle = s.hex;
      ctx.globalAlpha = s.alpha;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  }
  ctx.restore();

  // 5. Shooting comets
  for (const comet of plan.comets) {
    drawCosmicComet(ctx, comet);
  }

  // 6. Hero 4-point flares
  for (const f of plan.flares) {
    drawFourPointFlare(ctx, f.x, f.y, f.r, f.color, f.alpha, f.haloColor);
  }

  // 7. Edge depth vignette
  if (plan.vignette > 0) {
    const outerR = Math.hypot(W * 0.5, H * 0.5);
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, outerR * 0.32, W * 0.5, H * 0.5, outerR);
    vig.addColorStop(0, 'rgba(5,2,13,0)');
    vig.addColorStop(1, `rgba(5,2,13,${(plan.vignette * 0.82).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

/**
 * Builds an SVG 4-point star path centered at (0,0) for Figma vector flares.
 */
export function fourPointFlareSvgPath(r: number): string {
  const rx = r;
  const ry = r * 1.12;
  const lw = Math.max(1.2, r * 0.08);
  const f = (n: number) => Number(n.toFixed(2));
  return [
    `M ${f(-rx)} 0`,
    `Q ${f(-lw)} ${f(-lw)} 0 ${f(-ry)}`,
    `Q ${f(lw)} ${f(-lw)} ${f(rx)} 0`,
    `Q ${f(lw)} ${f(lw)} 0 ${f(ry)}`,
    `Q ${f(-lw)} ${f(lw)} ${f(-rx)} 0`,
    'Z',
  ].join(' ');
}

/**
 * Generates an SVG representation of the starfield (used in browser preview for layered mode).
 */
export function starfieldToSvg(plan: StarfieldPlan): string {
  const { width: W, height: H } = plan;
  const rad = ((plan.sky.angle - 90) * Math.PI) / 180;
  const x1 = (50 - Math.cos(rad) * 50).toFixed(1);
  const y1 = (50 - Math.sin(rad) * 50).toFixed(1);
  const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
  const y2 = (50 + Math.sin(rad) * 50).toFixed(1);

  const defs: string[] = [
    `<linearGradient id="sky" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%"><stop offset="0%" stop-color="${plan.sky.start}"/><stop offset="50%" stop-color="${plan.sky.mid}"/><stop offset="100%" stop-color="${plan.sky.end}"/></linearGradient>`,
  ];
  const nebEls = plan.nebulas
    .map((n, i) => {
      defs.push(
        `<radialGradient id="neb${i}"><stop offset="0%" stop-color="${n.color}" stop-opacity="${n.alpha}"/><stop offset="100%" stop-color="${n.color}" stop-opacity="0"/></radialGradient>`,
      );
      return `<ellipse cx="${n.x}" cy="${n.y}" rx="${n.rx}" ry="${n.ry}" fill="url(#neb${i})"/>`;
    })
    .join('');

  const starEls = plan.stars
    .map((s) => {
      if (s.kind === 'cross') {
        const armOp = (s.alpha * 0.48).toFixed(2);
        return (
          `<rect x="${s.x}" y="${s.y}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${s.alpha}"/>` +
          `<rect x="${s.x - s.size}" y="${s.y}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${armOp}"/>` +
          `<rect x="${s.x + s.size}" y="${s.y}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${armOp}"/>` +
          `<rect x="${s.x}" y="${s.y - s.size}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${armOp}"/>` +
          `<rect x="${s.x}" y="${s.y + s.size}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${armOp}"/>`
        );
      }
      return `<rect x="${s.x}" y="${s.y}" width="${s.size}" height="${s.size}" fill="${s.hex}" fill-opacity="${s.alpha}"/>`;
    })
    .join('');

  const flareEls = plan.flares
    .map(
      (f, i) => {
        defs.push(
          `<radialGradient id="fl${i}"><stop offset="0%" stop-color="#ffffff" stop-opacity="${f.alpha}"/><stop offset="40%" stop-color="${f.haloColor}" stop-opacity="${(f.alpha * 0.6).toFixed(2)}"/><stop offset="100%" stop-color="${f.haloColor}" stop-opacity="0"/></radialGradient>`,
        );
        return `<circle cx="${f.x}" cy="${f.y}" r="${(f.r * 0.56).toFixed(1)}" fill="url(#fl${i})"/><path transform="translate(${f.x} ${f.y})" d="${fourPointFlareSvgPath(f.r)}" fill="${f.color}" fill-opacity="${f.alpha}"/>`;
      },
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs.join('')}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>${nebEls}${starEls}${flareEls}</svg>`;
}
