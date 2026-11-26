import type { ShaderConfig, VectorPixelRect } from './shader.ts';

export type Target = { id: string; name: string; w: number; h: number };

export type SelectionInfo =
  | { kind: 'none' }
  | { kind: 'target'; target: Target }
  | { kind: 'shader'; target: Target; config: string };

export type ToMain =
  | { type: 'ready' }
  | { type: 'request-selection-image'; targetId: string; maxDim: number }
  | { type: 'place-image'; png: Uint8Array; width: number; height: number; config: ShaderConfig; mode: 'new' | 'replace' | 'update'; targetId?: string; name?: string }
  | { type: 'place-vector'; width: number; height: number; bgHex: string | null; rects: VectorPixelRect[]; config: ShaderConfig; targetId?: string; name?: string }
  | { type: 'save-draft'; config: string }
  | { type: 'notify'; message: string };

export type ToUI =
  | { type: 'init'; draft?: string }
  | { type: 'selection'; info: SelectionInfo }
  | { type: 'source-image'; id: string; name: string; width: number; height: number; png: Uint8Array | null }
  | { type: 'done'; message: string }
  | { type: 'error'; message: string };
