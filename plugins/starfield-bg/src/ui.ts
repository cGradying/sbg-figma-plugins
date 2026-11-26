import type { SelectionInfo, ToMain, ToUI } from './messages.ts';
import {
  BG_PRESETS,
  DEFAULT_CONFIG,
  SKY_PRESETS,
  generateStarfield,
  renderStarfield,
  sanitizeConfig,
} from './starfield.ts';
import type { StarfieldConfig, StarfieldPlan } from './starfield.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inFigma = parent !== window;
const post = (m: ToMain) => (inFigma ? parent.postMessage({ pluginMessage: m }, '*') : window.dispatchEvent(new CustomEvent('dev-post', { detail: m })));

const st = {
  cfg: { ...DEFAULT_CONFIG } as StarfieldConfig,
  activePreset: 'pixel-banner' as string | null,
  fsel: { kind: 'none' } as SelectionInfo,
  plan: null as StarfieldPlan | null,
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
  const colors = ['#a66bff', '#7c3aed', '#fbcf4f', '#42b1ff', '#ff56e9'];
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
        if (r < edge * 0.25) {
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

function drawPreview() {
  const plan = generateStarfield(st.cfg);
  st.plan = plan;
  const cv = $<HTMLCanvasElement>('cv');
  const maxPrev = 640;
  const scale = Math.min(1, maxPrev / Math.max(plan.width, plan.height));
  const pw = Math.max(1, Math.round(plan.width * scale));
  const ph = Math.max(1, Math.round(plan.height * scale));
  cv.width = pw;
  cv.height = ph;
  const ctx = cv.getContext('2d')!;
  ctx.save();
  ctx.scale(scale, scale);
  renderStarfield(ctx, plan, st.cfg.nebulaPixelated);
  ctx.restore();

  $('meta').innerHTML = `<b>${plan.stars.length}</b> stars · ${plan.flares.length} flares`;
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
  $('v-pixelScale').textContent = `${c.pixelScale} px`;
  $('v-starBrightness').textContent = `${c.starBrightness}%`;
  $('v-dustDensity').textContent = `${c.dustDensity}%`;
  $('v-starDensity').textContent = `${c.starDensity}%`;
  $('v-twinkleCount').textContent = String(c.twinkleCount);
  $('v-colorVariety').textContent = `${c.colorVariety}%`;
  $('v-clusterStrength').textContent = `${c.clusterStrength}%`;
  $('v-clusterAngle').textContent = `${c.clusterAngle}°`;
  $('v-flareCount').textContent = String(c.flareCount);
  $('v-flareSize').textContent = `${c.flareSize} px`;
  $('v-goldRatio').textContent = `${c.goldRatio}%`;
  $('v-cometCount').textContent = String(c.cometCount);
  $('v-skyAngle').textContent = `${c.skyAngle}°`;
  $('v-nebulaIntensity').textContent = `${c.nebulaIntensity}%`;
  $('v-nebulaCount').textContent = String(c.nebulaCount);
  $('v-gridOpacity').textContent = `${c.gridOpacity}%`;
  $('v-gridSize').textContent = `${c.gridSize} px`;
  $('v-vignette').textContent = `${c.vignette}%`;

  $('tag-stars').textContent = `${c.pixelScale} px · ${st.plan?.stars.length ?? 0}`;
  $('tag-flares').textContent = `${c.flareCount} flare${c.flareCount === 1 ? '' : 's'} · ${c.cometCount} comet${c.cometCount === 1 ? '' : 's'}`;
  $('tag-sky').textContent = SKY_PRESETS.find((s) => s.id === c.skyPreset)?.name ?? 'Custom';
  $('tag-canvas').textContent = `${c.width}×${c.height}`;

  for (const b of $('presets').children) b.classList.toggle('on', (b as HTMLElement).dataset.preset === st.activePreset);
  for (const b of $('sky-presets').children) b.classList.toggle('on', (b as HTMLElement).dataset.sky === c.skyPreset);
  for (const b of $('size-presets').children) {
    const el = b as HTMLElement;
    if (el.dataset.w) el.classList.toggle('on', Number(el.dataset.w) === c.width && Number(el.dataset.h) === c.height);
  }
}

function syncInputsFromConfig() {
  const c = st.cfg;
  const set = (id: string, v: string | number) => { $<HTMLInputElement>(id).value = String(v); };
  set('seed', c.seed);
  set('width', c.width);
  set('height', c.height);
  set('pixelScale', c.pixelScale);
  set('starBrightness', c.starBrightness);
  set('dustDensity', c.dustDensity);
  set('starDensity', c.starDensity);
  set('twinkleCount', c.twinkleCount);
  set('colorVariety', c.colorVariety);
  set('clusterStrength', c.clusterStrength);
  set('clusterAngle', c.clusterAngle);
  set('flareCount', c.flareCount);
  set('flareSize', c.flareSize);
  set('goldRatio', c.goldRatio);
  set('cometCount', c.cometCount);
  set('skyStart', c.skyStart);
  set('skyMid', c.skyMid);
  set('skyEnd', c.skyEnd);
  set('skyAngle', c.skyAngle);
  set('nebulaIntensity', c.nebulaIntensity);
  set('nebulaCount', c.nebulaCount);
  set('nebulaColor1', c.nebulaColor1);
  set('nebulaColor2', c.nebulaColor2);
  $<HTMLInputElement>('nebulaPixelated').checked = c.nebulaPixelated;
  set('gridOpacity', c.gridOpacity);
  set('gridSize', c.gridSize);
  set('vignette', c.vignette);
  syncReadouts();
}

function syncSelectionButtons() {
  const hasSel = st.fsel.kind !== 'none';
  ($('btn-fill') as HTMLButtonElement).disabled = !hasSel;
  ($('btn-match-sel') as HTMLButtonElement).disabled = !hasSel;
  $('btn-fill').textContent = st.fsel.kind === 'starfield' ? 'Update frame' : 'Fill selection';
}

function mountPresetBars() {
  $('presets').replaceChildren(
    ...BG_PRESETS.map((p) => {
      const b = document.createElement('button');
      b.className = 'preset';
      b.dataset.preset = p.id;
      b.textContent = p.name;
      b.title = p.tagline;
      b.onclick = () => {
        st.cfg = sanitizeConfig({ ...st.cfg, ...p.patch });
        st.activePreset = p.id;
        syncInputsFromConfig();
        scheduleRender();
        status(`Preset: ${p.name}`, 'ok');
      };
      return b;
    }),
  );

  $('sky-presets').replaceChildren(
    ...SKY_PRESETS.map((s) => {
      const b = document.createElement('button');
      b.className = 'sky-chip';
      b.dataset.sky = s.id;
      b.innerHTML = `<i style="background:linear-gradient(135deg,${s.start},${s.mid},${s.end})"></i><span>${s.name}</span>`;
      b.onclick = () => {
        st.cfg = sanitizeConfig({
          ...st.cfg,
          skyPreset: s.id,
          skyStart: s.start,
          skyMid: s.mid,
          skyEnd: s.end,
          nebulaColor1: s.nebula1,
          nebulaColor2: s.nebula2,
        });
        st.activePreset = null;
        syncInputsFromConfig();
        scheduleRender();
      };
      return b;
    }),
  );
}

async function renderFullPng(): Promise<Uint8Array> {
  const plan = generateStarfield(st.cfg);
  const c = document.createElement('canvas');
  c.width = plan.width;
  c.height = plan.height;
  const ctx = c.getContext('2d')!;
  renderStarfield(ctx, plan, st.cfg.nebulaPixelated);
  const blob = await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

function bindControls() {
  const numKeys: (keyof StarfieldConfig)[] = [
    'seed', 'width', 'height', 'pixelScale', 'starBrightness', 'dustDensity', 'starDensity',
    'twinkleCount', 'colorVariety', 'clusterStrength', 'clusterAngle', 'flareCount', 'flareSize',
    'goldRatio', 'cometCount', 'skyAngle', 'nebulaIntensity', 'nebulaCount', 'gridOpacity', 'gridSize', 'vignette',
  ];
  for (const k of numKeys) {
    $(k).oninput = (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      if (!Number.isFinite(val)) return;
      st.cfg = sanitizeConfig({ ...st.cfg, [k]: val });
      if (k !== 'seed' && k !== 'width' && k !== 'height') st.activePreset = null;
      scheduleRender();
    };
  }
  for (const k of ['skyStart', 'skyMid', 'skyEnd'] as const) {
    $(k).oninput = (e) => {
      st.cfg = sanitizeConfig({ ...st.cfg, skyPreset: 'custom', [k]: (e.target as HTMLInputElement).value });
      st.activePreset = null;
      scheduleRender();
    };
  }
  for (const k of ['nebulaColor1', 'nebulaColor2'] as const) {
    $(k).oninput = (e) => {
      st.cfg = sanitizeConfig({ ...st.cfg, [k]: (e.target as HTMLInputElement).value });
      st.activePreset = null;
      scheduleRender();
    };
  }
  $('nebulaPixelated').onchange = (e) => {
    st.cfg = sanitizeConfig({ ...st.cfg, nebulaPixelated: (e.target as HTMLInputElement).checked });
    st.activePreset = null;
    scheduleRender();
  };

  $('btn-roll').onclick = () => {
    const nextSeed = Math.floor(Math.random() * 99999) + 1;
    st.cfg = sanitizeConfig({ ...st.cfg, seed: nextSeed });
    syncInputsFromConfig();
    scheduleRender();
    status(`Rolled starfield seed #${nextSeed}`);
  };

  for (const b of $('size-presets').children) {
    const el = b as HTMLElement;
    if (el.dataset.w) {
      el.onclick = () => {
        st.cfg = sanitizeConfig({ ...st.cfg, width: Number(el.dataset.w), height: Number(el.dataset.h) });
        syncInputsFromConfig();
        scheduleRender();
      };
    }
  }
  $('btn-match-sel').onclick = () => {
    if (st.fsel.kind === 'none') return;
    st.cfg = sanitizeConfig({ ...st.cfg, width: st.fsel.target.w, height: st.fsel.target.h });
    syncInputsFromConfig();
    scheduleRender();
    status(`Matched size ${st.cfg.width}×${st.cfg.height}`);
  };

  $('btn-place').onclick = async () => {
    try {
      status('Rendering cosmic starfield…');
      const png = await renderFullPng();
      post({ type: 'place-raster', png, config: st.cfg, mode: 'new' });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-fill').onclick = async () => {
    if (st.fsel.kind === 'none') return;
    try {
      status('Updating Figma layer…');
      const png = await renderFullPng();
      post({
        type: 'place-raster',
        png,
        config: st.cfg,
        mode: st.fsel.kind === 'starfield' ? 'update' : 'fill',
        targetId: st.fsel.target.id,
      });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-layered').onclick = () => {
    try {
      status('Generating editable vector starfield…');
      const plan = generateStarfield(st.cfg);
      post({
        type: 'place-layered',
        plan,
        config: st.cfg,
        mode: st.fsel.kind === 'starfield' ? 'update' : 'new',
        ...(st.fsel.kind === 'starfield' ? { targetId: st.fsel.target.id } : {}),
      });
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };

  $('btn-download').onclick = async () => {
    try {
      status('Exporting PNG…');
      const png = await renderFullPng();
      const copy = new Uint8Array(png.byteLength);
      copy.set(png);
      const url = URL.createObjectURL(new Blob([copy], { type: 'image/png' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `sbg-starfield-${st.cfg.width}x${st.cfg.height}-seed${st.cfg.seed}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('Downloaded starfield PNG', 'ok');
    } catch (e) {
      status(e instanceof Error ? e.message : String(e), 'err');
    }
  };
}

function onIncoming(m: ToUI) {
  if (m.type === 'init') {
    if (m.draft) {
      try {
        st.cfg = sanitizeConfig(JSON.parse(m.draft) as Partial<StarfieldConfig>);
        st.activePreset = null;
      } catch {
        /* ignore stale draft */
      }
    }
    syncInputsFromConfig();
    scheduleRender();
  } else if (m.type === 'selection') {
    st.fsel = m.info;
    if (m.info.kind === 'starfield') {
      try {
        st.cfg = sanitizeConfig(JSON.parse(m.info.config) as Partial<StarfieldConfig>);
        st.activePreset = null;
        syncInputsFromConfig();
        scheduleRender();
        status(`Loaded "${m.info.target.name}" (seed #${st.cfg.seed})`);
      } catch {
        /* ignore */
      }
    } else if (m.info.kind === 'target') {
      status(`Selected "${m.info.target.name}" (${m.info.target.w}×${m.info.target.h})`);
    }
    syncSelectionButtons();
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

mountPresetBars();
bindControls();
syncInputsFromConfig();
syncSelectionButtons();
fadeBand($<HTMLCanvasElement>('fade'));
scheduleRender();
post({ type: 'ready' });
