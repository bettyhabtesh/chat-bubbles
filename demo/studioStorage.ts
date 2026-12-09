import type { SavedDesignRecord, StudioAsset, StudioDesign } from "./studioTypes";

const DB_NAME = "ecb-bubble-studio";
const DB_VERSION = 1;
const ASSET_STORE = "assets";
const DESIGNS_KEY = "ecb.studio.designs.v1";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(ASSET_STORE)) {
        db.createObjectStore(ASSET_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

export async function saveAsset(asset: StudioAsset): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(ASSET_STORE, "readwrite");
  tx.objectStore(ASSET_STORE).put(asset);
  await txDone(tx);
  db.close();
}

export async function getAllAssets(): Promise<StudioAsset[]> {
  const db = await openDb();
  const tx = db.transaction(ASSET_STORE, "readonly");
  const req = tx.objectStore(ASSET_STORE).getAll();
  const assets = await new Promise<StudioAsset[]>((resolve, reject) => {
    req.onsuccess = () => resolve((req.result as StudioAsset[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error("Failed to load assets"));
  });
  await txDone(tx);
  db.close();
  return assets.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(ASSET_STORE, "readwrite");
  tx.objectStore(ASSET_STORE).delete(id);
  await txDone(tx);
  db.close();
}

export function loadSavedDesigns(): SavedDesignRecord[] {
  try {
    const raw = localStorage.getItem(DESIGNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedDesignRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedDesigns(designs: SavedDesignRecord[]): void {
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs));
}

export function upsertSavedDesign(
  designs: SavedDesignRecord[],
  record: SavedDesignRecord,
): SavedDesignRecord[] {
  const idx = designs.findIndex((d) => d.id === record.id);
  if (idx === -1) return [record, ...designs];
  const next = designs.slice();
  next[idx] = record;
  return next;
}

export function toSavedRecord(design: StudioDesign, thumbnail?: string): SavedDesignRecord {
  const { selected: _selected, ...rest } = design;
  return {
    id: design.id,
    name: design.name,
    createdAt: design.createdAt,
    updatedAt: design.updatedAt,
    design: rest,
    thumbnail,
  };
}
