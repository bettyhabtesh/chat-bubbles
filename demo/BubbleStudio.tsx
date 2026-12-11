import { useEffect, useMemo, useRef, useState, type PointerEvent as RP, type ReactNode } from "react";
import { ChatBubble, getBubbleStyle, BUILT_IN_STYLE_IDS } from "expressive-chat-bubbles";
import type { StudioAsset, StudioDecoration, StudioDesign, SavedDesignRecord } from "./studioTypes";
import { clamp, cloneDesign, defaultDesign, downloadBlob, fileToDataUrl, getDecorationAnchor, loadImageSize, makeReactExample, normalizeStudioDecoration, normalizeStudioDesign, offsetsForAnchorPosition, resolveStudioDecorationRect, toDecoration, uid } from "./studioUtils";
import { deleteAsset, getAllAssets, loadSavedDesigns, persistSavedDesigns, saveAsset, toSavedRecord, upsertSavedDesign } from "./studioStorage";
import styles from "./BubbleStudio.module.css";

const ACCEPT = "image/png,image/jpeg,image/jpg,image/webp";

const BUILTIN_ASSETS: StudioAsset[] = [
  { id: "builtin-chick", name: "chick-face.png", src: new URL("../src/assets/chick-face.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-fox-nose", name: "fox-nose.png", src: new URL("../src/assets/fox-nose.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-fox-ear-l", name: "fox-left-ear.png", src: new URL("../src/assets/fox-left-ear.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-fox-ear-r", name: "fox-right-ear.png", src: new URL("../src/assets/fox-right-ear.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-pig-snout", name: "pig-snout.png", src: new URL("../src/assets/pig-snout.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-pig-ear", name: "pig-ear.png", src: new URL("../src/assets/pig-ear.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-pig-tail", name: "pig-tail.png", src: new URL("../src/assets/pig-tail.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
  { id: "builtin-bubu", name: "bubu.png", src: new URL("../src/assets/bubu.png", import.meta.url).href, mime: "image/png", createdAt: 0, builtin: true },
];

type DragState =
  | { kind: "move"; id: string; startX: number; startY: number; originX: number; originY: number }
  | { kind: "resize"; id: string; startX: number; startY: number; originW: number; originH: number; originAspect: number }
  | { kind: "rotate"; id: string; startAngle: number; originRotate: number; centerX: number; centerY: number };

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

const ICON_PATHS: Record<string, ReactNode> = {
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-9 9" /></>,
  layers: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
  palette: <><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none" /></>,
  type: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  chat: <path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />,
  canvas: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18M9 21V9" /></>,
  zoomIn: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M8 11h6M11 8v6" /></>,
  zoomOut: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M8 11h6" /></>,
  reset: <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></>,
  save: <path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM8 4v5h7V4M8 20v-6h8v6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  undo: <path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />,
  redo: <path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  sparkle: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  download: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  back: <path d="M15 6l-6 6 6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

function icon(name: string): ReactNode {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name] ?? <circle cx="12" cy="12" r="3" />}
    </svg>
  );
}

export function BubbleStudio({ onExit }: { onExit?: () => void }) {
  const [design, setDesign] = useState<StudioDesign>(() => normalizeStudioDesign(defaultDesign()));
  const [assets, setAssets] = useState<StudioAsset[]>(BUILTIN_ASSETS);
  const [saved, setSaved] = useState<SavedDesignRecord[]>(() => loadSavedDesigns());
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<StudioDesign[]>([]);
  const [future, setFuture] = useState<StudioDesign[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const [surfaceSize, setSurfaceSize] = useState({ w: 300, h: 80 });
  const [surfaceOffset, setSurfaceOffset] = useState({ left: 0, top: 0 });

  useEffect(() => {
    void (async () => {
      try {
        const stored = await getAllAssets();
        // merge stored assets (data URLs) after builtins
        setAssets((prev) => {
          const ids = new Set(prev.map((a) => a.id));
          return [...prev, ...stored.filter((a) => !ids.has(a.id))];
        });
      } catch {
        // ignore; builtins still work
      }
    })();
  }, []);

  useEffect(() => {
    const wrapper = surfaceRef.current;
    if (!wrapper) return;
    const resolveSurface = () =>
      (wrapper.querySelector('[class*="surface"]') as HTMLElement | null) || wrapper;
    const update = () => {
      const el = resolveSurface();
      const wr = wrapper.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      setSurfaceSize({ w: el.offsetWidth, h: el.offsetHeight });
      setSurfaceOffset({ left: er.left - wr.left, top: er.top - wr.top });
    };
    update();
    const raf = window.requestAnimationFrame(update);
    if (typeof ResizeObserver === "undefined") return () => window.cancelAnimationFrame(raf);
    const ro = new ResizeObserver(update);
    ro.observe(resolveSurface());
    ro.observe(wrapper);
    window.addEventListener("resize", update);
    return () => { window.cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("resize", update); };
  }, [design.bubble, design.message, design.decorations.length, design.previewMode, design.shape, design.side]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [notice]);

  const selectedId = design.selected.kind === "decoration" ? design.selected.id : null;
  const selectedDecoration = selectedId
    ? design.decorations.find((d) => d.id === selectedId) ?? null
    : null;

  const assetMap = useMemo(() => Object.fromEntries(assets.map((a) => [a.id, a])), [assets]);

  function commit(next: StudioDesign, pushHistory = true) {
    setDesign((prev) => {
      if (pushHistory) {
        setHistory((h) => [...h.slice(-40), cloneDesign(prev)]);
        setFuture([]);
      }
      return { ...next, updatedAt: Date.now() };
    });
  }

  function patchDesign(patch: Partial<StudioDesign>, pushHistory = true) {
    commit({ ...design, ...patch }, pushHistory);
  }

  function updateBubble(patch: Partial<StudioDesign["bubble"]>) {
    commit({ ...design, bubble: { ...design.bubble, ...patch } });
  }

  function updateDecoration(id: string, patch: Partial<StudioDecoration>) {
    commit({
      ...design,
      decorations: design.decorations.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  }

  function selectBubble() { setDesign((d) => ({ ...d, selected: { kind: "bubble" } })); }
  function selectDecoration(id: string) { setDesign((d) => ({ ...d, selected: { kind: "decoration", id } })); }

  function addDecorationFromAsset(asset: StudioAsset) {
    const baseW = asset.width && asset.height ? Math.min(96, Math.max(44, asset.width * 0.35)) : 72;
    const aspect = asset.width && asset.height && asset.height > 0 ? asset.width / asset.height : 1;
    const deco: StudioDecoration = {
      id: uid("deco"),
      assetId: asset.id,
      name: asset.name.replace(/\.[^.]+$/, ""),
      src: asset.src,
      alt: "",
      anchor: "top-left",
      x: 8 + (design.decorations.length % 4) * 10,
      y: 8 + (design.decorations.length % 3) * 8,
      width: Math.round(baseW),
      height: Math.round(baseW / aspect),
      rotate: 0,
      opacity: 1,
      zIndex: 4 + design.decorations.length,
      lockAspectRatio: true,
      naturalAspect: aspect,
      padding: 0,
    };
    commit({ ...design, decorations: [...design.decorations, deco], selected: { kind: "decoration", id: deco.id } });
  }

  function removeDecoration(id: string) {
    const next = design.decorations.filter((d) => d.id !== id);
    commit({ ...design, decorations: next, selected: { kind: "bubble" } });
  }

  function setDecorationAnchor(id: string, anchor: StudioDecoration["anchor"]) {
    const d0 = design.decorations.find((x) => x.id === id);
    if (!d0) return;
    const nd = normalizeStudioDecoration(d0);
    const rect = resolveStudioDecorationRect(nd, surfaceSize.w, surfaceSize.h);
    const pads = {
      top: typeof nd.paddingTop === "number" ? nd.paddingTop : (typeof nd.padding === "number" ? nd.padding : 0),
      right: typeof nd.paddingRight === "number" ? nd.paddingRight : (typeof nd.padding === "number" ? nd.padding : 0),
      bottom: typeof nd.paddingBottom === "number" ? nd.paddingBottom : (typeof nd.padding === "number" ? nd.padding : 0),
      left: typeof nd.paddingLeft === "number" ? nd.paddingLeft : (typeof nd.padding === "number" ? nd.padding : 0),
    };
    const offs = offsetsForAnchorPosition(anchor as any, rect.left, rect.top, rect.width, rect.height, surfaceSize.w, surfaceSize.h, pads);
    updateDecoration(id, { anchor, x: offs.x, y: offs.y, offsetX: 0, offsetY: 0, left: undefined, top: undefined, right: undefined, bottom: undefined });
  }

  function nudgeDecoration(id: string, dx: number, dy: number) {
    const d = design.decorations.find((x) => x.id === id);
    if (!d) return;
    const nd = normalizeStudioDecoration(d);
    updateDecoration(id, { x: Math.round(num(nd.x, 0) + dx), y: Math.round(num(nd.y, 0) + dy), anchor: nd.anchor, left: undefined, top: undefined, right: undefined, bottom: undefined });
  }

  function moveLayer(id: string, dir: -1 | 1) {
    const arr = design.decorations.slice().sort((a, b) => num(a.zIndex, 2) - num(b.zIndex, 2));
    const idx = arr.findIndex((d) => d.id === id);
    if (idx < 0) return;
    const swap = idx + dir;
    if (swap < 0 || swap >= arr.length) return;
    const a = arr[idx]; const b = arr[swap];
    if (!a || !b) return;
    const az = num(a.zIndex, 2); const bz = num(b.zIndex, 2);
    updateDecoration(a.id, { zIndex: bz });
    updateDecoration(b.id, { zIndex: az });
  }

  function bringToFront(id: string) {
    const maxZ = Math.max(4, ...design.decorations.map((d) => num(d.zIndex, 2)));
    updateDecoration(id, { zIndex: maxZ + 1 });
  }
  function sendToBack(id: string) {
    const minZ = Math.min(0, ...design.decorations.map((d) => num(d.zIndex, 2)));
    updateDecoration(id, { zIndex: minZ - 1 });
  }

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const added: StudioAsset[] = [];
    for (const file of Array.from(files)) {
      if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
        setNotice(`Skipped ${file.name}: unsupported format.`);
        continue;
      }
      if (file.size > 6 * 1024 * 1024) {
        setNotice(`Skipped ${file.name}: file is too large (max 6MB).`);
        continue;
      }
      try {
        const src = await fileToDataUrl(file);
        const size = await loadImageSize(src);
        const asset: StudioAsset = { id: uid("asset"), name: file.name, src, mime: file.type, width: size.width, height: size.height, createdAt: Date.now() };
        await saveAsset(asset);
        added.push(asset);
      } catch {
        setNotice(`Could not load ${file.name}.`);
      }
    }
    if (added.length) {
      setAssets((prev) => [...added, ...prev]);
      setNotice(added.length === 1 ? "Image added." : `${added.length} images added.`);
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function removeAsset(asset: StudioAsset) {
    if (asset.builtin) return;
    await deleteAsset(asset.id);
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    // also remove decorations referencing it
    const nextDecos = design.decorations.filter((d) => d.assetId !== asset.id);
    if (nextDecos.length !== design.decorations.length) {
      commit({ ...design, decorations: nextDecos, selected: { kind: "bubble" } });
    }
  }

  function onDecoPointerDown(e: RP<HTMLDivElement>, id: string, kind: "move" | "resize") {
    e.stopPropagation();
    e.preventDefault();
    selectDecoration(id);
    const d0 = design.decorations.find((x) => x.id === id);
    if (!d0) return;
    const d = normalizeStudioDecoration(d0);
    const rect = resolveStudioDecorationRect(d, surfaceSize.w, surfaceSize.h);
    const originW = rect.width;
    const originH = rect.height;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag(kind === "move"
      ? { kind: "move", id, startX: e.clientX, startY: e.clientY, originX: num(d.x, 0), originY: num(d.y, 0) }
      : { kind: "resize", id, startX: e.clientX, startY: e.clientY, originW, originH, originAspect: originW / Math.max(1, originH) });
  }

  function onRotatePointerDown(e: RP<HTMLDivElement>, id: string) {
    e.stopPropagation();
    e.preventDefault();
    selectDecoration(id);
    const d0 = design.decorations.find((x) => x.id === id);
    if (!d0) return;
    const d = normalizeStudioDecoration(d0);
    const rect = resolveStudioDecorationRect(d, surfaceSize.w, surfaceSize.h);
    // center in stage coordinates
    const stage = surfaceRef.current?.getBoundingClientRect();
    const centerX = (stage?.left ?? 0) + (rect.left + rect.width / 2) * zoom;
    const centerY = (stage?.top ?? 0) + (rect.top + rect.height / 2) * zoom;
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    beginDragSnapshot();
    setDrag({ kind: "rotate", id, startAngle, originRotate: num(d.rotate, 0), centerX, centerY });
  }

  function onStagePointerMove(e: RP<HTMLDivElement>) {
    if (!drag) return;

    if (drag.kind === "rotate") {
      const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX) * (180 / Math.PI);
      const next = Math.round(drag.originRotate + (angle - drag.startAngle));
      setDesign((dsgn) => ({
        ...dsgn,
        decorations: dsgn.decorations.map((x) => x.id === drag.id ? { ...x, rotate: ((next + 540) % 360) - 180 } : x),
      }));
      return;
    }

    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;

    if (drag.kind === "move") {
      const targetId = drag.id;
      const originX = drag.originX;
      const originY = drag.originY;
      setDesign((dsgn) => ({
        ...dsgn,
        decorations: dsgn.decorations.map((x) => {
          if (x.id !== targetId) return x;
          const nd = normalizeStudioDecoration(x);
          // Anchor stays fixed (responsive). Drag adjusts offsets.
          const nextX = clamp(originX + dx, -500, 500);
          const nextY = clamp(originY + dy, -500, 500);
          return { ...nd, x: Math.round(nextX), y: Math.round(nextY) };
        }),
      }));
      return;
    }

    const targetId = drag.id;
    const originW = drag.originW;
    const originH = drag.originH;
    const originAspect = drag.originAspect;
    setDesign((dsgn) => ({
      ...dsgn,
      decorations: dsgn.decorations.map((x) => {
        if (x.id !== targetId) return x;
        const nd = normalizeStudioDecoration(x);
        const lock = nd.lockAspectRatio !== false;
        let w = clamp(originW + dx, 18, 420);
        let h = lock ? clamp(w / Math.max(0.1, originAspect), 18, 420) : clamp(originH + dy, 18, 420);
        if (lock) w = clamp(h * originAspect, 18, 420);
        return { ...nd, width: Math.round(w), height: Math.round(h) };
      }),
    }));
  }

  function onStagePointerUp(e: RP<HTMLDivElement>) {
    if (!drag) return;
    const finished = drag;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    setDrag(null);
    // After dragging, snap anchor to the nearest 3x3 zone while preserving visual position.
    if (finished.kind === "move") {
      setDesign((dsgn) => {
        const d0 = dsgn.decorations.find((x) => x.id === finished.id);
        if (!d0) return { ...dsgn, updatedAt: Date.now() };
        const nd = normalizeStudioDecoration(d0);
        const rect = resolveStudioDecorationRect(nd, dsgn.bubble.maxWidth ? Number(dsgn.bubble.maxWidth) : surfaceSize.w, surfaceSize.h);
        // use actual measured surface size
        const sw = surfaceSize.w;
        const sh = surfaceSize.h;
        const realRect = resolveStudioDecorationRect(nd, sw, sh);
        const anchor = anchorFromRect(realRect.left, realRect.top, realRect.width, realRect.height, sw, sh);
        const pads = {
          top: typeof nd.paddingTop === "number" ? nd.paddingTop : (typeof nd.padding === "number" ? nd.padding : 0),
          right: typeof nd.paddingRight === "number" ? nd.paddingRight : (typeof nd.padding === "number" ? nd.padding : 0),
          bottom: typeof nd.paddingBottom === "number" ? nd.paddingBottom : (typeof nd.padding === "number" ? nd.padding : 0),
          left: typeof nd.paddingLeft === "number" ? nd.paddingLeft : (typeof nd.padding === "number" ? nd.padding : 0),
        };
        const offs = offsetsForAnchorPosition(anchor, realRect.left, realRect.top, realRect.width, realRect.height, sw, sh, pads);
        return {
          ...dsgn,
          updatedAt: Date.now(),
          decorations: dsgn.decorations.map((x) => x.id === finished.id ? { ...normalizeStudioDecoration(x), anchor, x: offs.x, y: offs.y } : x),
        };
      });
    } else {
      setDesign((d) => ({ ...d, updatedAt: Date.now() }));
    }
  }

  function beginDragSnapshot() {
    setHistory((h) => [...h.slice(-40), cloneDesign(design)]);
    setFuture([]);
  }
  function onDecoPointerDownWrap(e: RP<HTMLDivElement>, id: string, kind: "move" | "resize") {
    beginDragSnapshot();
    onDecoPointerDown(e, id, kind);
  }

  function onRotatePointerDownWrap(e: RP<HTMLDivElement>, id: string) {
    onRotatePointerDown(e, id);
  }

  function undo() {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      if (!prev) return h;
      setFuture((f) => [cloneDesign(design), ...f]);
      setDesign(cloneDesign(prev));
      return h.slice(0, -1);
    });
  }
  function redo() {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      if (!next) return f;
      setHistory((h) => [...h, cloneDesign(design)]);
      setDesign(cloneDesign(next));
      return f.slice(1);
    });
  }

  function resetDesign() {
    commit({ ...defaultDesign(), id: design.id, name: design.name, createdAt: design.createdAt });
    setZoom(1);
  }
  function clearDecorations() {
    commit({ ...design, decorations: [], selected: { kind: "bubble" } });
  }
  function newDesign() {
    const d = defaultDesign();
    setHistory([]); setFuture([]); setZoom(1);
    setDesign(d);
  }

  function saveCurrent() {
    const record = toSavedRecord({ ...design, updatedAt: Date.now() });
    const next = upsertSavedDesign(saved, record);
    setSaved(next);
    persistSavedDesigns(next);
    setNotice("Bubble saved.");
  }
  function saveAsCopy() {
    const copy: StudioDesign = { ...cloneDesign(design), id: uid("design"), name: `${design.name} copy`, createdAt: Date.now(), updatedAt: Date.now() };
    const next = upsertSavedDesign(saved, toSavedRecord(copy));
    setSaved(next); persistSavedDesigns(next);
    setDesign(copy);
    setNotice("Copy saved.");
  }
  function loadSaved(record: SavedDesignRecord) {
    setHistory([]); setFuture([]);
    setDesign(normalizeStudioDesign({ ...cloneDesign(record.design), selected: { kind: "bubble" } } as StudioDesign));
    setNotice(`Loaded "${record.name}".`);
  }
  function deleteSaved(id: string) {
    const next = saved.filter((s) => s.id !== id);
    setSaved(next); persistSavedDesigns(next);
  }
  function renameSaved(id: string) {
    const item = saved.find((s) => s.id === id);
    if (!item) return;
    const name = window.prompt("Rename bubble", item.name);
    if (!name || !name.trim()) return;
    const next = saved.map((s) => s.id === id ? { ...s, name: name.trim(), updatedAt: Date.now(), design: { ...s.design, name: name.trim() } } : s);
    setSaved(next); persistSavedDesigns(next);
    if (design.id === id) setDesign((d) => ({ ...d, name: name.trim() }));
  }

  function exportJson() {
    const payload = {
      format: "expressive-chat-bubbles/studio-design",
      version: 1,
      exportedAt: new Date().toISOString(),
      design: toSavedRecord(design).design,
      // include asset data URLs referenced by decorations for portability
      assets: design.decorations
        .map((d) => d.assetId ? assetMap[d.assetId] : null)
        .filter((a): a is StudioAsset => Boolean(a && a.src.startsWith("data:")))
        .map((a) => ({ id: a.id, name: a.name, src: a.src, mime: a.mime, width: a.width, height: a.height, createdAt: a.createdAt })),
    };
    downloadBlob(`${design.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "bubble-design"}.json`, new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  }

  async function importJson(file: File | null) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { design?: Omit<StudioDesign, "selected">; assets?: StudioAsset[] };
      if (!parsed.design || !parsed.design.bubble) throw new Error("Invalid design file");
      const importedAssets = Array.isArray(parsed.assets) ? parsed.assets : [];
      for (const a of importedAssets) {
        if (a && a.id && a.src && a.src.startsWith("data:")) {
          await saveAsset({ ...a, createdAt: a.createdAt || Date.now() });
        }
      }
      if (importedAssets.length) {
        setAssets((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...prev, ...importedAssets.filter((a) => a && !ids.has(a.id))];
        });
      }
      setHistory([]); setFuture([]);
      setDesign(normalizeStudioDesign({ ...defaultDesign(), ...parsed.design, id: uid("design"), selected: { kind: "bubble" } } as StudioDesign));
      setNotice("Design imported.");
    } catch {
      setNotice("Could not import that design file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  const assetNames = useMemo(() => Object.fromEntries(assets.map((a) => [a.id, a.name])), [assets]);
  const exampleCode = useMemo(() => makeReactExample({ design, assetNames }), [design, assetNames]);

  async function copyExample() {
    await navigator.clipboard.writeText(exampleCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function anchorFromRect(left: number, top: number, w: number, h: number, surfaceW: number, surfaceH: number) {
    const cx = left + w / 2;
    const cy = top + h / 2;
    const col = cx < surfaceW / 3 ? "left" : cx > (surfaceW * 2) / 3 ? "right" : "center";
    const row = cy < surfaceH / 3 ? "top" : cy > (surfaceH * 2) / 3 ? "bottom" : "middle";
    if (row === "top" && col === "left") return "top-left" as const;
    if (row === "top" && col === "center") return "top" as const;
    if (row === "top" && col === "right") return "top-right" as const;
    if (row === "middle" && col === "left") return "left" as const;
    if (row === "middle" && col === "center") return "center" as const;
    if (row === "middle" && col === "right") return "right" as const;
    if (row === "bottom" && col === "left") return "bottom-left" as const;
    if (row === "bottom" && col === "center") return "bottom" as const;
    return "bottom-right" as const;
  }

  function normalizeDecorationForCanvas(d: StudioDecoration, surfaceW: number, surfaceH: number): StudioDecoration {
    // Convert any anchored/free legacy positioning into a clean anchored studio decoration.
    const nd = normalizeStudioDecoration(d);
    const rect = resolveStudioDecorationRect(nd, surfaceW, surfaceH);
    const anchor = nd.anchor ?? anchorFromRect(rect.left, rect.top, rect.width, rect.height, surfaceW, surfaceH);
    const pads = { top: 0, right: 0, bottom: 0, left: 0 };
    const offs = offsetsForAnchorPosition(anchor, rect.left, rect.top, rect.width, rect.height, surfaceW, surfaceH, pads);
    return {
      ...nd,
      anchor,
      x: offs.x,
      y: offs.y,
      offsetX: 0,
      offsetY: 0,
      padding: 0,
      paddingTop: undefined,
      paddingRight: undefined,
      paddingBottom: undefined,
      paddingLeft: undefined,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      left: undefined,
      top: undefined,
      right: undefined,
      bottom: undefined,
    };
  }

  function applyBuiltinCharacter(id: string) {
    const style = getBubbleStyle(id);
    if (!style) return;
    const baseW = typeof style.bubble.maxWidth === "number" ? style.bubble.maxWidth : 260;
    const baseH = 90;
    const decos: StudioDecoration[] = style.decorations.map((d, i) => normalizeDecorationForCanvas({
      ...cloneDesign(d),
      id: uid("deco"),
      name: `${style.name} ${i + 1}`,
      src: String(d.src),
    }, baseW, baseH));
    commit({
      ...design,
      name: `${style.name} custom`,
      shape: style.shape ?? "default",
      bubble: { ...cloneDesign(style.bubble) },
      decorations: decos,
      selected: { kind: "bubble" },
    });
    setNotice(`Started from ${style.name}. Decorations were converted to editable positions. Original theme unchanged.`);
  }

  const visibleDecorations = design.decorations;
  const previewBg = design.chatBackground;
  const isDark = isDarkColor(previewBg);

  const selectionLabel = design.selected.kind === "bubble"
    ? "Bubble"
    : (selectedDecoration?.name ?? "Decoration");

  const [leftTab, setLeftTab] = useState<"build" | "layers" | "saved">("build");
  const [rightTab, setRightTab] = useState<"design" | "code">("design");
  const [mobilePanel, setMobilePanel] = useState<"left" | "right">("left");

  // Editor shortcuts: undo / redo, save, delete and nudge the selection.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); saveCurrent(); return; }
      if (mod && (e.key === "=" || e.key === "+")) { e.preventDefault(); setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), 0.5, 2)); return; }
      if (mod && e.key === "-") { e.preventDefault(); setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), 0.5, 2)); return; }
      if (mod && e.key === "0") { e.preventDefault(); setZoom(1); return; }
      if (!selectedDecoration) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeDecoration(selectedDecoration.id); return; }
      if (e.key === "Escape") { selectBubble(); return; }
      const step = e.shiftKey ? 10 : 1;
      const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const mv = moves[e.key];
      if (mv) {
        e.preventDefault();
        nudgeDecoration(selectedDecoration.id, mv[0], mv[1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const zoomBy = (delta: number) => setZoom((z) => clamp(Number((z + delta).toFixed(2)), 0.5, 2));

  return (
    <div className={styles.editor}>
      {/* TOP BAR */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <button type="button" className={styles.homeBtn} onClick={onExit} title="Back to the home page">
            {icon("back")}
            <LogoMark />
          </button>
          <span className={styles.topSep} />
          <div className={styles.fileName}>
            <span className={styles.fileCrumb}>Bubble Studio /</span>
            <input
              aria-label="Design name"
              className={styles.nameInput}
              value={design.name}
              onChange={(e) => patchDesign({ name: e.target.value }, false)}
            />
          </div>
          {notice && <span className={styles.notice}>{icon("check")} {notice}</span>}
        </div>

        <div className={styles.topCenter}>
          <div className={styles.modeTabs}>
            <button type="button" className={`${styles.modeTab} ${design.previewMode === "canvas" ? styles.modeTabActive : ""}`} onClick={() => patchDesign({ previewMode: "canvas" }, false)}>{icon("canvas")}<span>Canvas</span></button>
            <button type="button" className={`${styles.modeTab} ${design.previewMode === "chat" ? styles.modeTabActive : ""}`} onClick={() => patchDesign({ previewMode: "chat" }, false)}>{icon("chat")}<span>Chat preview</span></button>
          </div>
        </div>

        <div className={styles.topRight}>
          <div className={styles.toolGroup}>
            <button type="button" className={styles.iconBtn} title="Undo (⌘Z)" onClick={undo} disabled={history.length === 0}>{icon("undo")}</button>
            <button type="button" className={styles.iconBtn} title="Redo (⇧⌘Z)" onClick={redo} disabled={future.length === 0}>{icon("redo")}</button>
          </div>
          <div className={`${styles.toolGroup} ${styles.hideSm}`}>
            <button type="button" className={styles.iconBtn} title="Zoom out (⌘−)" onClick={() => zoomBy(-0.1)}>{icon("zoomOut")}</button>
            <button type="button" className={styles.zoomLabel} title="Reset zoom (⌘0)" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
            <button type="button" className={styles.iconBtn} title="Zoom in (⌘+)" onClick={() => zoomBy(0.1)}>{icon("zoomIn")}</button>
          </div>
          <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.hideSm}`} onClick={newDesign}>{icon("plus")} New</button>
          <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnPrimary}`} onClick={saveCurrent} title="Save (⌘S)">{icon("save")} <span className={styles.hideXs}>Save</span></button>
        </div>
      </header>

      <div className={styles.workspace}>
        {/* LEFT PANEL */}
        <aside className={`${styles.sidebar} ${styles.leftPanel} ${mobilePanel === "left" ? styles.mobileShow : ""}`}>
          <div className={styles.panelTabs} role="tablist">
            {([
              ["build", "Build"],
              ["layers", `Layers${design.decorations.length ? ` · ${design.decorations.length}` : ""}`],
              ["saved", `Saved${saved.length ? ` · ${saved.length}` : ""}`],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={leftTab === id} className={`${styles.panelTab} ${leftTab === id ? styles.panelTabActive : ""}`} onClick={() => setLeftTab(id)}>{label}</button>
            ))}
          </div>

          <div className={styles.panelScroll}>
            {leftTab === "build" && (
              <>
                <Group title="Assets" icon={icon("image")}>
                  <button className={styles.uploadBtn} onClick={() => fileRef.current?.click()} type="button">{icon("upload")} Upload images</button>
                  <input ref={fileRef} className={styles.hiddenInput} type="file" accept={ACCEPT} multiple onChange={(e) => void handleUpload(e.target.files)} />
                  {assets.length === 0 ? (
                    <div className={styles.emptyAssets}>No assets yet. Upload a head, hands, ears, tails, or stickers to start creating.</div>
                  ) : (
                    <div className={styles.assetsGrid}>
                      {assets.map((asset) => (
                        <button key={asset.id} type="button" className={styles.assetCard} title={`Add ${asset.name}`} onClick={() => addDecorationFromAsset(asset)}>
                          <img src={asset.src} alt={asset.name} />
                          {!asset.builtin && (
                            <span className={styles.assetDelete} title="Remove asset" onClick={(e) => { e.stopPropagation(); void removeAsset(asset); }}>×</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  <p className={styles.muted}>Click an asset to drop it on the bubble. PNG, JPG or WebP; transparent PNGs work best.</p>
                </Group>

                <Group title="Start from a character" icon={icon("user")}>
                  <div className={styles.presetRow}>
                    {BUILT_IN_STYLE_IDS.map((id) => {
                      const st = getBubbleStyle(id);
                      return <button key={id} type="button" className={styles.presetBtn} onClick={() => applyBuiltinCharacter(id)}>{st?.name ?? id}</button>;
                    })}
                  </div>
                </Group>

                <Group title="Canvas" icon={icon("palette")}>
                  <div className={styles.swatchRow}>
                    {[["#fcfbf9", "Paper"], ["#1f1d1b", "Night"], ["#e8f1ff", "Sky"], ["#fdeee8", "Peach"]].map(([c, label]) => (
                      <button key={c} type="button" title={label} aria-label={label} className={`${styles.swatchBtn} ${design.chatBackground === c ? styles.swatchBtnActive : ""}`} style={{ background: c }} onClick={() => patchDesign({ chatBackground: c! })} />
                    ))}
                    <label className={styles.swatchCustom} title="Custom colour">
                      <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(design.chatBackground) ? design.chatBackground : "#fcfbf9"} onChange={(e) => patchDesign({ chatBackground: e.target.value }, false)} />
                    </label>
                  </div>
                </Group>
              </>
            )}

            {leftTab === "layers" && (
              <div className={styles.layersPane}>
                <div className={`${styles.layerItem} ${design.selected.kind === "bubble" ? styles.layerItemActive : ""}`} onClick={selectBubble} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") selectBubble(); }}>
                  <span className={styles.layerThumbIcon}>{icon("chat")}</span>
                  <span className={styles.layerName}>Bubble</span>
                </div>
                {design.decorations.length === 0 ? (
                  <p className={styles.emptyNote}>No decorations yet. Add an asset from the Build tab.</p>
                ) : (
                  <div className={styles.layersList}>
                    {design.decorations.slice().sort((a, b) => num(b.zIndex, 2) - num(a.zIndex, 2)).map((d) => (
                      <div key={d.id} className={`${styles.layerItem} ${styles.layerChild} ${design.selected.kind === "decoration" && design.selected.id === d.id ? styles.layerItemActive : ""}`} onClick={() => selectDecoration(d.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") selectDecoration(d.id); }}>
                        <img className={styles.layerThumb} src={d.src} alt="" />
                        <span className={styles.layerName}>{d.name}</span>
                        <div className={styles.layerActions}>
                          <button type="button" className={styles.miniIconBtn} title="Bring forward" onClick={(e) => { e.stopPropagation(); moveLayer(d.id, 1); }}>{icon("up")}</button>
                          <button type="button" className={styles.miniIconBtn} title="Send backward" onClick={(e) => { e.stopPropagation(); moveLayer(d.id, -1); }}>{icon("down")}</button>
                          <button type="button" className={styles.miniIconBtn} title="Delete" onClick={(e) => { e.stopPropagation(); removeDecoration(d.id); }}>{icon("trash")}</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {design.decorations.length > 0 && (
                  <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`} onClick={clearDecorations}>{icon("trash")} Clear all decorations</button>
                )}
              </div>
            )}

            {leftTab === "saved" && (
              <div className={styles.savedPane}>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={saveCurrent}>{icon("save")} Save current</button>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={saveAsCopy}>{icon("copy")} Save a copy</button>
                </div>
                {saved.length === 0 ? (
                  <div className={styles.savedEmpty}>No saved bubbles yet. Press <strong>Save</strong> when you like a design.</div>
                ) : (
                  saved.map((item) => (
                    <article key={item.id} className={`${styles.savedCard} ${item.id === design.id ? styles.savedCardActive : ""}`}>
                      <button type="button" className={styles.savedPreview} onClick={() => loadSaved(item)} title="Open this design">
                        <ChatBubble
                          shape={item.design.shape}
                          side={item.design.side}
                          background={item.design.bubble.background}
                          textColor={item.design.bubble.color}
                          borderRadius={item.design.bubble.borderRadius}
                          border={item.design.bubble.border}
                          padding={item.design.bubble.padding}
                          boxShadow={item.design.bubble.boxShadow}
                          maxWidth={160}
                          minWidth={60}
                          fontFamily={item.design.bubble.fontFamily}
                          fontSize={12}
                          decorations={item.design.decorations.map(toDecoration)}
                          replaceDecorations
                          animated={false}
                        >
                          {item.design.message.slice(0, 24) || "Bubble"}
                        </ChatBubble>
                      </button>
                      <div className={styles.savedInfo}>
                        <div className={styles.savedText}>
                          <p className={styles.savedName}>{item.name}</p>
                          <p className={styles.savedMeta}>{new Date(item.updatedAt).toLocaleDateString()}</p>
                        </div>
                        <div className={styles.savedActions}>
                          <button type="button" className={styles.miniIconBtn} title="Rename" onClick={() => renameSaved(item.id)}>{icon("type")}</button>
                          <button type="button" className={styles.miniIconBtn} title="Delete" onClick={() => deleteSaved(item.id)}>{icon("trash")}</button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* CANVAS */}
        <main className={styles.canvasArea} aria-label="Canvas">
          <div className={`${styles.stageWrap} ${isDark ? styles.stageWrapDark : ""}`}
               onPointerMove={onStagePointerMove} onPointerUp={onStagePointerUp} onPointerLeave={onStagePointerUp}
               onPointerDown={() => { if (!drag) selectBubble(); }}>
            <div className={styles.stageInner} style={{ transform: `scale(${zoom})` }}>
              {design.previewMode === "canvas" ? (
                <div className={styles.bubbleWorkbench}>
                  <div className={`${styles.bubbleHit} ${design.selected.kind === "bubble" ? styles.bubbleHitSelected : ""}`}
                       onPointerDown={(e) => { e.stopPropagation(); selectBubble(); }}>
                    <div ref={surfaceRef} style={{ position: "relative", display: "inline-block" }}>
                      <ChatBubble
                        shape={design.shape}
                        side="incoming"
                        background={design.bubble.background}
                        textColor={design.bubble.color}
                        borderRadius={design.bubble.borderRadius}
                        border={design.bubble.border}
                        padding={design.bubble.padding}
                        boxShadow={design.bubble.boxShadow}
                        maxWidth={design.bubble.maxWidth}
                        minWidth={design.bubble.minWidth}
                        fontFamily={design.bubble.fontFamily}
                        fontSize={design.bubble.fontSize}
                        decorations={visibleDecorations.map(toDecoration)}
                        replaceDecorations
                        animated={false}
                      >
                        {design.message || " "}
                      </ChatBubble>
                      <div className={styles.overlayLayer} style={{ width: surfaceSize.w, height: surfaceSize.h, left: surfaceOffset.left, top: surfaceOffset.top }}>
                        {visibleDecorations.map((d0) => {
                          const d = normalizeStudioDecoration(d0);
                          const rect = resolveStudioDecorationRect(d, surfaceSize.w, surfaceSize.h);
                          const selected = design.selected.kind === "decoration" && design.selected.id === d.id;
                          return (
                            <div
                              key={d.id}
                              className={`${styles.decoOverlay} ${selected ? styles.decoOverlaySelected : ""}`}
                              style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, transform: `rotate(${num(d.rotate, 0)}deg)`, opacity: d.opacity ?? 1 }}
                              onPointerDown={(e) => onDecoPointerDownWrap(e, d.id, "move")}
                            >
                              {selected && <div className={styles.decoLabel}>{d.name}</div>}
                              {selected && (
                                <>
                                  <div className={styles.rotateStem} />
                                  <button type="button" className={styles.rotateHandle} onPointerDown={(e) => onRotatePointerDownWrap(e, d.id)} title="Rotate" aria-label="Rotate">
                                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                                      <path d="M21 3v6h-6" />
                                    </svg>
                                  </button>
                                  <div className={`${styles.decoHandle} ${styles.decoHandleSE}`} onPointerDown={(e) => onDecoPointerDownWrap(e, d.id, "resize")} />
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={styles.chatPreview} style={{ background: previewBg }}>
                  <div className={`${styles.chatRow} ${styles.chatRowIn}`}>
                    <div className={`${styles.miniMsg} ${styles.miniMsgIn}`}>Hey! How does this look?</div>
                  </div>
                  <div className={`${styles.chatRow} ${design.side === "outgoing" ? styles.chatRowOut : styles.chatRowIn}`}>
                    <ChatBubble
                      shape={design.shape}
                      side={design.side}
                      background={design.bubble.background}
                      textColor={design.bubble.color}
                      borderRadius={design.bubble.borderRadius}
                      border={design.bubble.border}
                      padding={design.bubble.padding}
                      boxShadow={design.bubble.boxShadow}
                      maxWidth={design.bubble.maxWidth}
                      minWidth={design.bubble.minWidth}
                      fontFamily={design.bubble.fontFamily}
                      fontSize={design.bubble.fontSize}
                      decorations={visibleDecorations.map(toDecoration)}
                      replaceDecorations
                      animated={false}
                    >
                      {design.message || " "}
                    </ChatBubble>
                  </div>
                  <div className={`${styles.chatRow} ${design.side === "outgoing" ? styles.chatRowIn : styles.chatRowOut}`}>
                    <div className={`${styles.miniMsg} ${design.side === "outgoing" ? styles.miniMsgIn : styles.miniMsgOut}`}>Love it. So expressive!</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.canvasHint}>
            {design.previewMode === "canvas"
              ? <>Drag to move · Corner handle to resize · <kbd>⌫</kbd> delete · <kbd>←↑→↓</kbd> nudge</>
              : <>Previewing your bubble in a conversation</>}
          </div>
          <div className={styles.zoomFloat}>
            <button type="button" className={styles.iconBtn} title="Zoom out" onClick={() => zoomBy(-0.1)}>{icon("zoomOut")}</button>
            <button type="button" className={styles.zoomLabel} onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
            <button type="button" className={styles.iconBtn} title="Zoom in" onClick={() => zoomBy(0.1)}>{icon("zoomIn")}</button>
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside className={`${styles.sidebar} ${styles.rightPanel} ${mobilePanel === "right" ? styles.mobileShow : ""}`}>
          <div className={styles.panelTabs} role="tablist">
            <button type="button" role="tab" aria-selected={rightTab === "design"} className={`${styles.panelTab} ${rightTab === "design" ? styles.panelTabActive : ""}`} onClick={() => setRightTab("design")}>Design</button>
            <button type="button" role="tab" aria-selected={rightTab === "code"} className={`${styles.panelTab} ${rightTab === "code" ? styles.panelTabActive : ""}`} onClick={() => setRightTab("code")}>Code</button>
            <span className={styles.selectionTag}>{selectionLabel}</span>
          </div>

          <div className={styles.panelScroll}>
            {rightTab === "design" && (
              <>
                {selectedDecoration && (() => {
                  const d = normalizeStudioDecoration(selectedDecoration);
                  const anchor = getDecorationAnchor(d);
                  const padBase = typeof d.padding === "number" ? d.padding : 0;
                  const padLinked = d.paddingTop == null && d.paddingRight == null && d.paddingBottom == null && d.paddingLeft == null;
                  const pTop = typeof d.paddingTop === "number" ? d.paddingTop : padBase;
                  const pRight = typeof d.paddingRight === "number" ? d.paddingRight : padBase;
                  const pBottom = typeof d.paddingBottom === "number" ? d.paddingBottom : padBase;
                  const pLeft = typeof d.paddingLeft === "number" ? d.paddingLeft : padBase;
                  const aspect = d.naturalAspect ?? ((num(d.width, 72) / Math.max(1, num(d.height, num(d.width, 72)))) || 1);
                  const setPad = (side: "top"|"right"|"bottom"|"left", value: number) => {
                    if (padLinked) {
                      updateDecoration(d.id, { padding: value, paddingTop: undefined, paddingRight: undefined, paddingBottom: undefined, paddingLeft: undefined });
                    } else {
                      const next = { paddingTop: pTop, paddingRight: pRight, paddingBottom: pBottom, paddingLeft: pLeft, [side === "top" ? "paddingTop" : side === "right" ? "paddingRight" : side === "bottom" ? "paddingBottom" : "paddingLeft"]: value } as any;
                      updateDecoration(d.id, { padding: undefined, ...next });
                    }
                  };
                  const togglePadLink = () => {
                    if (padLinked) {
                      updateDecoration(d.id, { padding: undefined, paddingTop: padBase, paddingRight: padBase, paddingBottom: padBase, paddingLeft: padBase });
                    } else {
                      updateDecoration(d.id, { padding: pTop, paddingTop: undefined, paddingRight: undefined, paddingBottom: undefined, paddingLeft: undefined });
                    }
                  };
                  const anchorBtn = (id: string, label: string) => (
                    <button key={id} type="button" className={`${styles.alignCell} ${anchor === id ? styles.alignCellActive : ""}`} aria-label={label} title={label} aria-pressed={anchor === id} onClick={() => setDecorationAnchor(d.id, id as any)}>
                      <span className={styles.alignDot} />
                    </button>
                  );
                  return (
                  <Group title="Position" icon={icon("canvas")}>
                    <div className={styles.field}>
                      <label>Alignment</label>
                      <div className={styles.alignGrid} role="group" aria-label="Alignment">
                        {anchorBtn("top-left","Top left")}
                        {anchorBtn("top","Top center")}
                        {anchorBtn("top-right","Top right")}
                        {anchorBtn("left","Center left")}
                        {anchorBtn("center","Center")}
                        {anchorBtn("right","Center right")}
                        {anchorBtn("bottom-left","Bottom left")}
                        {anchorBtn("bottom","Bottom center")}
                        {anchorBtn("bottom-right","Bottom right")}
                      </div>
                      <p className={styles.helpText}>Anchors the image so it stays in place when the bubble grows or shrinks.</p>
                    </div>
                    <div className={styles.fieldRow}>
                      <NumField label="Offset X" value={num(d.x, 0)} onChange={(v) => updateDecoration(d.id, { x: v, anchor: d.anchor })} />
                      <NumField label="Offset Y" value={num(d.y, 0)} onChange={(v) => updateDecoration(d.id, { y: v, anchor: d.anchor })} />
                    </div>
                  </Group>
                  );
                })()}

                {selectedDecoration && (() => {
                  const d = normalizeStudioDecoration(selectedDecoration);
                  const padBase = typeof d.padding === "number" ? d.padding : 0;
                  const padLinked = d.paddingTop == null && d.paddingRight == null && d.paddingBottom == null && d.paddingLeft == null;
                  const pTop = typeof d.paddingTop === "number" ? d.paddingTop : padBase;
                  const pRight = typeof d.paddingRight === "number" ? d.paddingRight : padBase;
                  const pBottom = typeof d.paddingBottom === "number" ? d.paddingBottom : padBase;
                  const pLeft = typeof d.paddingLeft === "number" ? d.paddingLeft : padBase;
                  const setPad = (side: "top"|"right"|"bottom"|"left", value: number) => {
                    if (padLinked) {
                      updateDecoration(d.id, { padding: value, paddingTop: undefined, paddingRight: undefined, paddingBottom: undefined, paddingLeft: undefined });
                    } else {
                      const next = { paddingTop: pTop, paddingRight: pRight, paddingBottom: pBottom, paddingLeft: pLeft, [side === "top" ? "paddingTop" : side === "right" ? "paddingRight" : side === "bottom" ? "paddingBottom" : "paddingLeft"]: value } as any;
                      updateDecoration(d.id, { padding: undefined, ...next });
                    }
                  };
                  const togglePadLink = () => {
                    if (padLinked) {
                      updateDecoration(d.id, { padding: undefined, paddingTop: padBase, paddingRight: padBase, paddingBottom: padBase, paddingLeft: padBase });
                    } else {
                      const avg = Math.round((pTop + pRight + pBottom + pLeft) / 4);
                      updateDecoration(d.id, { padding: avg, paddingTop: undefined, paddingRight: undefined, paddingBottom: undefined, paddingLeft: undefined });
                    }
                  };
                  return (
                  <Group title="Spacing" icon={icon("layers")}>
                    <div className={styles.inlineRow}>
                      <button type="button" className={`${styles.smallBtn} ${padLinked ? styles.smallBtnActive : ""}`} onClick={togglePadLink}>{padLinked ? "Linked" : "Unlinked"}</button>
                      <span className={styles.miniLabel}>{padLinked ? "Same padding on all sides" : "Adjust each side"}</span>
                    </div>
                    {padLinked ? (
                      <div className={styles.field}>
                        <div className={styles.labelRow}><label>Padding</label><span className={styles.valuePill}>{Math.round(padBase)}px</span></div>
                        <input type="range" min={0} max={80} value={padBase} onChange={(e) => setPad("top", Number(e.target.value))} />
                      </div>
                    ) : (
                      <div className={styles.padGrid}>
                        <NumField label="Top" value={pTop} min={0} max={120} onChange={(v) => setPad("top", v)} />
                        <NumField label="Right" value={pRight} min={0} max={120} onChange={(v) => setPad("right", v)} />
                        <NumField label="Bottom" value={pBottom} min={0} max={120} onChange={(v) => setPad("bottom", v)} />
                        <NumField label="Left" value={pLeft} min={0} max={120} onChange={(v) => setPad("left", v)} />
                      </div>
                    )}
                  </Group>
                  );
                })()}

                {selectedDecoration && (() => {
                  const d = normalizeStudioDecoration(selectedDecoration);
                  const rotate = num(d.rotate, 0);
                  return (
                  <Group title="Transform" icon={icon("reset")}>
                    <div className={styles.field}>
                      <div className={styles.labelRow}><label>Rotation</label><span className={styles.valuePill}>{Math.round(rotate)}°</span></div>
                      <input type="range" min={-180} max={180} value={rotate} onChange={(e) => updateDecoration(d.id, { rotate: Number(e.target.value) })} />
                    </div>
                    <div className={styles.fieldRow}>
                      <NumField label="Angle" value={rotate} min={-180} max={180} onChange={(v) => updateDecoration(d.id, { rotate: clamp(v, -180, 180) })} />
                      <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => updateDecoration(d.id, { rotate: 0 })}>Reset</button>
                    </div>
                    <div className={styles.segRow}>
                      <button type="button" className={styles.segBtn} onClick={() => updateDecoration(d.id, { rotate: Math.round(rotate - 15) })}>-15°</button>
                      <button type="button" className={styles.segBtn} onClick={() => updateDecoration(d.id, { rotate: Math.round(rotate + 15) })}>+15°</button>
                      <button type="button" className={`${styles.segBtn} ${d.flipX ? styles.segBtnActive : ""}`} onClick={() => updateDecoration(d.id, { flipX: !d.flipX })}>Flip H</button>
                      <button type="button" className={`${styles.segBtn} ${d.flipY ? styles.segBtnActive : ""}`} onClick={() => updateDecoration(d.id, { flipY: !d.flipY })}>Flip V</button>
                    </div>
                  </Group>
                  );
                })()}

                {selectedDecoration && (() => {
                  const d = normalizeStudioDecoration(selectedDecoration);
                  const w = num(d.width, 72);
                  const h = num(d.height, w);
                  const aspect = d.naturalAspect ?? (w / Math.max(1, h)) ?? 1;
                  const lock = d.lockAspectRatio !== false;
                  return (
                  <Group title="Size" icon={icon("image")}>
                    <div className={styles.fieldRow}>
                      <NumField label="W" value={w} min={12} max={600} onChange={(v) => {
                        const width = clamp(v, 12, 600);
                        updateDecoration(d.id, { width: Math.round(width), height: lock ? Math.round(width / Math.max(0.1, aspect)) : Math.round(h) });
                      }} />
                      <NumField label="H" value={h} min={12} max={600} onChange={(v) => {
                        const height = clamp(v, 12, 600);
                        updateDecoration(d.id, { height: Math.round(height), width: lock ? Math.round(height * Math.max(0.1, aspect)) : Math.round(w) });
                      }} />
                    </div>
                    <div className={styles.inlineRow}>
                      <button type="button" className={`${styles.smallBtn} ${lock ? styles.smallBtnActive : ""}`} onClick={() => updateDecoration(d.id, { lockAspectRatio: !lock, naturalAspect: aspect })}>{lock ? "Aspect locked" : "Aspect free"}</button>
                      <button type="button" className={styles.smallBtn} onClick={() => {
                        const natW = d.naturalAspect && d.height ? Math.round(num(d.height, h) * d.naturalAspect) : Math.round(w);
                        updateDecoration(d.id, { width: natW, height: Math.round(natW / Math.max(0.1, aspect)), naturalAspect: aspect });
                      }}>Reset size</button>
                    </div>
                    <div className={styles.field}>
                      <div className={styles.labelRow}><label>Opacity</label><span className={styles.valuePill}>{Math.round(num(d.opacity, 1) * 100)}%</span></div>
                      <input type="range" min={10} max={100} value={Math.round(num(d.opacity, 1) * 100)} onChange={(e) => updateDecoration(d.id, { opacity: Number(e.target.value) / 100 })} />
                    </div>
                    <div className={styles.segRow}>
                      <button type="button" className={styles.segBtn} onClick={() => bringToFront(d.id)}>Front</button>
                      <button type="button" className={styles.segBtn} onClick={() => sendToBack(d.id)}>Back</button>
                      <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`} onClick={() => removeDecoration(d.id)}>{icon("trash")} Remove</button>
                    </div>
                  </Group>
                  );
                })()}

                <Group title="Message" icon={icon("chat")}>
                  <div className={styles.field}>
                    <textarea aria-label="Message text" rows={3} value={design.message} onChange={(e) => patchDesign({ message: e.target.value }, false)} />
                  </div>
                  <div className={styles.segRow}>
                    <button type="button" className={styles.segBtn} onClick={() => patchDesign({ message: "Hi!" })}>Short</button>
                    <button type="button" className={styles.segBtn} onClick={() => patchDesign({ message: "Can't wait to see you later!" })}>Medium</button>
                    <button type="button" className={styles.segBtn} onClick={() => patchDesign({ message: "This is a longer message to test wrapping, spacing, and how your decorations behave when the bubble grows." })}>Long</button>
                  </div>
                  <div className={styles.field}>
                    <label>Side</label>
                    <div className={styles.segRow}>
                      <button type="button" className={`${styles.segBtn} ${design.side === "incoming" ? styles.segBtnActive : ""}`} onClick={() => patchDesign({ side: "incoming" })}>Incoming</button>
                      <button type="button" className={`${styles.segBtn} ${design.side === "outgoing" ? styles.segBtnActive : ""}`} onClick={() => patchDesign({ side: "outgoing" })}>Outgoing</button>
                    </div>
                  </div>
                </Group>

                <Group title="Fill & stroke" icon={icon("palette")}>
                  <div className={styles.fieldRow}>
                    <ColorField label="Fill" value={asHex(design.bubble.background, "#fff0c2")} onChange={(v) => updateBubble({ background: v })} />
                    <ColorField label="Text" value={asHex(design.bubble.color, "#352817")} onChange={(v) => updateBubble({ color: v })} />
                  </div>
                  <div className={styles.fieldRow}>
                    <ColorField label="Stroke" value={borderColorFrom(design.bubble.border) ?? "#f0d98a"} onChange={(v) => updateBubble({ border: `${borderWidthFrom(design.bubble.border)}px solid ${v}` })} />
                    <NumField label="Width" value={borderWidthFrom(design.bubble.border)} min={0} max={8} onChange={(v) => updateBubble({ border: `${v}px solid ${borderColorFrom(design.bubble.border) ?? "#f0d98a"}` })} />
                  </div>
                </Group>

                <Group title="Shape" icon={icon("canvas")}>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Corner radius</label><span className={styles.valuePill}>{numPx(design.bubble.borderRadius, 24)}px</span></div>
                    <input type="range" min={0} max={48} value={numPx(design.bubble.borderRadius, 24)} onChange={(e) => updateBubble({ borderRadius: `${e.target.value}px` })} />
                  </div>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Padding</label><span className={styles.valuePill}>{numPx(design.bubble.padding, 18)}px</span></div>
                    <input type="range" min={8} max={36} value={numPx(design.bubble.padding, 18)} onChange={(e) => { const v = Number(e.target.value); updateBubble({ padding: `${Math.round(v * 0.75)}px ${v}px` }); }} />
                  </div>
                  <div className={styles.field}>
                    <label>Shadow</label>
                    <select value={design.bubble.boxShadow ?? "none"} onChange={(e) => updateBubble({ boxShadow: e.target.value })}>
                      <option value="none">None</option>
                      <option value="0 4px 12px rgba(0,0,0,0.08)">Soft</option>
                      <option value="0 8px 24px rgba(0,0,0,0.10)">Medium</option>
                      <option value="0 14px 34px rgba(0,0,0,0.16)">Strong</option>
                    </select>
                  </div>
                </Group>

                <Group title="Text" icon={icon("type")}>
                  <div className={styles.field}>
                    <select aria-label="Font family" value={design.bubble.fontFamily ?? '"DM Sans", sans-serif'} onChange={(e) => updateBubble({ fontFamily: e.target.value })}>
                      <option value='"DM Sans", sans-serif'>DM Sans</option>
                      <option value='"Fredoka", sans-serif'>Fredoka</option>
                      <option value='Georgia, serif'>Georgia</option>
                      <option value='"IBM Plex Mono", monospace'>IBM Plex Mono</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Size</label><span className={styles.valuePill}>{numPx(design.bubble.fontSize, 16)}px</span></div>
                    <input type="range" min={12} max={28} value={numPx(design.bubble.fontSize, 16)} onChange={(e) => updateBubble({ fontSize: Number(e.target.value) })} />
                  </div>
                </Group>

                <div className={styles.panelFooter}>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={resetDesign}>{icon("reset")} Reset design</button>
                </div>
              </>
            )}

            {rightTab === "code" && (
              <div className={styles.exportBox}>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnPrimary}`} onClick={copyExample}>{icon("copy")} {copied ? "Copied!" : "Copy React code"}</button>
                </div>
                <pre className={styles.codeBlock}>{exampleCode}</pre>
                <p className={styles.inlineNote}>The React example uses placeholder <code>/assets/...</code> paths. Replace them with your real files.</p>
                <div className={styles.divider} />
                <p className={styles.groupLabel}>Design file</p>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={exportJson}>{icon("download")} Export JSON</button>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => importRef.current?.click()}>{icon("upload")} Import JSON</button>
                  <input ref={importRef} className={styles.hiddenInput} type="file" accept="application/json" onChange={(e) => void importJson(e.target.files?.[0] ?? null)} />
                </div>
                <p className={styles.inlineNote}>Exported JSON includes uploaded image data, so it opens anywhere.</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile: switch between the two panels under the canvas */}
      <nav className={styles.mobileBar} aria-label="Panels">
        <button type="button" className={`${styles.mobileTab} ${mobilePanel === "left" ? styles.mobileTabActive : ""}`} onClick={() => setMobilePanel("left")}>{icon("layers")} Build</button>
        <button type="button" className={`${styles.mobileTab} ${mobilePanel === "right" ? styles.mobileTabActive : ""}`} onClick={() => setMobilePanel("right")}>{icon("palette")} Design</button>
      </nav>
    </div>
  );
}

function Group(props: { title: string; icon?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className={styles.group}>
      <button type="button" className={styles.groupHead} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className={styles.groupTitle}>{props.icon}{props.title}</span>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}>{icon("chevron")}</span>
      </button>
      {open && <div className={styles.groupBody}>{props.children}</div>}
    </section>
  );
}

function NumField(props: { label: string; value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return (
    <label className={styles.numField}>
      <span>{props.label}</span>
      <input type="number" value={Math.round(props.value)} min={props.min} max={props.max} onChange={(e) => props.onChange(Number(e.target.value))} />
    </label>
  );
}

function ColorField(props: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className={styles.colorField}>
      <span className={styles.colorChip} style={{ background: props.value }}>
        <input type="color" value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      </span>
      <span className={styles.colorMeta}>
        <span className={styles.colorLabel}>{props.label}</span>
        <span className={styles.colorHex}>{props.value.toUpperCase()}</span>
      </span>
    </label>
  );
}

function LogoMark() {
  return (
    <svg className={styles.logoMark} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 4h20a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H14l-6 5v-5H6a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="currentColor" />
      <circle cx="11.5" cy="14" r="2" fill="#fff" />
      <circle cx="20.5" cy="14" r="2" fill="#fff" />
      <path d="M13 18.5c1.6 1.4 4.4 1.4 6 0" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function asHex(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}
function numPx(value: unknown, fallback: number): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const m = value.match(/([\d.]+)/);
    if (m) return Number(m[1]);
  }
  return fallback;
}
function borderWidthFrom(border: unknown): number {
  if (typeof border !== "string") return 2;
  const m = border.match(/([\d.]+)px/);
  return m ? Number(m[1]) : 2;
}
function borderColorFrom(border: unknown): string | null {
  if (typeof border !== "string") return null;
  const m = border.match(/#[0-9a-fA-F]{3,6}/);
  return m ? m[0] : null;
}
function isDarkColor(color: string): boolean {
  const m = color.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!m || !m[1]) return true;
  const hex = m[1];
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma < 140;
}
