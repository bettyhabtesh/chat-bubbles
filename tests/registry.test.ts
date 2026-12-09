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
  it("seeds nine built-in styles", () => {
    expect(listBubbleStyles()).toHaveLength(9);
    for (const id of BUILT_IN_STYLE_IDS) {
      expect(hasBubbleStyle(id)).toBe(true);
      const style = getBubbleStyle(id)!;
      expect(style.decorations.length).toBeGreaterThan(0);
      expect(style.shape).toBe(id);
      expect(style.bubble.background).toBeTruthy();
      expect(style.bubble.color).toBeTruthy();
    }
  });

  it("includes the Drama Queen, Mimi Shy, Glam Diva, Fro, and Mario additions", () => {
    expect(BUILT_IN_STYLE_IDS).toEqual([
      "chombe",
      "bubu",
      "sunny",
      "pox",
      "drama-queen",
      "mimi-shy",
      "glam-diva",
      "fro",
      "mario",
    ]);
    expect(getBubbleStyle("drama-queen")?.name).toBe("Drama Queen");
    expect(getBubbleStyle("mimi-shy")?.name).toBe("Mimi Shy");
    expect(getBubbleStyle("glam-diva")?.name).toBe("Glam Diva");
    expect(getBubbleStyle("fro")?.name).toBe("Fro");
    expect(getBubbleStyle("mario")?.name).toBe("Mario");

    for (const id of ["drama-queen", "mimi-shy", "glam-diva", "fro", "mario"]) {
      const decoration = getBubbleStyle(id)!.decorations[0]!;
      expect(decoration.flipOnOutgoing).toBe(false);
      expect(decoration.className).toMatch(/^ecb-/);
    }
  });

  it("keeps Mario's head and hands as separate usable assets", () => {
    const mario = getBubbleStyle("mario")!;
    expect(mario.decorations).toHaveLength(3);
    expect(new Set(mario.decorations.map((d) => d.src)).size).toBe(3);

    const [head, leftHand, rightHand] = mario.decorations;
    expect(head?.className).toBe("ecb-mario-head");
    expect(leftHand?.className).toContain("ecb-mario-hand-left");
    expect(rightHand?.className).toContain("ecb-mario-hand-right");
    expect(leftHand?.mirrorOnOutgoing).toBe(false);
    expect(rightHand?.mirrorOnOutgoing).toBe(false);
    // Hands sit symmetrically outside the bubble edges.
    expect(leftHand?.left).toBeLessThan(0);
    expect(rightHand?.right).toBe(leftHand?.left);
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
