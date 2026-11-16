import { describe, it, expect, beforeEach } from "vitest";
import {
  BUILT_IN_STYLE_IDS,
  getBubbleStyle,
  listBubbleStyles,
  registerBubbleStyle,
  unregisterBubbleStyle,
  resetBubbleStyles,
  hasBubbleStyle,
} from "../src/themes/registry";

beforeEach(() => {
  resetBubbleStyles();
});

describe("theme registry", () => {
  it("seeds four built-in styles", () => {
    expect(listBubbleStyles()).toHaveLength(4);
    for (const id of BUILT_IN_STYLE_IDS) {
      expect(hasBubbleStyle(id)).toBe(true);
      const style = getBubbleStyle(id)!;
      expect(style.decorations.length).toBeGreaterThan(0);
      expect(style.shape).toBe(id);
      expect(style.bubble.background).toBeTruthy();
      expect(style.bubble.color).toBeTruthy();
    }
  });

  it("prevents unregistering built-ins", () => {
    expect(() => unregisterBubbleStyle("chombe")).toThrow(/built-in/);
  });

  it("allows custom register/unregister", () => {
    registerBubbleStyle({
      id: "custom",
      name: "Custom",
      bubble: { background: "red", color: "white" },
      decorations: [],
    });
    expect(unregisterBubbleStyle("custom")).toBe(true);
    expect(hasBubbleStyle("custom")).toBe(false);
  });
});
