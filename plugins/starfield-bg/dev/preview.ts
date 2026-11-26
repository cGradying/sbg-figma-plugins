import type { ToMain, ToUI } from '../src/messages.ts';
import { starfieldToSvg } from '../src/starfield.ts';

const out = document.getElementById('figma')!;
const toUI = (d: ToUI) => window.dispatchEvent(new CustomEvent('dev-incoming', { detail: d }));

window.addEventListener('dev-post', (e) => {
  const m = (e as CustomEvent<ToMain>).detail;
  try {
    if (m.type === 'ready') {
      toUI({ type: 'init' });
    } else if (m.type === 'place-raster') {
      const copy = new Uint8Array(m.png.byteLength);
      copy.set(m.png);
      const url = URL.createObjectURL(new Blob([copy], { type: 'image/png' }));
      out.innerHTML = `<p class="cap">Raster background (${m.config.width}×${m.config.height}, seed #${m.config.seed}, simulated Figma output)</p><div class="paper"><img src="${url}" alt="Generated starfield"></div>`;
      toUI({ type: 'done', message: `Placed Cosmic Starfield #${m.config.seed}` });
    } else if (m.type === 'place-layered') {
      out.innerHTML = `<p class="cap">Layered vector frame (${m.plan.stars.length} stars, ${m.plan.flares.length} flares, simulated Figma output)</p><div class="paper">${starfieldToSvg(m.plan)}</div>`;
      toUI({ type: 'done', message: `Created layered Cosmic Starfield #${m.config.seed}` });
    }
  } catch (err) {
    toUI({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
});

document.getElementById('sim-banner')!.onclick = () => {
  toUI({ type: 'selection', info: { kind: 'target', target: { id: 'f1', name: 'Pixel Banner Frame', w: 1280, h: 286 } } });
};
document.getElementById('sim-square')!.onclick = () => {
  toUI({ type: 'selection', info: { kind: 'target', target: { id: 'f2', name: 'Square Post', w: 1080, h: 1080 } } });
};
document.getElementById('sim-none')!.onclick = () => {
  toUI({ type: 'selection', info: { kind: 'none' } });
};
