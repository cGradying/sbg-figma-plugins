import type { SelectionInfo, ToMain, ToUI } from './messages.ts';
import { fourPointFlareSvgPath } from './starfield.ts';
import type { PixelStar, StarfieldConfig, StarfieldPlan } from './starfield.ts';

const DATA_KEY = 'starfield-bg.config';
const SCALE: Constraints = { horizontal: 'SCALE', vertical: 'SCALE' };

figma.showUI(__html__, { width: 430, height: 760, title: 'Cosmic Starfield', themeColors: false });

const send = (m: ToUI) => figma.ui.postMessage(m);

const rgb = (hex: string): RGB => ({
  r: parseInt(hex.slice(1, 3), 16) / 255,
  g: parseInt(hex.slice(3, 5), 16) / 255,
  b: parseInt(hex.slice(5, 7), 16) / 255,
});

function saveConfig(node: SceneNode, config: StarfieldConfig) {
  node.setPluginData(DATA_KEY, JSON.stringify(config));
}

function loadConfig(node: SceneNode): string | undefined {
  const raw = node.getPluginData(DATA_KEY);
  return raw || undefined;
}

const info = (n: SceneNode) => ({ id: n.id, name: n.name, w: Math.round(n.width), h: Math.round(n.height) });

function selectionInfo(): SelectionInfo {
  const [n, extra] = figma.currentPage.selection;
  if (!n || extra) return { kind: 'none' };
  const config = loadConfig(n);
  return config ? { kind: 'starfield', target: info(n), config } : { kind: 'target', target: info(n) };
}

async function nodeById(id: string | undefined): Promise<SceneNode> {
  const n = id ? await figma.getNodeByIdAsync(id) : null;
  if (!n || !('width' in n) || n.removed) throw new Error('The selected layer is gone. Select it again.');
  return n as SceneNode;
}

function reveal(node: SceneNode) {
  figma.currentPage.selection = [node];
  figma.viewport.scrollAndZoomIntoView([node]);
}

function linearGradientTransform(angleDeg: number): Transform {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    [c, s, 0.5 - 0.5 * c - 0.5 * s],
    [-s, c, 0.5 + 0.5 * s - 0.5 * c],
  ];
}

