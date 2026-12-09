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
  const { id: _id, name: _name, assetId: _assetId, ...rest } = d;
  return rest;
}

export function designToBubbleDecorations(design: StudioDesign): BubbleDecoration[] {
  return design.decorations.map(toDecoration);
}

function esc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function formatDecorationCode(d: BubbleDecoration, src: string): string {
  const parts: string[] = [`src: "${esc(src)}"`];
  if (d.alt) parts.push(`alt: "${esc(d.alt)}"`);
  if (d.left != null) parts.push(`left: ${num(d.left)}`);
  if (d.top != null) parts.push(`top: ${num(d.top)}`);
  if (d.right != null) parts.push(`right: ${num(d.right)}`);
  if (d.bottom != null) parts.push(`bottom: ${num(d.bottom)}`);
  if (d.anchor && d.left == null && d.top == null && d.right == null && d.bottom == null) {
    parts.push(`anchor: "${d.anchor}"`);
    if (d.x) parts.push(`x: ${d.x}`);
    if (d.y) parts.push(`y: ${d.y}`);
  }
  if (d.width != null) parts.push(`width: ${num(d.width)}`);
  if (d.height != null) parts.push(`height: ${num(d.height)}`);
  if (d.rotate) parts.push(`rotate: ${num(d.rotate)}`);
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
    chatBackground: "#2a2a2a",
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
