import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BG_PRESETS,
  DEFAULT_CONFIG,
  fourPointFlareSvgPath,
  generateStarfield,
  sanitizeConfig,
  starfieldToSvg,
} from '../src/starfield.ts';

test('same seed produces identical starfields and different seeds differ', () => {
  const a = generateStarfield({ ...DEFAULT_CONFIG, seed: 101 });
  const b = generateStarfield({ ...DEFAULT_CONFIG, seed: 101 });
  const c = generateStarfield({ ...DEFAULT_CONFIG, seed: 202 });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.stars.slice(0, 10), c.stars.slice(0, 10));
});

test('all pixel stars are snapped to pixelScale and within canvas bounds', () => {
  const cfg = { ...DEFAULT_CONFIG, width: 1080, height: 1080, pixelScale: 4, seed: 77 };
  const plan = generateStarfield(cfg);
  assert.ok(plan.stars.length > 100);
  for (const s of plan.stars) {
    assert.equal(s.x % 4, 0);
    assert.equal(s.y % 4, 0);
    assert.ok(s.x >= 0 && s.x + s.size <= cfg.width);
    assert.ok(s.y >= 0 && s.y + s.size <= cfg.height);
  }
});

test('all built-in presets generate valid starfields and SVG output', () => {
  for (const preset of BG_PRESETS) {
    const cfg = sanitizeConfig({ ...DEFAULT_CONFIG, ...preset.patch });
    const plan = generateStarfield(cfg);
    assert.equal(plan.width, cfg.width, preset.id);
    assert.equal(plan.height, cfg.height, preset.id);
    assert.equal(plan.flares.length, cfg.flareCount, preset.id);
    assert.equal(plan.comets.length, cfg.cometCount, preset.id);
    const svg = starfieldToSvg(plan);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), preset.id);
  }
});

test('fourPointFlareSvgPath produces closed quadratic star path', () => {
  const d = fourPointFlareSvgPath(20);
  assert.ok(d.startsWith('M -20 0'));
  assert.ok(d.includes('Q '));
  assert.ok(d.endsWith('Z'));
});
