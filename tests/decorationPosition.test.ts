import { describe, it, expect } from "vitest";
import { resolveDecorationStyle } from "../src/utils/decorationPosition";
import { mirrorDecorations } from "../src/utils/mirrorDecorations";
import { resolveDecorationWidthExpr } from "../src/utils/decorationSize";

describe("resolveDecorationWidthExpr", () => {
  it("builds a clamp from size fraction and min/max", () => {
    const expr = resolveDecorationWidthExpr({
      width: 38,
      size: 0.26,
      sizeMin: 22,
      sizeMax: 38,
    });
    expect(expr).toContain("clamp(");
    expect(expr).toContain("22px");
    expect(expr).toContain("0.26");
    expect(expr).toContain("38px");
  });

  it("leaves explicit CSS widths unchanged", () => {
    expect(resolveDecorationWidthExpr({ width: "3rem" })).toBe("3rem");
  });
});

describe("resolveDecorationStyle", () => {
  it("uses free coordinates over anchors and scales them with decoration width", () => {
    const style = resolveDecorationStyle({
      src: "x.png",
      anchor: "top-left",
      left: 10,
      top: 20,
      width: 40,
      rotate: 15,
      scale: 1.2,
    });
    expect(String(style.left)).toContain("var(--ecb-deco-w)");
    expect(String(style.top)).toContain("var(--ecb-deco-w)");
    expect(String(style.width)).toBe("var(--ecb-deco-w)");
    expect(String((style as { ["--ecb-deco-w"]?: string })["--ecb-deco-w"])).toContain("clamp(");
    expect(String(style.transform)).toContain("scale(1.2)");
    expect(String(style.transform)).toContain("rotate(15deg)");
  });

  it("centers top anchor decorations", () => {
    const style = resolveDecorationStyle({
      src: "x.png",
      anchor: "top",
      y: -40,
      width: 100,
    });
    expect(style.left).toBe("50%");
    expect(String(style.top)).toContain("var(--ecb-deco-w)");
  });
});

describe("mirrorDecorations", () => {
  it("mirrors left/right anchors and free coords", () => {
    const [mirrored] = mirrorDecorations([
      {
        src: "x.png",
        anchor: "top-left",
        left: -6,
        top: -20,
        rotate: 12,
      },
    ]);
    expect(mirrored?.anchor).toBe("top-right");
    expect(mirrored?.right).toBe(-6);
    expect(mirrored?.left).toBeUndefined();
    expect(mirrored?.rotate).toBe(-12);
    expect(mirrored?.flipX).toBe(true);
  });
});
