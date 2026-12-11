import type { BubbleDecoration } from "../src/types";
import type { StudioDecoration, StudioDesign } from "./studioTypes";

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function cloneDesign<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function loadImageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("Image failed to load"));
    img.src = src;
  });
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function toDecoration(d: StudioDecoration): BubbleDecoration {
  const {
    id: _id,
    name: _name,
    assetId: _assetId,
    lockAspectRatio: _lockAspectRatio,
    naturalAspect: _naturalAspect,
    ...rest
  } = d;
  return rest;
}

export function designToBubbleDecorations(design: StudioDesign): BubbleDecoration[] {
  return design.decorations.map(toDecoration);
}

export type StudioAnchor =
  | "top-left" | "top" | "top-right"
  | "left" | "center" | "right"
  | "bottom-left" | "bottom" | "bottom-right";

export function normalizeStudioDecoration(d: StudioDecoration): StudioDecoration {
  const width = typeof d.width === "number" ? d.width : 72;
  const naturalAspect = typeof d.naturalAspect === "number" && d.naturalAspect > 0
    ? d.naturalAspect
    : (typeof d.width === "number" && typeof d.height === "number" && d.height > 0 ? d.width / d.height : undefined);
  const height = typeof d.height === "number"
    ? d.height
    : (naturalAspect ? width / naturalAspect : width);

  // Legacy absolute-positioned decorations (left/top/right/bottom) are converted to top-left anchor offsets.
  const hasFree = d.left != null || d.top != null || d.right != null || d.bottom != null;
  const hasAnchor = !!d.anchor;

  let anchor = (d.anchor as StudioAnchor | undefined) ?? "top-left";
  let x = typeof d.x === "number" ? d.x : 0;
  let y = typeof d.y === "number" ? d.y : 0;

  if (!hasAnchor && hasFree) {
    // Keep visual meaning by converting to top-left anchored x/y.
    anchor = "top-left";
    x = typeof d.left === "number" ? d.left : (typeof d.right === "number" ? -d.right : 0);
    y = typeof d.top === "number" ? d.top : (typeof d.bottom === "number" ? -d.bottom : 0);
  }

  return {
    ...d,
    anchor,
    x,
    y,
    offsetX: typeof d.offsetX === "number" ? d.offsetX : 0,
    offsetY: typeof d.offsetY === "number" ? d.offsetY : 0,
    padding: typeof d.padding === "number" ? d.padding : 0,
    paddingTop: typeof d.paddingTop === "number" ? d.paddingTop : undefined,
    paddingRight: typeof d.paddingRight === "number" ? d.paddingRight : undefined,
    paddingBottom: typeof d.paddingBottom === "number" ? d.paddingBottom : undefined,
    paddingLeft: typeof d.paddingLeft === "number" ? d.paddingLeft : undefined,
    width,
    height,
    rotate: typeof d.rotate === "number" ? d.rotate : 0,
    opacity: typeof d.opacity === "number" ? d.opacity : 1,
    zIndex: typeof d.zIndex === "number" ? d.zIndex : 2,
    lockAspectRatio: d.lockAspectRatio ?? true,
    naturalAspect,
    // clear free coords in normalized studio state; renderer will use anchor.
    left: undefined,
    top: undefined,
    right: undefined,
    bottom: undefined,
  };
}

export function normalizeStudioDesign(design: StudioDesign): StudioDesign {
  return {
    ...design,
    decorations: (design.decorations || []).map((d) => normalizeStudioDecoration(d as StudioDecoration)),
  };
}

function padSides(d: StudioDecoration) {
  const base = typeof d.padding === "number" ? d.padding : 0;
  return {
    top: typeof d.paddingTop === "number" ? d.paddingTop : base,
    right: typeof d.paddingRight === "number" ? d.paddingRight : base,
    bottom: typeof d.paddingBottom === "number" ? d.paddingBottom : base,
    left: typeof d.paddingLeft === "number" ? d.paddingLeft : base,
  };
}

export function getDecorationAnchor(d: StudioDecoration): StudioAnchor {
  return (d.anchor as StudioAnchor) || "top-left";
}

export function resolveStudioDecorationRect(d0: StudioDecoration, surfaceW: number, surfaceH: number) {
  const d = normalizeStudioDecoration(d0);
  const w = typeof d.width === "number" ? d.width : 72;
  const h = typeof d.height === "number" ? d.height : w;
  const anchor = getDecorationAnchor(d);
  const pads = padSides(d);
  const ox = (typeof d.x === "number" ? d.x : 0) + (typeof d.offsetX === "number" ? d.offsetX : 0);
  const oy = (typeof d.y === "number" ? d.y : 0) + (typeof d.offsetY === "number" ? d.offsetY : 0);

  let left = 0;
  let top = 0;

  // Horizontal
  if (anchor === "top-left" || anchor === "left" || anchor === "bottom-left") {
    left = ox + pads.left;
  } else if (anchor === "top-right" || anchor === "right" || anchor === "bottom-right") {
    left = surfaceW - w - ox - pads.right;
  } else { // center/top/bottom
    left = (surfaceW - w) / 2 + ox;
  }

  // Vertical
  if (anchor === "top-left" || anchor === "top" || anchor === "top-right") {
    top = oy + pads.top;
  } else if (anchor === "bottom-left" || anchor === "bottom" || anchor === "bottom-right") {
    top = surfaceH - h - oy - pads.bottom;
  } else { // left/center/right
    top = (surfaceH - h) / 2 + oy;
  }

  return { left, top, width: w, height: h, anchor, pads, ox, oy };
}

