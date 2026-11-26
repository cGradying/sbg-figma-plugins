import type { SelectionInfo, ToMain, ToUI } from './messages.ts';
import {
  DEFAULT_CONFIG,
  PALETTES,
  PRESETS,
  applyPixelShader,
  buildVectorPixelRects,
  sanitizeConfig,
} from './shader.ts';
import type { DitherMode, PaletteId, PixelShape, RgbaBuffer, SampleMode, ShaderConfig } from './shader.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inFigma = parent !== window;
const post = (m: ToMain) => (inFigma ? parent.postMessage({ pluginMessage: m }, '*') : window.dispatchEvent(new CustomEvent('dev-post', { detail: m })));

const PREVIEW_MAX = 420;
const EXPORT_MAX = 1600;

type LoadedSource = {
  name: string;
  img: HTMLImageElement;
  origW: number;
  origH: number;
  previewBuf: RgbaBuffer;
  previewW: number;
  previewH: number;
};

const st = {
  cfg: { ...DEFAULT_CONFIG } as ShaderConfig,
  activePreset: 'clean' as string | null,
  fsel: { kind: 'none' } as SelectionInfo,
  source: null as LoadedSource | null,
  lastShaded: null as RgbaBuffer | null,
  split: false,
  splitPos: 50,
  peekingOriginal: false,
};

let renderRaf = 0;
let saveTimer = 0;

function status(msg: string, kind: '' | 'ok' | 'err' = '') {
  const el = $('status');
  el.textContent = msg;
  el.className = `status ${kind}`;
}

function fadeBand(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const cell = 14;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#a66bff', '#7c3aed', '#ff56e9', '#42b1ff', '#01e282'];
  let t = 0;
  const frame = () => {
    const w = (canvas.width = canvas.clientWidth);
    const h = (canvas.height = canvas.clientHeight);
    ctx.clearRect(0, 0, w, h);
    for (let x = 0; x * cell < w; x++) {
      for (let y = 0; y * cell < h; y++) {
        const n = Math.sin(x * 12.9898 + y * 78.233 + Math.floor(t / 60) * 3.1) * 43758.5453;
        const r = n - Math.floor(n);
        const edge = x / (w / cell);
        if (r < edge * 0.28) {
          ctx.globalAlpha = 0.25 + 0.75 * edge;
          ctx.fillStyle = colors[Math.floor(r * 100) % colors.length]!;
          ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
        }
      }
    }
    t++;
    if (!reduce) setTimeout(() => requestAnimationFrame(frame), 120);
  };
  frame();
}

function imageToBuffer(img: HTMLImageElement, maxDim: number): { buf: RgbaBuffer; w: number; h: number } {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDim / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const id = ctx.getImageData(0, 0, w, h);
  return { buf: { width: w, height: h, data: id.data }, w, h };
}

function loadImageElement(src: string, name: string) {
  const img = new Image();
  img.onload = () => {
    const { buf, w, h } = imageToBuffer(img, PREVIEW_MAX);
    st.source = {
      name,
      img,
      origW: img.naturalWidth || img.width,
      origH: img.naturalHeight || img.height,
      previewBuf: buf,
      previewW: w,
      previewH: h,
    };
    $('empty').hidden = true;
    scheduleRender();
    syncButtons();
    status(`Loaded ${name} (${st.source.origW}×${st.source.origH})`, 'ok');
  };
  img.onerror = () => status('Could not decode image file.', 'err');
  img.src = src;
}

function loadFile(file: File) {
  if (!file.type.startsWith('image/')) return status('Pick a PNG, JPG, or WebP image.', 'err');
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') loadImageElement(reader.result, file.name.replace(/\.[^.]+$/, ''));
  };
  reader.readAsDataURL(file);
}

