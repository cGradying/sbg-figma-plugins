import type { StarfieldConfig, StarfieldPlan } from './starfield.ts';

export type Target = { id: string; name: string; w: number; h: number };

export type SelectionInfo =
  | { kind: 'none' }
  | { kind: 'target'; target: Target }
  | { kind: 'starfield'; target: Target; config: string };

export type ToMain =
  | { type: 'ready' }
  | { type: 'place-raster'; png: Uint8Array; config: StarfieldConfig; mode: 'new' | 'fill' | 'update'; targetId?: string }
  | { type: 'place-layered'; plan: StarfieldPlan; config: StarfieldConfig; mode: 'new' | 'update'; targetId?: string }
  | { type: 'save-draft'; config: string }
  | { type: 'notify'; message: string };

export type ToUI =
  | { type: 'init'; draft?: string }
  | { type: 'selection'; info: SelectionInfo }
  | { type: 'done'; message: string }
  | { type: 'error'; message: string };
