import { useEffect, useMemo, useRef, useState, type PointerEvent as RP } from "react";
import { ChatBubble, getBubbleStyle, BUILT_IN_STYLE_IDS } from "expressive-chat-bubbles";
import type { StudioAsset, StudioDecoration, StudioDesign, StudioPreviewMode, SavedDesignRecord } from "./studioTypes";
import { clamp, cloneDesign, defaultDesign, downloadBlob, fileToDataUrl, loadImageSize, makeReactExample, toDecoration, uid } from "./studioUtils";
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
  | { kind: "move"; id: string; startX: number; startY: number; originLeft: number; originTop: number }
  | { kind: "resize"; id: string; startX: number; startY: number; originW: number; originH: number; originLeft: number; originTop: number };

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function icon(name: string): string {
  // tiny inline text icons to avoid dependency issues; visually simple.
  const map: Record<string, string> = {
    upload: "↑", image: "🖼", layers: "≡", palette: "◐", type: "T", chat: "💬",
    canvas: "▣", zoomIn: "+", zoomOut: "−", reset: "⟲", trash: "🗑", copy: "⎘",
    save: "💾", plus: "＋", undo: "↶", redo: "↷", eye: "👁", down: "▾", up: "▴",
  };
  return map[name] ?? "•";
}

export function BubbleStudio() {
  const [design, setDesign] = useState<StudioDesign>(() => defaultDesign());
  const [assets, setAssets] = useState<StudioAsset[]>(BUILTIN_ASSETS);
  const [saved, setSaved] = useState<SavedDesignRecord[]>(() => loadSavedDesigns());
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    assets: true, characters: false, decorations: true, layers: true, background: true,
    appearance: true, typography: false, chat: true, export: true,
  });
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
    // place near top-left of bubble with sensible size
    const baseW = asset.width && asset.height ? Math.min(90, Math.max(40, asset.width * 0.35)) : 72;
    const deco: StudioDecoration = {
      id: uid("deco"),
      assetId: asset.id,
      name: asset.name.replace(/\.[^.]+$/, ""),
      src: asset.src,
      alt: "",
      left: 10 + (design.decorations.length % 5) * 14,
      top: -18 - (design.decorations.length % 3) * 8,
      width: Math.round(baseW),
      rotate: 0,
      opacity: 1,
      zIndex: 4 + design.decorations.length,
    };
    commit({ ...design, decorations: [...design.decorations, deco], selected: { kind: "decoration", id: deco.id } });
  }

  function removeDecoration(id: string) {
    const next = design.decorations.filter((d) => d.id !== id);
    commit({ ...design, decorations: next, selected: { kind: "bubble" } });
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
    const d = design.decorations.find((x) => x.id === id);
    if (!d) return;
    const originLeft = num(d.left, 0);
    const originTop = num(d.top, 0);
    const originW = num(d.width, 72);
    const originH = num(d.height, originW);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag(kind === "move"
      ? { kind: "move", id, startX: e.clientX, startY: e.clientY, originLeft, originTop }
      : { kind: "resize", id, startX: e.clientX, startY: e.clientY, originW, originH, originLeft, originTop });
  }

  function onStagePointerMove(e: RP<HTMLDivElement>) {
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    if (drag.kind === "move") {
      const left = clamp(drag.originLeft + dx, -180, surfaceSize.w + 120);
      const top = clamp(drag.originTop + dy, -180, surfaceSize.h + 120);
      setDesign((d) => ({ ...d, decorations: d.decorations.map((x) => x.id === drag.id ? { ...x, left, top, anchor: undefined, x: undefined, y: undefined, right: undefined, bottom: undefined } : x) }));
    } else {
      const w = clamp(drag.originW + dx, 18, 260);
      const h = clamp(drag.originH + dy, 18, 260);
      setDesign((d) => ({ ...d, decorations: d.decorations.map((x) => x.id === drag.id ? { ...x, width: Math.round(w), height: Math.round(h) } : x) }));
    }
  }

  function onStagePointerUp(e: RP<HTMLDivElement>) {
    if (!drag) return;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    setDrag(null);
    setDesign((d) => ({ ...d, updatedAt: Date.now() }));
  }

  function beginDragSnapshot() {
    setHistory((h) => [...h.slice(-40), cloneDesign(design)]);
    setFuture([]);
  }
  function onDecoPointerDownWrap(e: RP<HTMLDivElement>, id: string, kind: "move" | "resize") {
    beginDragSnapshot();
    onDecoPointerDown(e, id, kind);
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
    setDesign({ ...cloneDesign(record.design), selected: { kind: "bubble" } });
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
      setDesign({ ...defaultDesign(), ...parsed.design, id: uid("design"), selected: { kind: "bubble" } });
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

  function normalizeDecorationForCanvas(d: StudioDecoration, surfaceW: number, surfaceH: number): StudioDecoration {
    let left = typeof d.left === "number" ? d.left : undefined;
    let top = typeof d.top === "number" ? d.top : undefined;
    const w = typeof d.width === "number" ? d.width : 64;
    const h = typeof d.height === "number" ? d.height : w;
    const x = typeof d.x === "number" ? d.x : 0;
    const y = typeof d.y === "number" ? d.y : 0;
    if (left == null || top == null) {
      switch (d.anchor) {
        case "top-left": left = x; top = y; break;
        case "top-right": left = surfaceW - w + x; top = y; break;
        case "bottom-left": left = x; top = surfaceH - h + y; break;
        case "bottom-right": left = surfaceW - w + x; top = surfaceH - h + y; break;
        case "top": left = surfaceW / 2 - w / 2 + x; top = y; break;
        case "bottom": left = surfaceW / 2 - w / 2 + x; top = surfaceH - h + y; break;
        case "left": left = x; top = surfaceH / 2 - h / 2 + y; break;
        case "right": left = surfaceW - w + x; top = surfaceH / 2 - h / 2 + y; break;
        case "center": left = surfaceW / 2 - w / 2 + x; top = surfaceH / 2 - h / 2 + y; break;
        default: left = x; top = y; break;
      }
    }
    if (typeof d.right === "number") left = surfaceW - w - d.right;
    if (typeof d.bottom === "number") top = surfaceH - h - d.bottom;
    if (typeof d.left === "number") left = d.left;
    if (typeof d.top === "number") top = d.top;
    return { ...d, left: Math.round(left ?? 0), top: Math.round(top ?? 0), anchor: undefined, x: undefined, y: undefined, right: undefined, bottom: undefined };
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

  return (
    <div>
      <div className={styles.studio}>
        {/* LEFT */}
        <aside className={styles.panel}>
          <div className={styles.panelInner}>
            <div className={styles.panelHeader}>
              <div>
                <h3 className={styles.panelTitle}>Assets & tools</h3>
                <p className={styles.subtle}>Build your character</p>
              </div>
            </div>
            <div className={styles.stack}>
              <Section title="My Assets" icon={icon("image")} open={!!openSections.assets} onToggle={() => setOpenSections(s => ({ ...s, assets: !s.assets }))}>
                <div className={styles.stack}>
                  <button className={styles.uploadBtn} onClick={() => fileRef.current?.click()} type="button">
                    <span>{icon("upload")}</span> Upload images
                  </button>
                  <input ref={fileRef} className={styles.hiddenInput} type="file" accept={ACCEPT} multiple onChange={(e) => void handleUpload(e.target.files)} />
                  <p className={styles.muted}>PNG, JPG, JPEG, WebP. Transparent PNG works great for character parts.</p>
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
                </div>
              </Section>

              <Section title="Characters" icon="☺" open={!!openSections.characters} onToggle={() => setOpenSections(s => ({ ...s, characters: !s.characters }))}>
                <div className={styles.stack}>
                  <p className={styles.muted}>Start from a built-in style, then customize it freely.</p>
                  <div className={styles.presetRow}>
                    {BUILT_IN_STYLE_IDS.map((id) => {
                      const st = getBubbleStyle(id);
                      return <button key={id} type="button" className={styles.presetBtn} onClick={() => applyBuiltinCharacter(id)}>{st?.name ?? id}</button>;
                    })}
                  </div>
                </div>
              </Section>

              <Section title="Decorations" icon="✦" open={!!openSections.decorations} onToggle={() => setOpenSections(s => ({ ...s, decorations: !s.decorations }))}>
                <div className={styles.stack}>
                  <p className={styles.muted}>Click an asset to add it. Then drag it on the canvas.</p>
                  <div className={styles.btnRow}>
                    <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => { const a = assets[0]; if (a) addDecorationFromAsset(a); else fileRef.current?.click(); }}>{icon("plus")} Add selected asset</button>
                    <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`} onClick={clearDecorations} disabled={design.decorations.length === 0}>{icon("trash")} Clear all</button>
                  </div>
                </div>
              </Section>

              <Section title="Layers" icon={icon("layers")} open={!!openSections.layers} onToggle={() => setOpenSections(s => ({ ...s, layers: !s.layers }))}>
                {design.decorations.length === 0 ? (
                  <p className={styles.muted}>No decorations yet. Add an image to see layers.</p>
                ) : (
                  <div className={styles.layersList}>
                    {design.decorations.slice().sort((a,b)=>num(b.zIndex,2)-num(a.zIndex,2)).map((d) => (
                      <div key={d.id} className={`${styles.layerItem} ${design.selected.kind === "decoration" && design.selected.id === d.id ? styles.layerItemActive : ""}`} onClick={() => selectDecoration(d.id)} role="button" tabIndex={0} onKeyDown={(e)=>{if(e.key==='Enter')selectDecoration(d.id);}}>
                        <img className={styles.layerThumb} src={d.src} alt="" />
                        <span className={styles.layerName}>{d.name}</span>
                        <div className={styles.layerActions}>
                          <button type="button" className={styles.miniIconBtn} title="Bring forward" onClick={(e)=>{e.stopPropagation(); moveLayer(d.id, 1);}}>↑</button>
                          <button type="button" className={styles.miniIconBtn} title="Send backward" onClick={(e)=>{e.stopPropagation(); moveLayer(d.id, -1);}}>↓</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              <Section title="Canvas background" icon={icon("palette")} open={!!openSections.background} onToggle={() => setOpenSections(s => ({ ...s, background: !s.background }))}>
                <div className={styles.stack}>
                  <div className={styles.field}>
                    <label>Preview background</label>
                    <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(design.chatBackground) ? design.chatBackground : "#2a2a2a"} onChange={(e) => patchDesign({ chatBackground: e.target.value }, false)} />
                  </div>
                  <div className={styles.presetRow}>
                    {["#2a2a2a", "#f5efe6", "#e8f1ff", "#1f2a1f"].map((c) => (
                      <button key={c} type="button" className={`${styles.presetBtn} ${design.chatBackground === c ? styles.presetBtnActive : ""}`} onClick={() => patchDesign({ chatBackground: c })}>{c}</button>
                    ))}
                  </div>
                </div>
              </Section>
            </div>
          </div>
        </aside>

        {/* CENTER */}
        <main className={`${styles.panel} ${styles.canvasPanel}`}>
          <div className={styles.canvasTop}>
            <div className={styles.modeTabs}>
              <button type="button" className={`${styles.modeTab} ${design.previewMode === "canvas" ? styles.modeTabActive : ""}`} onClick={() => patchDesign({ previewMode: "canvas" }, false)}>{icon("canvas")} Bubble Canvas</button>
              <button type="button" className={`${styles.modeTab} ${design.previewMode === "chat" ? styles.modeTabActive : ""}`} onClick={() => patchDesign({ previewMode: "chat" }, false)}>{icon("chat")} Chat Preview</button>
            </div>
            <div className={styles.canvasToolbar}>
              <button type="button" className={styles.iconBtn} title="Undo" onClick={undo} disabled={history.length === 0}>{icon("undo")}</button>
              <button type="button" className={styles.iconBtn} title="Redo" onClick={redo} disabled={future.length === 0}>{icon("redo")}</button>
              <span style={{ width: 1, height: 20, background: "rgba(26,22,18,0.12)" }} />
              <button type="button" className={styles.iconBtn} title="Zoom out" onClick={() => setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), 0.5, 2))}>{icon("zoomOut")}</button>
              <span className={styles.zoomLabel}>{Math.round(zoom * 100)}%</span>
              <button type="button" className={styles.iconBtn} title="Zoom in" onClick={() => setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), 0.5, 2))}>{icon("zoomIn")}</button>
              <button type="button" className={styles.iconBtn} title="Reset zoom" onClick={() => setZoom(1)}>{icon("reset")}</button>
            </div>
          </div>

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
                      {/* selection overlays */}
                      <div className={styles.overlayLayer} style={{ width: surfaceSize.w, height: surfaceSize.h, left: surfaceOffset.left, top: surfaceOffset.top }}>
                        {visibleDecorations.map((d) => {
                          const left = num(d.left, 0);
                          const top = num(d.top, 0);
                          const w = num(d.width, 64);
                          const h = num(d.height, w);
                          const selected = design.selected.kind === "decoration" && design.selected.id === d.id;
                          return (
                            <div key={d.id}
                              className={`${styles.decoOverlay} ${selected ? styles.decoOverlaySelected : ""}`}
                              style={{ left, top, width: w, height: h, transform: `rotate(${num(d.rotate,0)}deg)`, opacity: d.opacity ?? 1 }}
                              onPointerDown={(e) => onDecoPointerDownWrap(e, d.id, "move")}>
                              {selected && <div className={styles.decoLabel}>{d.name}</div>}
                              {selected && <div className={`${styles.decoHandle} ${styles.decoHandleSE}`} onPointerDown={(e) => onDecoPointerDownWrap(e, d.id, "resize")} />}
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
                  <div className={`${styles.chatRow} ${design.side === "outgoing" ? styles.chatRowOut : styles.chatRowIn}`}>
                    <div className={`${styles.miniMsg} ${styles.miniMsgOut}`} style={{opacity:0.85, fontSize:'0.78rem'}}>Try switching side / length above</div>
                  </div>
                  <div className={`${styles.chatRow} ${design.side === "outgoing" ? styles.chatRowIn : styles.chatRowOut}`}>
                    <div className={`${styles.miniMsg} ${design.side === "outgoing" ? styles.miniMsgIn : styles.miniMsgOut}`}>Love it. So expressive!</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.canvasFooter}>
            <p className={styles.hint}>
              {design.previewMode === "canvas"
                ? "Tip: click an asset to add it, then drag to position. Resize with the corner handle. Canvas edits in incoming layout; use Chat Preview for outgoing."
                : "Chat preview shows your bubble in a conversation context."}
              {notice ? ` — ${notice}` : ""}
            </p>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={resetDesign}>Reset</button>
              <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={newDesign}>New design</button>
              <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnPrimary}`} onClick={saveCurrent}>{icon("save")} Save bubble</button>
            </div>
          </div>
        </main>

        {/* RIGHT */}
        <aside className={styles.panel}>
          <div className={styles.panelInner}>
            <div className={styles.panelHeader}>
              <div>
                <h3 className={styles.panelTitle}>Properties</h3>
                <p className={styles.subtle}>Selected: {selectionLabel}</p>
              </div>
            </div>

            <div className={styles.stack}>
              <Section title="Message & preview" icon={icon("chat")} open={!!openSections.chat} onToggle={() => setOpenSections(s => ({ ...s, chat: !s.chat }))}>
                <div className={styles.stack}>
                  <div className={styles.field}>
                    <label>Message text</label>
                    <textarea rows={3} value={design.message} onChange={(e) => patchDesign({ message: e.target.value }, false)} />
                  </div>
                  <div className={styles.presetRow}>
                    <button type="button" className={styles.presetBtn} onClick={() => patchDesign({ message: "Hi!" })}>Short</button>
                    <button type="button" className={styles.presetBtn} onClick={() => patchDesign({ message: "Can't wait to see you later!" })}>Medium</button>
                    <button type="button" className={styles.presetBtn} onClick={() => patchDesign({ message: "This is a longer message to test wrapping, spacing, and how your decorations behave when the bubble grows." })}>Long</button>
                  </div>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <label>Side</label>
                      <select value={design.side} onChange={(e) => patchDesign({ side: e.target.value as "incoming" | "outgoing" })}>
                        <option value="incoming">Incoming</option>
                        <option value="outgoing">Outgoing</option>
                      </select>
                    </div>
                    <div className={styles.field}>
                      <label>Preview mode</label>
                      <select value={design.previewMode} onChange={(e) => patchDesign({ previewMode: e.target.value as StudioPreviewMode }, false)}>
                        <option value="canvas">Canvas</option>
                        <option value="chat">Chat</option>
                      </select>
                    </div>
                  </div>
                </div>
              </Section>

              <Section title="Bubble appearance" icon={icon("palette")} open={!!openSections.appearance} onToggle={() => setOpenSections(s => ({ ...s, appearance: !s.appearance }))}>
                <div className={styles.stack}>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}><label>Background</label><input type="color" value={asHex(design.bubble.background, "#fff0c2")} onChange={(e) => updateBubble({ background: e.target.value })} /></div>
                    <div className={styles.field}><label>Text color</label><input type="color" value={asHex(design.bubble.color, "#352817")} onChange={(e) => updateBubble({ color: e.target.value })} /></div>
                  </div>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}><label>Border color</label><input type="color" value={borderColorFrom(design.bubble.border) ?? "#f0d98a"} onChange={(e) => updateBubble({ border: `${borderWidthFrom(design.bubble.border)}px solid ${e.target.value}` })} /></div>
                    <div className={styles.field}><label>Border width</label><input type="range" min={0} max={8} value={borderWidthFrom(design.bubble.border)} onChange={(e) => updateBubble({ border: `${e.target.value}px solid ${borderColorFrom(design.bubble.border) ?? "#f0d98a"}` })} /></div>
                  </div>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Corner radius</label><span className={styles.valuePill}>{numPx(design.bubble.borderRadius, 24)}px</span></div>
                    <input type="range" min={0} max={48} value={numPx(design.bubble.borderRadius, 24)} onChange={(e) => updateBubble({ borderRadius: `${e.target.value}px` })} />
                  </div>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Padding</label><span className={styles.valuePill}>{numPx(design.bubble.padding, 18)}px</span></div>
                    <input type="range" min={8} max={36} value={numPx(design.bubble.padding, 18)} onChange={(e) => { const v = Number(e.target.value); updateBubble({ padding: `${Math.round(v*0.75)}px ${v}px` }); }} />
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
                </div>
              </Section>

              <Section title="Typography" icon={icon("type")} open={!!openSections.typography} onToggle={() => setOpenSections(s => ({ ...s, typography: !s.typography }))}>
                <div className={styles.stack}>
                  <div className={styles.field}>
                    <label>Font family</label>
                    <select value={design.bubble.fontFamily ?? '"DM Sans", sans-serif'} onChange={(e) => updateBubble({ fontFamily: e.target.value })}>
                      <option value='"DM Sans", sans-serif'>DM Sans</option>
                      <option value='"Fredoka", sans-serif'>Fredoka</option>
                      <option value='Georgia, serif'>Georgia</option>
                      <option value='"IBM Plex Mono", monospace'>IBM Plex Mono</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <div className={styles.labelRow}><label>Font size</label><span className={styles.valuePill}>{numPx(design.bubble.fontSize, 16)}px</span></div>
                    <input type="range" min={12} max={28} value={numPx(design.bubble.fontSize, 16)} onChange={(e) => updateBubble({ fontSize: Number(e.target.value) })} />
                  </div>
                </div>
              </Section>

              {selectedDecoration && (
                <Section title="Decoration" icon="✦" open={true} onToggle={() => {}}>
                  <div className={styles.stack}>
                    <div className={styles.fieldRow}>
                      <div className={styles.field}><label>Width</label><input type="number" value={Math.round(num(selectedDecoration.width, 72))} onChange={(e) => updateDecoration(selectedDecoration.id, { width: Number(e.target.value) })} /></div>
                      <div className={styles.field}><label>Height</label><input type="number" value={Math.round(num(selectedDecoration.height, num(selectedDecoration.width,72)))} onChange={(e) => updateDecoration(selectedDecoration.id, { height: Number(e.target.value) })} /></div>
                    </div>
                    <div className={styles.fieldRow}>
                      <div className={styles.field}><label>X</label><input type="number" value={Math.round(num(selectedDecoration.left, 0))} onChange={(e) => updateDecoration(selectedDecoration.id, { left: Number(e.target.value), anchor: undefined, x: undefined, right: undefined })} /></div>
                      <div className={styles.field}><label>Y</label><input type="number" value={Math.round(num(selectedDecoration.top, 0))} onChange={(e) => updateDecoration(selectedDecoration.id, { top: Number(e.target.value), anchor: undefined, y: undefined, bottom: undefined })} /></div>
                    </div>
                    <div className={styles.field}>
                      <div className={styles.labelRow}><label>Rotation</label><span className={styles.valuePill}>{Math.round(num(selectedDecoration.rotate,0))}°</span></div>
                      <input type="range" min={-180} max={180} value={num(selectedDecoration.rotate, 0)} onChange={(e) => updateDecoration(selectedDecoration.id, { rotate: Number(e.target.value) })} />
                    </div>
                    <div className={styles.field}>
                      <div className={styles.labelRow}><label>Opacity</label><span className={styles.valuePill}>{Math.round(num(selectedDecoration.opacity,1)*100)}%</span></div>
                      <input type="range" min={10} max={100} value={Math.round(num(selectedDecoration.opacity,1)*100)} onChange={(e) => updateDecoration(selectedDecoration.id, { opacity: Number(e.target.value)/100 })} />
                    </div>
                    <div className={styles.btnRow}>
                      <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => updateDecoration(selectedDecoration.id, { flipX: !selectedDecoration.flipX })}>Flip X</button>
                      <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => updateDecoration(selectedDecoration.id, { flipY: !selectedDecoration.flipY })}>Flip Y</button>
                      <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => bringToFront(selectedDecoration.id)}>Front</button>
                      <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => sendToBack(selectedDecoration.id)}>Back</button>
                    </div>
                    <button type="button" className={`${styles.btn} ${styles.btnDanger}`} onClick={() => removeDecoration(selectedDecoration.id)}>{icon("trash")} Remove decoration</button>
                  </div>
                </Section>
              )}

              <Section title="Export" icon={icon("copy")} open={!!openSections.export} onToggle={() => setOpenSections(s => ({ ...s, export: !s.export }))}>
                <div className={styles.exportBox}>
                  <div className={styles.btnRow}>
                    <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={copyExample}>{copied ? "Copied!" : "Copy React example"}</button>
                    <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={exportJson}>Export design JSON</button>
                    <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => importRef.current?.click()}>Import JSON</button>
                    <input ref={importRef} className={styles.hiddenInput} type="file" accept="application/json" onChange={(e) => void importJson(e.target.files?.[0] ?? null)} />
                  </div>
                  <p className={styles.inlineNote}>Exported JSON includes uploaded image data for portability. The React example uses placeholder <code>/assets/...</code> paths—replace them with your real files.</p>
                  <pre className={styles.codeBlock}>{exampleCode}</pre>
                </div>
              </Section>
            </div>
          </div>
        </aside>
      </div>

      <div className={styles.myBubbles}>
        <div className={styles.myBubblesHeader}>
          <div>
            <h3 className={styles.panelTitle} style={{ fontSize: "1.35rem" }}>My Bubbles</h3>
            <p className={styles.subtle}>Save your creations and come back to them later.</p>
          </div>
          <div className={styles.btnRow}>
            <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={saveAsCopy}>Save as copy</button>
          </div>
        </div>
        {saved.length === 0 ? (
          <div className={styles.savedEmpty}>No saved bubbles yet. When you like a design, click <strong>Save bubble</strong>.</div>
        ) : (
          <div className={styles.myBubblesGrid}>
            {saved.map((item) => (
              <article key={item.id} className={styles.savedCard}>
                <div className={styles.savedPreview}>
                  <ChatBubble
                    shape={item.design.shape}
                    side={item.design.side}
                    background={item.design.bubble.background}
                    textColor={item.design.bubble.color}
                    borderRadius={item.design.bubble.borderRadius}
                    border={item.design.bubble.border}
                    padding={item.design.bubble.padding}
                    boxShadow={item.design.bubble.boxShadow}
                    maxWidth={180}
                    minWidth={60}
                    fontFamily={item.design.bubble.fontFamily}
                    fontSize={13}
                    decorations={item.design.decorations.map(toDecoration)}
                    replaceDecorations
                    animated={false}
                  >
                    {item.design.message.slice(0, 28) || "Bubble"}
                  </ChatBubble>
                </div>
                <div>
                  <p className={styles.savedName}>{item.name}</p>
                  <p className={styles.savedMeta}>{new Date(item.updatedAt).toLocaleDateString()}</p>
                </div>
                <div className={styles.savedActions}>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => loadSaved(item)}>Edit</button>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={() => renameSaved(item.id)}>Rename</button>
                  <button type="button" className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`} onClick={() => deleteSaved(item.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Section(props: { title: string; icon?: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className={styles.section}>
      <button type="button" className={styles.sectionHead} onClick={props.onToggle}>
        <span className={styles.sectionHeadLeft}><span aria-hidden="true">{props.icon}</span>{props.title}</span>
        <span aria-hidden="true">{props.open ? "▴" : "▾"}</span>
      </button>
      {props.open && <div className={styles.sectionBody}>{props.children}</div>}
    </div>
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