function loadSampleImage() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 640;
  const x = c.getContext('2d')!;
  const bg = x.createLinearGradient(0, 0, 640, 640);
  bg.addColorStop(0, '#100728');
  bg.addColorStop(0.5, '#3b1578');
  bg.addColorStop(1, '#c026d3');
  x.fillStyle = bg;
  x.fillRect(0, 0, 640, 640);

  // Glowing sunset orb
  const orb = x.createRadialGradient(320, 250, 20, 320, 250, 175);
  orb.addColorStop(0, '#fff7d6');
  orb.addColorStop(0.45, '#fbcf4f');
  orb.addColorStop(0.78, '#ff56e9');
  orb.addColorStop(1, 'rgba(166,107,255,0)');
  x.fillStyle = orb;
  x.beginPath();
  x.arc(320, 250, 175, 0, Math.PI * 2);
  x.fill();

  // Mountain silhouettes
  x.fillStyle = '#1d103a';
  x.beginPath();
  x.moveTo(0, 470);
  x.lineTo(145, 315);
  x.lineTo(280, 420);
  x.lineTo(445, 275);
  x.lineTo(640, 455);
  x.lineTo(640, 640);
  x.lineTo(0, 640);
  x.closePath();
  x.fill();

  // Foreground cyan highlight ridge
  const ridge = x.createLinearGradient(0, 440, 640, 640);
  ridge.addColorStop(0, '#42b1ff');
  ridge.addColorStop(0.5, '#a66bff');
  ridge.addColorStop(1, '#01e282');
  x.fillStyle = ridge;
  x.beginPath();
  x.moveTo(0, 520);
  x.lineTo(190, 430);
  x.lineTo(380, 505);
  x.lineTo(540, 420);
  x.lineTo(640, 490);
  x.lineTo(640, 640);
  x.lineTo(0, 640);
  x.closePath();
  x.fill();

  // Crisp stars
  x.fillStyle = '#ffffff';
  for (const [sx, sy, sr] of [[88, 92, 3], [160, 145, 2], [510, 110, 4], [555, 190, 2.5], [430, 82, 2], [240, 74, 3]]) {
    x.beginPath();
    x.arc(sx!, sy!, sr!, 0, Math.PI * 2);
    x.fill();
  }
  loadImageElement(c.toDataURL('image/png'), 'SBG Sample Landscape');
}

function previewConfig(): ShaderConfig {
  if (!st.source) return st.cfg;
  const scale = st.source.previewW / st.source.origW;
  return {
    ...st.cfg,
    pixelSize: Math.max(2, Math.round(st.cfg.pixelSize * scale)),
    gap: st.cfg.gap > 0 ? Math.max(1, Math.round(st.cfg.gap * scale)) : 0,
    chromatic: st.cfg.chromatic > 0 ? Math.max(1, Math.round(st.cfg.chromatic * scale)) : 0,
  };
}

function drawPreview() {
  const src = st.source;
  if (!src) return;
  const cv = $<HTMLCanvasElement>('cv');
  const shaded = applyPixelShader(src.previewBuf, previewConfig());
  st.lastShaded = shaded;
  cv.width = shaded.width;
  cv.height = shaded.height;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, cv.width, cv.height);

  if (st.peekingOriginal) {
    ctx.putImageData(new ImageData(new Uint8ClampedArray(src.previewBuf.data), src.previewBuf.width, src.previewBuf.height), 0, 0);
  } else if (st.split) {
    const splitX = Math.round((st.splitPos / 100) * cv.width);
    const origCanvas = document.createElement('canvas');
    origCanvas.width = src.previewBuf.width;
    origCanvas.height = src.previewBuf.height;
    origCanvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(src.previewBuf.data), src.previewBuf.width, src.previewBuf.height), 0, 0);

    const shCanvas = document.createElement('canvas');
    shCanvas.width = shaded.width;
    shCanvas.height = shaded.height;
    shCanvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(shaded.data), shaded.width, shaded.height), 0, 0);

    ctx.drawImage(shCanvas, 0, 0);
    if (splitX > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, cv.height);
      ctx.clip();
      ctx.drawImage(origCanvas, 0, 0);
      ctx.restore();
    }
    ctx.fillStyle = '#a66bff';
    ctx.fillRect(splitX - 1, 0, 2, cv.height);
  } else {
    ctx.putImageData(new ImageData(new Uint8ClampedArray(shaded.data), shaded.width, shaded.height), 0, 0);
  }

  const cols = Math.max(1, Math.round(src.origW / Math.max(1, st.cfg.pixelSize * st.cfg.pixelRatio)));
  const rows = Math.max(1, Math.round(src.origH / Math.max(1, st.cfg.pixelSize)));
  $('meta').innerHTML = `<b>${src.origW}×${src.origH}</b> · ${cols}×${rows} cells`;
}

