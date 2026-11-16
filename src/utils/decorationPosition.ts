import type { CSSProperties } from "react";
import type { BubbleDecoration, DecorationAnchor } from "../types";
import {
  designWidthOf,
  resolveDecorationWidthExpr,
  scaleWithDecoration,
} from "./decorationSize";

function anchorStyles(
  anchor: DecorationAnchor,
  x: string | number,
  y: string | number,
): CSSProperties {
  const xCss = typeof x === "number" ? `${x}px` : x;
  const yCss = typeof y === "number" ? `${y}px` : y;

  switch (anchor) {
    case "top":
      return {
        top: yCss,
        left: "50%",
        transform: `translateX(-50%) translateX(${xCss})`,
      };
    case "bottom":
      return {
        bottom: negateCss(yCss),
        left: "50%",
        transform: `translateX(-50%) translateX(${xCss})`,
      };
    case "left":
      return {
        left: xCss,
        top: "50%",
        transform: `translateY(calc(-50% + ${toCalcTerm(yCss)}))`,
      };
    case "right":
      return {
        right: negateCss(xCss),
        top: "50%",
        transform: `translateY(calc(-50% + ${toCalcTerm(yCss)}))`,
      };
    case "top-left":
      return { top: yCss, left: xCss };
    case "top-right":
      return { top: yCss, right: negateCss(xCss) };
    case "bottom-left":
      return { bottom: negateCss(yCss), left: xCss };
    case "bottom-right":
      return { bottom: negateCss(yCss), right: negateCss(xCss) };
    case "center":
      return {
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) translate(${xCss}, ${yCss})`,
      };
    default:
      return { top: yCss, left: xCss };
  }
}

function negateCss(value: string): string {
  if (value === "0" || value === "0px") return value;
  return `calc(-1 * ${toCalcTerm(value)})`;
}

function toCalcTerm(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("calc(") && trimmed.endsWith(")")) {
    return trimmed.slice(5, -1);
  }
  return trimmed;
}

/**
 * Resolve absolute positioning for a decoration.
 * Free coordinates (`left`/`top`/`right`/`bottom`) take precedence over anchors.
 * Numeric sizes become container-relative clamps; pixel offsets track the live width.
 */
export function resolveDecorationStyle(decoration: BubbleDecoration): CSSProperties {
  const {
    left,
    top,
    right,
    bottom,
    anchor = "top-left",
    x = 0,
    y = 0,
    height,
    rotate = 0,
    scale = 1,
    opacity,
    zIndex = 2,
    flipX,
    flipY,
  } = decoration;

  const designWidth = designWidthOf(decoration);
  const widthExpr = resolveDecorationWidthExpr(decoration);
  const scaled = (value: number | string | undefined) =>
    scaleWithDecoration(value, designWidth);

  const hasFreeCoords =
    left != null || top != null || right != null || bottom != null;

  const position: CSSProperties = hasFreeCoords
    ? {
        left: scaled(left),
        top: scaled(top),
        right: scaled(right),
        bottom: scaled(bottom),
      }
    : anchorStyles(anchor, scaled(x) ?? 0, scaled(y) ?? 0);

  const transforms: string[] = [];
  if (typeof position.transform === "string") {
    transforms.push(position.transform);
  }
  if (flipX) transforms.push("scaleX(-1)");
  if (flipY) transforms.push("scaleY(-1)");
  if (scale !== 1) transforms.push(`scale(${scale})`);
  if (rotate !== 0) transforms.push(`rotate(${rotate}deg)`);

  return {
    position: "absolute",
    ...position,
    ...(widthExpr
      ? ({ ["--ecb-deco-w"]: widthExpr, width: "var(--ecb-deco-w)" } as CSSProperties)
      : {}),
    height: height != null ? scaleWithDecoration(height, designWidth) : "auto",
    opacity,
    zIndex,
    transform: transforms.length > 0 ? transforms.join(" ") : undefined,
    transformOrigin: "center center",
    pointerEvents: decoration.interactive ? "auto" : "none",
    userSelect: "none",
  };
}