async function onPlaceRaster(m: Extract<ToMain, { type: 'place-raster' }>) {
  const image = figma.createImage(m.png);
  const fill: ImagePaint = { type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' };

  if ((m.mode === 'fill' || m.mode === 'update') && m.targetId) {
    const target = await nodeById(m.targetId);
    if ('fills' in target && target.type !== 'SECTION') {
      (target as GeometryMixin).fills = [fill];
      saveConfig(target, m.config);
      reveal(target);
      return send({ type: 'done', message: `Applied Cosmic Starfield (seed #${m.config.seed}) to ${target.name}` });
    }
  }

  const frame = figma.createFrame();
  frame.name = `Cosmic Starfield #${m.config.seed}`;
  frame.resize(m.config.width, m.config.height);
  frame.clipsContent = true;
  frame.fills = [fill];
  frame.exportSettings = [
    { format: 'PNG', suffix: '', constraint: { type: 'SCALE', value: 1 }, contentsOnly: true },
    { format: 'PNG', suffix: '@2x', constraint: { type: 'SCALE', value: 2 }, contentsOnly: true },
  ];
  figma.currentPage.appendChild(frame);
  frame.x = Math.round(figma.viewport.center.x - m.config.width / 2);
  frame.y = Math.round(figma.viewport.center.y - m.config.height / 2);
  saveConfig(frame, m.config);
  reveal(frame);
  send({ type: 'done', message: `Placed ${frame.name} (${m.config.width}×${m.config.height})` });
}

function rectPath(x: number, y: number, w: number, h: number): string {
  return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
}

function buildStarBuckets(stars: readonly PixelStar[]): { hex: string; opacity: number; paths: string[] }[] {
  const buckets = new Map<string, { hex: string; opacity: number; paths: string[] }>();
  const add = (hex: string, alpha: number, x: number, y: number, size: number) => {
    const qAlpha = Math.max(0.15, Math.min(1, Math.round(alpha * 5) / 5));
    const key = `${hex}|${qAlpha}`;
    let b = buckets.get(key);
    if (!b) {
      b = { hex, opacity: qAlpha, paths: [] };
      buckets.set(key, b);
    }
    b.paths.push(rectPath(x, y, size, size));
  };

  for (const s of stars) {
    if (s.kind === 'cross') {
      add(s.hex, s.alpha, s.x, s.y, s.size);
      const arm = s.alpha * 0.48;
      add(s.hex, arm, s.x - s.size, s.y, s.size);
      add(s.hex, arm, s.x + s.size, s.y, s.size);
      add(s.hex, arm, s.x, s.y - s.size, s.size);
      add(s.hex, arm, s.x, s.y + s.size, s.size);
    } else {
      add(s.hex, s.alpha, s.x, s.y, s.size);
    }
  }
  return [...buckets.values()];
}

function drawLayered(frame: FrameNode, plan: StarfieldPlan, config: StarfieldConfig) {
  for (const c of [...frame.children]) c.remove();
  frame.resize(plan.width, plan.height);
  frame.clipsContent = true;
  frame.fills = [
    {
      type: 'GRADIENT_LINEAR',
      gradientStops: [
        { position: 0, color: { ...rgb(plan.sky.start), a: 1 } },
        { position: 0.5, color: { ...rgb(plan.sky.mid), a: 1 } },
        { position: 1, color: { ...rgb(plan.sky.end), a: 1 } },
      ],
      gradientTransform: linearGradientTransform(plan.sky.angle),
    },
  ];
  frame.exportSettings = [
    { format: 'PNG', suffix: '@2x', constraint: { type: 'SCALE', value: 2 }, contentsOnly: true },
    { format: 'SVG', suffix: '', contentsOnly: true },
  ];

  // 1. Nebula clouds
  if (plan.nebulas.length > 0) {
    const nebNodes: SceneNode[] = [];
    for (let i = 0; i < plan.nebulas.length; i++) {
      const n = plan.nebulas[i]!;
      const el = figma.createEllipse();
      el.name = `Nebula ${i + 1}`;
      el.resize(Math.max(2, n.rx * 2), Math.max(2, n.ry * 2));
      el.x = n.x - n.rx;
      el.y = n.y - n.ry;
      el.blendMode = 'SCREEN';
      const c = rgb(n.color);
      el.fills = [
        {
          type: 'GRADIENT_RADIAL',
          gradientStops: [
            { position: 0, color: { ...c, a: n.alpha } },
            { position: 0.55, color: { ...c, a: n.alpha * 0.35 } },
            { position: 1, color: { ...c, a: 0 } },
          ],
          gradientTransform: [
            [1, 0, 0],
            [0, 1, 0],
          ],
        },
      ];
      el.constraints = SCALE;
      frame.appendChild(el);
      nebNodes.push(el);
    }
    figma.group(nebNodes, frame).name = 'Nebula';
  }

  // 2. Optional grid lines
  if (plan.grid && plan.grid.opacity > 0) {
    const segs: string[] = [];
    for (let x = plan.grid.size; x < plan.width; x += plan.grid.size) segs.push(`M ${x} 0 V ${plan.height}`);
    for (let y = plan.grid.size; y < plan.height; y += plan.grid.size) segs.push(`M 0 ${y} H ${plan.width}`);
    if (segs.length > 0) {
      const g = figma.createVector();
      g.name = 'Pixel Grid';
      g.vectorPaths = [{ windingRule: 'NONZERO', data: segs.join(' ') }];
      g.fills = [];
      g.strokes = [{ type: 'SOLID', color: rgb('#e9d5ff'), opacity: plan.grid.opacity }];
      g.strokeWeight = 1;
      g.constraints = SCALE;
      frame.appendChild(g);
    }
  }

  // 3. Pixel stars grouped by color & brightness bucket
  const starNodes: SceneNode[] = [];
  for (const b of buildStarBuckets(plan.stars)) {
    const v = figma.createVector();
    v.name = `Stars ${b.hex} (${Math.round(b.opacity * 100)}%)`;
    v.vectorPaths = [{ windingRule: 'NONZERO', data: b.paths.join(' ') }];
    v.fills = [{ type: 'SOLID', color: rgb(b.hex), opacity: b.opacity }];
    v.strokes = [];
    v.constraints = SCALE;
    frame.appendChild(v);
    starNodes.push(v);
  }
  if (starNodes.length > 0) figma.group(starNodes, frame).name = 'Pixel Stars';

  // 4. Comets
  if (plan.comets.length > 0) {
    const cometNodes: SceneNode[] = [];
    for (let i = 0; i < plan.comets.length; i++) {
      const c = plan.comets[i]!;
      const v = figma.createVector();
      v.name = `Comet ${i + 1}`;
      v.vectorPaths = [{ windingRule: 'NONZERO', data: `M ${c.x0} ${c.y0} L ${c.x1} ${c.y1}` }];
      v.fills = [];
      v.strokes = [{ type: 'SOLID', color: rgb('#fde68a'), opacity: c.alpha }];
      v.strokeWeight = Math.max(1.5, c.headR * 1.15);
      v.strokeCap = 'ROUND';
      v.blendMode = 'SCREEN';
      v.constraints = SCALE;
      frame.appendChild(v);
      cometNodes.push(v);
    }
    figma.group(cometNodes, frame).name = 'Comets';
  }

  // 5. Hero 4-point flares
  if (plan.flares.length > 0) {
    const flareNodes: SceneNode[] = [];
    for (let i = 0; i < plan.flares.length; i++) {
      const f = plan.flares[i]!;
      const halo = figma.createEllipse();
      const hr = Math.max(4, f.r * 0.56);
      halo.name = `Flare Halo ${i + 1}`;
      halo.resize(hr * 2, hr * 2);
      halo.x = f.x - hr;
      halo.y = f.y - hr;
      halo.blendMode = 'SCREEN';
      const hc = rgb(f.haloColor);
      halo.fills = [
        {
          type: 'GRADIENT_RADIAL',
          gradientStops: [
            { position: 0, color: { r: 1, g: 1, b: 1, a: f.alpha } },
            { position: 0.35, color: { ...hc, a: f.alpha * 0.65 } },
            { position: 1, color: { ...hc, a: 0 } },
          ],
          gradientTransform: [
            [1, 0, 0],
            [0, 1, 0],
          ],
        },
      ];
      halo.constraints = SCALE;
      frame.appendChild(halo);
      flareNodes.push(halo);

      const star = figma.createVector();
      star.name = `Flare Star ${i + 1}`;
      star.vectorPaths = [{ windingRule: 'NONZERO', data: fourPointFlareSvgPath(f.r) }];
      star.x = f.x - f.r;
      star.y = f.y - f.r * 1.12;
      star.fills = [{ type: 'SOLID', color: rgb(f.color), opacity: f.alpha }];
      star.strokes = [];
      star.blendMode = 'SCREEN';
      star.constraints = SCALE;
      frame.appendChild(star);
      flareNodes.push(star);
    }
    figma.group(flareNodes, frame).name = 'Hero Flares';
  }

  saveConfig(frame, config);
}

async function onPlaceLayered(m: Extract<ToMain, { type: 'place-layered' }>) {
  let frame: FrameNode;
  if (m.mode === 'update' && m.targetId) {
    const n = await nodeById(m.targetId);
    if (n.type !== 'FRAME') throw new Error('Select a Cosmic Starfield frame to update.');
    frame = n;
  } else {
    frame = figma.createFrame();
    frame.name = `Cosmic Starfield #${m.config.seed}`;
    figma.currentPage.appendChild(frame);
    frame.x = Math.round(figma.viewport.center.x - m.plan.width / 2);
    frame.y = Math.round(figma.viewport.center.y - m.plan.height / 2);
  }
  drawLayered(frame, m.plan, m.config);
  reveal(frame);
  send({ type: 'done', message: `Created layered ${frame.name} (${m.plan.stars.length} stars, ${m.plan.flares.length} flares)` });
}

const guard = (fn: () => Promise<void>) =>
  fn().catch((e: unknown) => send({ type: 'error', message: e instanceof Error ? e.message : String(e) }));

figma.ui.onmessage = (m: ToMain) =>
  guard(async () => {
    switch (m.type) {
      case 'ready': {
        const draft = (await figma.clientStorage.getAsync('starfield-bg.draft')) as string | undefined;
        send({ type: 'init', ...(typeof draft === 'string' ? { draft } : {}) });
        send({ type: 'selection', info: selectionInfo() });
        return;
      }
      case 'place-raster':
        return onPlaceRaster(m);
      case 'place-layered':
        return onPlaceLayered(m);
      case 'save-draft':
        return figma.clientStorage.setAsync('starfield-bg.draft', m.config);
      case 'notify':
        figma.notify(m.message);
        return;
    }
  });

figma.on('selectionchange', () => {
  send({ type: 'selection', info: selectionInfo() });
});