function scheduleRender() {
  cancelAnimationFrame(renderRaf);
  renderRaf = requestAnimationFrame(() => {
    drawPreview();
    syncReadouts();
  });
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => post({ type: 'save-draft', config: JSON.stringify(st.cfg) }), 500);
}

function syncReadouts() {
  const c = st.cfg;
  $('v-pixelSize').textContent = `${c.pixelSize} px`;
  $('v-pixelRatio').textContent = `${c.pixelRatio.toFixed(1)}×`;
  $('v-gap').textContent = `${c.gap} px`;
  $('v-posterizeLevels').textContent = String(c.posterizeLevels);
  $('v-paletteStrength').textContent = `${c.paletteStrength}%`;
  $('v-ditherStrength').textContent = `${c.ditherStrength}%`;
  $('v-brightness').textContent = c.brightness > 0 ? `+${c.brightness}` : String(c.brightness);
  $('v-contrast').textContent = c.contrast > 0 ? `+${c.contrast}` : String(c.contrast);
  $('v-saturation').textContent = c.saturation > 0 ? `+${c.saturation}` : String(c.saturation);
  $('v-hue').textContent = `${c.hue > 0 ? '+' : ''}${c.hue}°`;
  $('v-tintAmount').textContent = `${c.tintAmount}%`;
  $('v-bevel').textContent = `${c.bevel}%`;
  $('v-outline').textContent = `${c.outline}%`;
  $('v-chromatic').textContent = `${c.chromatic} px`;
  $('v-scanlines').textContent = `${c.scanlines}%`;
  $('v-scanlineGap').textContent = `${c.scanlineGap} px`;
  $('v-glow').textContent = `${c.glow}%`;
  $('v-vignette').textContent = `${c.vignette}%`;

  $('tag-pixel').textContent = `${c.pixelSize} px · ${c.pixelShape}`;
  const palName =
    c.palette === 'original' ? 'Original'
    : c.palette === 'posterize' ? `Posterize (${c.posterizeLevels})`
    : c.palette === 'custom' ? `Custom (${c.customPalette.length})`
    : PALETTES.find((p) => p.id === c.palette)?.name ?? c.palette;
  $('tag-palette').textContent = palName;
  $('tag-dither').textContent = c.dither === 'none' ? 'None' : `${c.dither} · ${c.ditherStrength}%`;

  const toneActive = c.brightness || c.contrast || c.saturation || c.hue || c.tintAmount;
  $('tag-tone').textContent = toneActive ? 'Adjusted' : 'Neutral';

  const fxCount = [c.bevel, c.outline, c.chromatic, c.scanlines, c.glow, c.vignette].filter((v) => v > 0).length;
  $('tag-fx').textContent = fxCount ? `${fxCount} active` : 'Off';

  $('posterize-wrap').hidden = c.palette !== 'posterize';
  $('pal-strength-wrap').hidden = c.palette === 'original';
  $('pal-preview-wrap').hidden = c.palette === 'original' || c.palette === 'posterize';
  $('custom-pal-add').hidden = c.palette !== 'custom';
  $('seed-wrap').hidden = c.dither !== 'noise';

  renderPaletteStrip();
}

