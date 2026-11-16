import type { BubbleStyle } from "../types";
import { chombeStyle } from "./chombe";
import { bubuStyle } from "./bubu";
import { sunnyStyle } from "./sunny";
import { poxStyle } from "./pox";

const registry = new Map<string, BubbleStyle>();

function seedBuiltIns(): void {
  for (const style of [chombeStyle, bubuStyle, sunnyStyle, poxStyle]) {
    registry.set(style.id, style);
  }
}

seedBuiltIns();

/** Built-in style ids shipped with the library. */
export const BUILT_IN_STYLE_IDS = ["chombe", "bubu", "sunny", "pox"] as const;
export type BuiltInStyleId = (typeof BUILT_IN_STYLE_IDS)[number];

export function registerBubbleStyle(style: BubbleStyle): void {
  if (!style.id) {
    throw new Error("BubbleStyle.id is required");
  }
  registry.set(style.id, style);
}

export function unregisterBubbleStyle(id: string): boolean {
  if ((BUILT_IN_STYLE_IDS as readonly string[]).includes(id)) {
    throw new Error(`Cannot unregister built-in style "${id}"`);
  }
  return registry.delete(id);
}

export function getBubbleStyle(id: string): BubbleStyle | undefined {
  return registry.get(id);
}

export function listBubbleStyles(): BubbleStyle[] {
  return Array.from(registry.values());
}

export function hasBubbleStyle(id: string): boolean {
  return registry.has(id);
}

/** Reset registry to built-ins only — useful in tests. */
export function resetBubbleStyles(): void {
  registry.clear();
  seedBuiltIns();
}
