import type { ToMain, ToUI } from '../src/messages.ts';

const out = document.getElementById('figma')!;
const toUI = (d: ToUI) => window.dispatchEvent(new CustomEvent('dev-incoming', { detail: d }));

const sample = document.createElement('canvas');
sample.width = 540;
sample.height = 540;
{
  const c = sample.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 540, 540);
  g.addColorStop(0, '#0f0624');
  g.addColorStop(0.5, '#5b21b6');
  g.addColorStop(1, '#ec4899');
  c.fillStyle = g;
  c.fillRect(0, 0, 540, 540);
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(270, 210, 95, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#18102a';
  c.fillRect(140, 325, 260, 215);
}

async function samplePng(): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((r) => sample.toBlob((b) => r(b!), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

window.addEventListener('dev-post', async (e) => {
  const m = (e as CustomEvent<ToMain>).detail;
  try {
    if (m.type === 'ready') {
      toUI({ type: 'init' });
    } else if (m.type === 'request-selection-image') {
      const png = await samplePng();
      toUI({ type: 'source-image', id: m.targetId, name: 'Simulated Portrait', width: 1080, height: 1080, png });
    } else if (m.type === 'place-image') {
      const copy = new Uint8Array(m.png.byteLength);
      copy.set(m.png);
      const url = URL.createObjectURL(new Blob([copy], { type: 'image/png' }));
      out.innerHTML = `<p class="cap">Placed image (${m.width}×${m.height}, simulated Figma output)</p><div class="paper"><img src="${url}" alt="Rendered pixel shader"></div>`;
      toUI({ type: 'done', message: `Placed ${m.name || 'Pixel Shader'} (${m.width}×${m.height})` });
    } else if (m.type === 'place-vector') {
      const bg = m.bgHex ? `<rect width="${m.width}" height="${m.height}" fill="${m.bgHex}"/>` : '';
      const rects = m.rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.hex}" fill-opacity="${r.opacity}"/>`).join('');
      out.innerHTML = `<p class="cap">Vector pixels (${m.rects.length} rects, simulated Figma output)</p><div class="paper"><svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}" viewBox="0 0 ${m.width} ${m.height}">${bg}${rects}</svg></div>`;
      toUI({ type: 'done', message: `Placed ${m.rects.length} vector pixels` });
    }
  } catch (err) {
    toUI({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
});

document.getElementById('sim-photo')!.onclick = () => {
  toUI({ type: 'selection', info: { kind: 'target', target: { id: 'photo-1', name: 'Simulated Portrait', w: 1080, h: 1080 } } });
};
document.getElementById('sim-none')!.onclick = () => {
  toUI({ type: 'selection', info: { kind: 'none' } });
};