function renderPaletteStrip() {
  const c = st.cfg;
  const colors = c.palette === 'custom'
    ? c.customPalette
    : (PALETTES.find((p) => p.id === c.palette)?.colors ?? []);
  const strip = $('pal-strip');
  strip.replaceChildren(
    ...colors.map((hex, idx) => {
      const btn = document.createElement('button');
      btn.className = `pal-chip${c.palette === 'custom' ? ' editable' : ''}`;
      btn.style.background = hex;
      btn.title = c.palette === 'custom' ? `${hex} (click to remove)` : hex;
      if (c.palette === 'custom') {
        btn.onclick = () => {
          if (st.cfg.customPalette.length <= 2) return status('Keep at least 2 colors in a custom palette.', 'err');
          st.cfg = { ...st.cfg, customPalette: st.cfg.customPalette.filter((_, i) => i !== idx) };
          st.activePreset = null;
          syncPresets();
          scheduleRender();
        };
      }
      return btn;
    }),
  );
}

function syncInputsFromConfig() {
  const c = st.cfg;
  const setVal = (id: string, v: string | number) => {
    const el = $<HTMLInputElement | HTMLSelectElement>(id);
    el.value = String(v);
  };
  setVal('pixelSize', c.pixelSize);
  setVal('pixelRatio', c.pixelRatio);
  setVal('gap', c.gap);
  setVal('gapColor', c.gapColor);
  $<HTMLInputElement>('gapTransparent').checked = c.gapTransparent;
  $<HTMLInputElement>('preserveAlpha').checked = c.preserveAlpha;
  setVal('palette', c.palette);
  setVal('posterizeLevels', c.posterizeLevels);
  setVal('paletteStrength', c.paletteStrength);
  setVal('dither', c.dither);
  setVal('ditherStrength', c.ditherStrength);
  setVal('seed', c.seed);
  setVal('brightness', c.brightness);
  setVal('contrast', c.contrast);
  setVal('saturation', c.saturation);
  setVal('hue', c.hue);
  setVal('tintColor', c.tintColor);
  setVal('tintAmount', c.tintAmount);
  setVal('bevel', c.bevel);
  setVal('outline', c.outline);
  setVal('chromatic', c.chromatic);
  setVal('scanlines', c.scanlines);
  setVal('scanlineGap', c.scanlineGap);
  setVal('glow', c.glow);
  setVal('vignette', c.vignette);

  for (const b of $('sampleMode').children) b.classList.toggle('on', (b as HTMLElement).dataset.v === c.sampleMode);
  for (const b of $('pixelShape').children) b.classList.toggle('on', (b as HTMLElement).dataset.v === c.pixelShape);
  syncReadouts();
  syncPresets();
}

function syncPresets() {
  for (const b of $('presets').children) {
    b.classList.toggle('on', (b as HTMLElement).dataset.preset === st.activePreset);
  }
}

function syncButtons() {
  const hasImg = st.source !== null;
  const hasSel = st.fsel.kind !== 'none';
  ($('btn-place') as HTMLButtonElement).disabled = !hasImg;
  ($('btn-apply') as HTMLButtonElement).disabled = !hasImg || !hasSel;
  ($('btn-vector') as HTMLButtonElement).disabled = !hasImg;
  ($('btn-download') as HTMLButtonElement).disabled = !hasImg;
  ($('btn-from-sel') as HTMLButtonElement).disabled = !hasSel;
  $('btn-apply').textContent = st.fsel.kind === 'shader' ? 'Update layer' : 'Apply to selection';
}

function renderPresetsBar() {
  const wrap = $('presets');
  wrap.replaceChildren(
    ...PRESETS.map((p) => {
      const b = document.createElement('button');
      b.className = 'preset';
      b.dataset.preset = p.id;
      b.textContent = p.name;
      b.title = p.tagline;
      b.onclick = () => {
        st.cfg = sanitizeConfig({ ...DEFAULT_CONFIG, ...p.patch, customPalette: st.cfg.customPalette });
        st.activePreset = p.id;
        syncInputsFromConfig();
        scheduleRender();
        status(`Preset: ${p.name}`, 'ok');
      };
      return b;
    }),
  );
  syncPresets();
}