export function offsetsForAnchorPosition(
  anchor: StudioAnchor,
  desiredLeft: number,
  desiredTop: number,
  width: number,
  height: number,
  surfaceW: number,
  surfaceH: number,
  pads: { top: number; right: number; bottom: number; left: number },
) {
  let x = 0;
  let y = 0;
  if (anchor === "top-left" || anchor === "left" || anchor === "bottom-left") {
    x = desiredLeft - pads.left;
  } else if (anchor === "top-right" || anchor === "right" || anchor === "bottom-right") {
    x = surfaceW - width - desiredLeft - pads.right;
  } else {
    x = desiredLeft - (surfaceW - width) / 2;
  }

  if (anchor === "top-left" || anchor === "top" || anchor === "top-right") {
    y = desiredTop - pads.top;
  } else if (anchor === "bottom-left" || anchor === "bottom" || anchor === "bottom-right") {
    y = surfaceH - height - desiredTop - pads.bottom;
  } else {
    y = desiredTop - (surfaceH - height) / 2;
  }
  return { x: Math.round(x), y: Math.round(y) };
}

function esc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function formatDecorationCode(d: BubbleDecoration, src: string): string {
  const parts: string[] = [`src: "${esc(src)}"`];
  if (d.alt) parts.push(`alt: "${esc(d.alt)}"`);
  if (d.anchor) parts.push(`anchor: "${d.anchor}"`);
  if (d.left != null) parts.push(`left: ${num(d.left)}`);
  if (d.top != null) parts.push(`top: ${num(d.top)}`);
  if (d.right != null) parts.push(`right: ${num(d.right)}`);
  if (d.bottom != null) parts.push(`bottom: ${num(d.bottom)}`);
  if (d.x) parts.push(`x: ${num(d.x)}`);
  if (d.y) parts.push(`y: ${num(d.y)}`);
  if (d.offsetX) parts.push(`offsetX: ${num(d.offsetX)}`);
  if (d.offsetY) parts.push(`offsetY: ${num(d.offsetY)}`);
  if (d.padding) parts.push(`padding: ${num(d.padding)}`);
  if (d.paddingTop != null) parts.push(`paddingTop: ${num(d.paddingTop)}`);
  if (d.paddingRight != null) parts.push(`paddingRight: ${num(d.paddingRight)}`);
  if (d.paddingBottom != null) parts.push(`paddingBottom: ${num(d.paddingBottom)}`);
  if (d.paddingLeft != null) parts.push(`paddingLeft: ${num(d.paddingLeft)}`);
  if (d.width != null) parts.push(`width: ${num(d.width)}`);
  if (d.height != null) parts.push(`height: ${num(d.height)}`);
  if (d.rotate) parts.push(`rotate: ${num(d.rotate)}`);
  if (d.scale != null && d.scale !== 1) parts.push(`scale: ${num(d.scale)}`);
  if (d.opacity != null && d.opacity !== 1) parts.push(`opacity: ${d.opacity}`);
  if (d.flipX) parts.push(`flipX: true`);
  if (d.flipY) parts.push(`flipY: true`);
  if (d.zIndex != null) parts.push(`zIndex: ${d.zIndex}`);
  return `{ ${parts.join(", ")} }`;
}

function num(v: number | string): string {
  return typeof v === "number" ? String(Math.round(v * 100) / 100) : `"${esc(v)}"`;
}

export function makeReactExample(opts: {
  design: StudioDesign;
  assetNames: Record<string, string>;
}): string {
  const { design, assetNames } = opts;
  const b = design.bubble;
  const lines: string[] = [];
  lines.push(`<ChatBubble`);
  if (b.background) lines.push(`  background="${esc(String(b.background))}"`);
  if (b.color) lines.push(`  textColor="${esc(String(b.color))}"`);
  if (b.borderRadius) lines.push(`  borderRadius="${esc(String(b.borderRadius))}"`);
  if (b.border) lines.push(`  border="${esc(String(b.border))}"`);
  if (b.padding) lines.push(`  padding="${esc(String(b.padding))}"`);
  if (b.boxShadow) lines.push(`  boxShadow="${esc(String(b.boxShadow))}"`);
  if (b.fontFamily) lines.push(`  fontFamily="${esc(String(b.fontFamily))}"`);
  if (b.fontSize != null) lines.push(`  fontSize={${num(b.fontSize)}}`);
  if (b.maxWidth != null) lines.push(`  maxWidth={${num(b.maxWidth)}}`);
  lines.push(`  side="${design.side}"`);
  if (design.decorations.length > 0) {
    lines.push(`  decorations={[`);
    for (const d of design.decorations) {
      const label = d.assetId ? assetNames[d.assetId] ?? d.name : d.name;
      const src = `/assets/${label.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase()}`;
      lines.push(`    ${formatDecorationCode(toDecoration(d), src)},`);
    }
    lines.push(`  ]}`);
  }
  lines.push(`>`);
  lines.push(`  ${design.message || "Your message"}`);
  lines.push(`</ChatBubble>`);
  const note = design.decorations.length
    ? `\n\n// Note: replace /assets/... paths with your actual image files/URLs.\n// Uploaded images were used in the editor; place those files in your project assets folder.`
    : "";
  return lines.join("\n") + note;
}

export function defaultDesign(): StudioDesign {
  return {
    id: uid("design"),
    name: "Untitled bubble",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    message: "Design your own bubble ✨",
    side: "incoming",
    previewMode: "canvas",
    chatBackground: "#fcfbf9",
    shape: "default",
    bubble: {
      background: "#fff0c2",
      color: "#352817",
      borderRadius: "24px",
      padding: "18px 22px",
      maxWidth: 300,
      minWidth: 120,
      fontSize: 16,
      fontFamily: '"DM Sans", sans-serif',
      boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
      border: "2px solid #f0d98a",
    },
    decorations: [],
    selected: { kind: "bubble" },
  };
}
