import { useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import type { ChatBubbleProps, BubbleStyle, BubbleShapeId } from "../types";
import { getBubbleStyle } from "../themes/registry";
import {
  mergeBubbleStyle,
  mergeDecorations,
  surfaceToCssVars,
} from "../utils/mergeStyle";
import { mirrorDecorations } from "../utils/mirrorDecorations";
import { BubbleDecorationLayer } from "./BubbleDecorationLayer";
import baseStyles from "../styles/ChatBubble.module.css";
import chombeShape from "../styles/shapes/chombe.module.css";
import bubuShape from "../styles/shapes/bubu.module.css";
import sunnyShape from "../styles/shapes/sunny.module.css";
import poxShape from "../styles/shapes/pox.module.css";
import dramaQueenShape from "../styles/shapes/drama-queen.module.css";
import mimiShyShape from "../styles/shapes/mimi-shy.module.css";
import glamDivaShape from "../styles/shapes/glam-diva.module.css";
import froShape from "../styles/shapes/fro.module.css";
import marioShape from "../styles/shapes/mario.module.css";

const SHAPE_STYLES: Record<string, { frame?: string; surface?: string; content?: string }> = {
  chombe: chombeShape,
  bubu: bubuShape,
  sunny: sunnyShape,
  pox: poxShape,
  "drama-queen": dramaQueenShape,
  "mimi-shy": mimiShyShape,
  "glam-diva": glamDivaShape,
  fro: froShape,
  mario: marioShape,
};

const DEFAULT_STYLE: BubbleStyle = {
  id: "default",
  name: "Default",
  shape: "default",
  bubble: {
    background: "#e8e8e8",
    color: "#1a1a1a",
    borderRadius: "20px",
    padding: "12px 16px",
    maxWidth: 320,
  },
  decorations: [],
};

function resolveShapeModules(shape: BubbleShapeId | undefined) {
  if (!shape || shape === "default") return undefined;
  return SHAPE_STYLES[shape];
}

export function ChatBubble({
  children,
  variant,
  side = "incoming",
  styleConfig,
  background,
  textColor,
  borderRadius,
  border,
  padding,
  boxShadow,
  maxWidth,
  minWidth,
  fontFamily,
  fontSize,
  decorations,
  replaceDecorations,
  shape,
  className,
  style,
  contentClassName,
  contentStyle,
  animated,
  role = "group",
  "aria-label": ariaLabel,
}: ChatBubbleProps) {
  const fuzzId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const resolved = useMemo(() => {
    const base = (variant && getBubbleStyle(variant)) || DEFAULT_STYLE;
    let merged = mergeBubbleStyle(base, styleConfig);

    const propSurface = {
      background,
      color: textColor,
      borderRadius,
      border,
      padding,
      boxShadow,
      maxWidth,
      minWidth,
      fontFamily,
      fontSize,
    };

    const filteredSurface = Object.fromEntries(
      Object.entries(propSurface).filter(([, v]) => v !== undefined),
    );

    merged = mergeBubbleStyle(merged, {
      bubble: filteredSurface,
      shape: shape ?? merged.shape,
    });

    let decos = mergeDecorations(
      merged.decorations,
      decorations,
      replaceDecorations,
    );

    if (side === "outgoing") {
      decos = mirrorDecorations(decos);
    }

    const shouldAnimate = animated ?? merged.animated ?? false;
    const behind = decos.filter((d) => (d.zIndex ?? 2) < 1);
    const front = decos.filter((d) => (d.zIndex ?? 2) >= 1);

    return { merged, behind, front, shouldAnimate };
  }, [
    variant,
    styleConfig,
    background,
    textColor,
    borderRadius,
    border,
    padding,
    boxShadow,
    maxWidth,
    minWidth,
    fontFamily,
    fontSize,
    decorations,
    replaceDecorations,
    shape,
    side,
    animated,
  ]);

  const shapeMods = resolveShapeModules(resolved.merged.shape);
  const cssVars = surfaceToCssVars(resolved.merged.bubble);

  const rootClass = [
    baseStyles.root,
    side === "outgoing" ? baseStyles.outgoing : baseStyles.incoming,
    resolved.shouldAnimate ? baseStyles.animated : "",
    resolved.merged.className,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const frameClass = [baseStyles.frame, shapeMods?.frame].filter(Boolean).join(" ");
  const surfaceClass = [baseStyles.surface, shapeMods?.surface].filter(Boolean).join(" ");
  const contentClass = [baseStyles.content, shapeMods?.content, contentClassName]
    .filter(Boolean)
    .join(" ");

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const root = rootRef.current;
    if (!surface || !root) return;

    const apply = (width: number, height: number) => {
      root.style.setProperty("--ecb-cw", `${Math.max(0, width)}px`);
      root.style.setProperty("--ecb-ch", `${Math.max(0, height)}px`);
    };

    apply(surface.offsetWidth, surface.offsetHeight);

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      apply(surface.offsetWidth, surface.offsetHeight);
    });
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  const surfaceStyle: CSSProperties | undefined =
    resolved.merged.shape === "sunny"
      ? ({ ["--ecb-sunny-fuzz" as string]: `url(#${fuzzId})` } as CSSProperties)
      : undefined;

  return (
    <div
      ref={rootRef}
      className={rootClass}
      style={{ ...cssVars, ...style } as CSSProperties}
      data-ecb-variant={resolved.merged.id}
      data-ecb-shape={resolved.merged.shape ?? "default"}
      data-ecb-side={side}
      data-ecb-animated={resolved.shouldAnimate ? "true" : "false"}
      role={role}
      aria-label={ariaLabel}
    >
      {resolved.merged.shape === "sunny" ? <SunnyFuzzFilter id={fuzzId} /> : null}
      <div className={frameClass}>
        <div ref={surfaceRef} className={surfaceClass} style={surfaceStyle}>
          <BubbleDecorationLayer decorations={resolved.behind} layer="behind" />
          <div className={contentClass} style={contentStyle}>
            {children}
          </div>
          <BubbleDecorationLayer decorations={resolved.front} layer="front" />
        </div>
      </div>
    </div>
  );
}

function SunnyFuzzFilter({ id }: { id: string }) {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute" }}
    >
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

ChatBubble.displayName = "ChatBubble";