async function renderFullPng(): Promise<{ png: Uint8Array; width: number; height: number }> {
  const src = st.source;
  if (!src) throw new Error('Load or select an image first.');
  const { buf, w, h } = imageToBuffer(src.img, EXPORT_MAX);
  const scale = w / src.origW;
  const scaledCfg: ShaderConfig = {
    ...st.cfg,
    pixelSize: Math.max(2, Math.round(st.cfg.pixelSize * scale)),
    gap: st.cfg.gap > 0 ? Math.max(1, Math.round(st.cfg.gap * scale)) : 0,
    chromatic: st.cfg.chromatic > 0 ? Math.max(1, Math.round(st.cfg.chromatic * scale)) : 0,
  };
  const shaded = applyPixelShader(buf, scaledCfg);
  const c = document.createElement('canvas');
  c.width = shaded.width;
  c.height = shaded.height;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(shaded.data), shaded.width, shaded.height), 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'));
  return { png: new Uint8Array(await blob.arrayBuffer()), width: src.origW, height: src.origH };
}

function bindControls() {
  const rangeKeys: (keyof ShaderConfig)[] = [
    'pixelSize', 'pixelRatio', 'gap', 'posterizeLevels', 'paletteStrength',
    'ditherStrength', 'seed', 'brightness', 'contrast', 'saturation', 'hue',
    'tintAmount', 'bevel', 'outline', 'chromatic', 'scanlines', 'scanlineGap', 'glow', 'vignette',
  ];
  for (const k of rangeKeys) {
    $(k).oninput = (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      st.cfg = sanitizeConfig({ ...st.cfg, [k]: val });
      st.activePreset = null;
      syncPresets();
      scheduleRender();
    };
  }
  for (const k of ['gapColor', 'tintColor'] as const) {
    $(k).oninput = (e) => {
      st.cfg = sanitizeConfig({ ...st.cfg, [k]: (e.target as HTMLInputElement).value });
      st.activePreset = null;
      syncPresets();
      scheduleRender();
    };
  }
  $('gapTransparent').onchange = (e) => {
    st.cfg = sanitizeConfig({ ...st.cfg, gapTransparent: (e.target as HTMLInputElement).checked });
    st.activePreset = null;
    syncPresets();
    scheduleRender();
  };
  $('preserveAlpha').onchange = (e) => {
    st.cfg = sanitizeConfig({ ...st.cfg, preserveAlpha: (e.target as HTMLInputElement).checked });
    st.activePreset = null;
    syncPresets();
    scheduleRender();
  };
  $('palette').onchange = (e) => {
    st.cfg = sanitizeConfig({ ...st.cfg, palette: (e.target as HTMLSelectElement).value as PaletteId });
    st.activePreset = null;
    syncPresets();
    scheduleRender();
  };
  $('dither').onchange = (e) => {
    st.cfg = sanitizeConfig({ ...st.cfg, dither: (e.target as HTMLSelectElement).value as DitherMode });
    st.activePreset = null;
    syncPresets();
    scheduleRender();
  };
  for (const b of $('sampleMode').children) {
    (b as HTMLElement).onclick = () => {
      st.cfg = sanitizeConfig({ ...st.cfg, sampleMode: (b as HTMLElement).dataset.v as SampleMode });
      st.activePreset = null;
      syncInputsFromConfig();
      scheduleRender();
    };
  }
  for (const b of $('pixelShape').children) {
    (b as HTMLElement).onclick = () => {
      st.cfg = sanitizeConfig({ ...st.cfg, pixelShape: (b as HTMLElement).dataset.v as PixelShape });
      st.activePreset = null;
      syncInputsFromConfig();
      scheduleRender();
    };
  }
  for (const b of $('tint-chips').children) {
    (b as HTMLElement).onclick = () => {
      const hex = (b as HTMLElement).dataset.c!;
      st.cfg = sanitizeConfig({ ...st.cfg, tintColor: hex, tintAmount: st.cfg.tintAmount || 35 });
      st.activePreset = null;
      syncInputsFromConfig();
      scheduleRender();
    };
  }
  $('custom-pal-add-btn').onclick = () => {
    const hex = $<HTMLInputElement>('custom-pal-color').value.toLowerCase();
    if (st.cfg.customPalette.length >= 24) return status('Custom palette max is 24 colors.', 'err');
    st.cfg = sanitizeConfig({ ...st.cfg, customPalette: [...st.cfg.customPalette, hex] });
    st.activePreset = null;
    syncInputsFromConfig();
    scheduleRender();
  };
  $('roll-seed').onclick = () => {
    const next = Math.floor(Math.random() * 9999) + 1;
    st.cfg = sanitizeConfig({ ...st.cfg, seed: next });
    syncInputsFromConfig();
    scheduleRender();
  };

  // File upload + drag & drop
  const onFile = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) loadFile(file);
    (e.target as HTMLInputElement).value = '';
  };
  $('file-in').onchange = onFile;
  $('file-in-2').onchange = onFile;
  $('btn-sample').onclick = () => loadSampleImage();

  const dz = $('dropzone');
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
  dz.ondragleave = () => dz.classList.remove('over');
  dz.ondrop = (e) => {
    e.preventDefault();
    dz.classList.remove('over');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadFile(file);
  };

  // Split compare & peek original
  $('btn-split').onclick = () => {
    st.split = !st.split;
    $('btn-split').classList.toggle('on', st.split);
    $('split-row').hidden = !st.split;
    drawPreview();
  };
  $('split-pos').oninput = (e) => {
    st.splitPos = Number((e.target as HTMLInputElement).value);
    drawPreview();
  };
  const cv = $<HTMLCanvasElement>('cv');
  cv.onpointerdown = (e) => {
    if (!st.source) return;
    if (st.split) {
      const r = cv.getBoundingClientRect();
      st.splitPos = Math.min(100, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * 100)));
      $<HTMLInputElement>('split-pos').value = String(st.splitPos);
      drawPreview();
    } else {
      st.peekingOriginal = true;
      drawPreview();
    }
  };
  cv.onpointermove = (e) => {
    if (!st.split || e.buttons !== 1 || !st.source) return;
    const r = cv.getBoundingClientRect();
    st.splitPos = Math.min(100, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * 100)));
    $<HTMLInputElement>('split-pos').value = String(st.splitPos);
    drawPreview();
  };
  const endPeek = () => {
    if (st.peekingOriginal) {
      st.peekingOriginal = false;
      drawPreview();
    }
  };
  cv.onpointerup = endPeek;
  cv.onpointerleave = endPeek;

  $('btn-reset').onclick = () => {
    st.cfg = { ...DEFAULT_CONFIG };
    st.activePreset = 'clean';
    syncInputsFromConfig();
    scheduleRender();
    status('Reset shader settings');
  };

  $('btn-from-sel').onclick = () => {
    if (st.fsel.kind === 'none') return;
    status('Pulling image from Figma selection…');
    post({ type: 'request-selection-image', targetId: st.fsel.target.id, maxDim: EXPORT_MAX });
  };

  $('btn-place').onclick = async () => {
    try {
      status('Rendering shader…');
      const { png, width, height } = await renderFullPng();
      post({
        type: 'place-image',
        png,
        width,
        height,
        config: st.cfg,
        mode: 'new',
        ...(st.source ? { name: `${st.source.name} (Pixelated)` } : {}),
      });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-apply').onclick = async () => {
    if (st.fsel.kind === 'none') return;
    try {
      status('Applying shader to Figma layer…');
      const { png, width, height } = await renderFullPng();
      post({
        type: 'place-image',
        png,
        width,
        height,
        config: st.cfg,
        mode: st.fsel.kind === 'shader' ? 'update' : 'replace',
        targetId: st.fsel.target.id,
        ...(st.source ? { name: `${st.source.name} (Pixelated)` } : {}),
      });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-vector').onclick = () => {
    const src = st.source;
    if (!src) return;
    try {
      const cols = Math.max(1, Math.round(src.origW / Math.max(1, st.cfg.pixelSize * st.cfg.pixelRatio)));
      const rows = Math.max(1, Math.round(src.origH / Math.max(1, st.cfg.pixelSize)));
      if (cols * rows > 10000) {
        return status(`Too dense for vectors (${cols}×${rows}). Increase Pixel size above ${Math.ceil(Math.sqrt((src.origW * src.origH) / 9000))}px.`, 'err');
      }
      const { buf, w } = imageToBuffer(src.img, Math.min(EXPORT_MAX, Math.max(src.origW, src.origH)));
      const scale = w / src.origW;
      const rects = buildVectorPixelRects(buf, {
        ...st.cfg,
        pixelSize: Math.max(2, Math.round(st.cfg.pixelSize * scale)),
        gap: st.cfg.gap > 0 ? Math.max(1, Math.round(st.cfg.gap * scale)) : 0,
      }).map((r) => ({
        ...r,
        x: Number((r.x / scale).toFixed(2)),
        y: Number((r.y / scale).toFixed(2)),
        w: Number((r.w / scale).toFixed(2)),
        h: Number((r.h / scale).toFixed(2)),
      }));
      if (rects.length > 6500) {
        return status(`Vector output has ${rects.length} rectangles (max 6500). Increase Pixel size or pick a palette.`, 'err');
      }
      status(`Building ${rects.length} vector pixels…`);
      post({
        type: 'place-vector',
        width: src.origW,
        height: src.origH,
        bgHex: st.cfg.gap > 0 && !st.cfg.gapTransparent ? st.cfg.gapColor : null,
        rects,
        config: st.cfg,
        ...(st.fsel.kind !== 'none' ? { targetId: st.fsel.target.id } : {}),
        name: `${src.name} (Vector Pixels)`,
      });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-download').onclick = async () => {
    try {
      status('Exporting PNG…');
      const { png } = await renderFullPng();
      const copy = new Uint8Array(png.byteLength);
      copy.set(png);
      const url = URL.createObjectURL(new Blob([copy], { type: 'image/png' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(st.source?.name || 'pixel-shader').replace(/[^\w-]+/g, '-').toLowerCase()}-pixelated.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('Downloaded pixelated PNG', 'ok');
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };
}

let blobUrl: string | undefined;

function onIncoming(m: ToUI) {
  if (m.type === 'init') {
    if (m.draft) {
      try {
        st.cfg = sanitizeConfig(JSON.parse(m.draft) as Partial<ShaderConfig>);
        st.activePreset = null;
      } catch {
        /* ignore stale draft */
      }
    }
    syncInputsFromConfig();
  } else if (m.type === 'selection') {
    st.fsel = m.info;
    if (m.info.kind === 'shader') {
      try {
        st.cfg = sanitizeConfig(JSON.parse(m.info.config) as Partial<ShaderConfig>);
        st.activePreset = null;
        syncInputsFromConfig();
        if (st.source) scheduleRender();
        status(`Selected Pixel Shader layer "${m.info.target.name}"`);
      } catch {
        /* ignore */
      }
    } else if (m.info.kind === 'target') {
      status(`Selected "${m.info.target.name}" (${m.info.target.w}×${m.info.target.h}) — click From selection to load`);
    }
    syncButtons();
  } else if (m.type === 'source-image') {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    if (!m.png) return status('Selected layer could not be exported as an image.', 'err');
    const copy = new Uint8Array(m.png.byteLength);
    copy.set(m.png);
    blobUrl = URL.createObjectURL(new Blob([copy], { type: 'image/png' }));
    loadImageElement(blobUrl, m.name);
  } else if (m.type === 'done') {
    status(m.message, 'ok');
  } else if (m.type === 'error') {
    status(m.message, 'err');
  }
}

window.onmessage = (e) => {
  const m = (e.data as { pluginMessage?: ToUI })?.pluginMessage;
  if (m) onIncoming(m);
};
window.addEventListener('dev-incoming', (e) => onIncoming((e as CustomEvent<ToUI>).detail));

renderPresetsBar();
bindControls();
syncInputsFromConfig();
syncButtons();
fadeBand($<HTMLCanvasElement>('fade'));
post({ type: 'ready' });
