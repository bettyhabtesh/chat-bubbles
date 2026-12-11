import type { BubbleDecoration, BubbleSide, BubbleShapeId, BubbleSurfaceStyle } from "../src/types";

export type StudioPreviewMode = "canvas" | "chat";
export type StudioSelection =
  | { kind: "bubble" }
  | { kind: "decoration"; id: string };

export interface StudioAsset {
  id: string;
  name: string;
  src: string; // object URL or data URL for persisted assets
  mime: string;
  width?: number;
  height?: number;
  createdAt: number;
  builtin?: boolean;
}

export interface StudioDecoration extends BubbleDecoration {
  id: string;
  name: string;
  assetId?: string;
  /** Editor convenience: keep aspect ratio when resizing in studio. */
  lockAspectRatio?: boolean;
  /** Natural image aspect ratio (width / height) when known. */
  naturalAspect?: number;
}

export interface StudioDesign {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  message: string;
  side: BubbleSide;
  previewMode: StudioPreviewMode;
  chatBackground: string;
  shape: BubbleShapeId;
  bubble: BubbleSurfaceStyle;
  decorations: StudioDecoration[];
  selected: StudioSelection;
}

export interface SavedDesignRecord {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  design: Omit<StudioDesign, "selected">;
  thumbnail?: string;
}
