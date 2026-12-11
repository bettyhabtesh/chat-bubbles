import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { ChatBubbleProps, BubbleStyle, BubbleShapeId } from "../types";
import { getBubbleStyle } from "../themes/registry";
import {
  mergeBubbleStyle,
  mergeDecorations,
  surfaceToCssVars,
} from "../utils/mergeStyle";
import { mirrorDecorations } from "../utils/mirrorDecorations";
import { BubbleDecorationLayer } from "./BubbleDecorationLayer";
import { ChatBubbleThemePicker } from "./ChatBubbleThemePicker";
import { useOptionalBubbleTheme } from "./BubbleThemeProvider";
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

const LONG_PRESS_MS = 460;
const MOVE_TOLERANCE_PX = 10;

function resolveShapeModules(shape: BubbleShapeId | undefined) {
  if (!shape || shape === "default") return undefined;
  return SHAPE_STYLES[shape];
}

export function ChatBubble({
  children,
  message,
  variant,
  defaultVariant,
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
  enableThemePicker = false,
  availableVariants,
  availableThemes,
  onVariantChange,
  onThemeChange,
  pickerTitle = "Choose your bubble style",
  pickerPreviewText,
  themePickerOpen,
  onThemePickerOpenChange,
  themeScope,
  role = "group",
  "aria-label": ariaLabel,
  "data-testid": dataTestId,
}: ChatBubbleProps) {
  const fuzzId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const pressStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const themeCtx = useOptionalBubbleTheme();
  const [internalVariant, setInternalVariant] = useState<string | undefined>(variant ?? defaultVariant);
  const [hasLocalSelection, setHasLocalSelection] = useState(false);

  useEffect(() => {
    if (variant !== undefined) {
      setInternalVariant(variant);
      setHasLocalSelection(false);
    }
  }, [variant]);

  const resolvedScope = themeScope ?? (themeCtx ? "user" : "message");
  const canUseProvider = resolvedScope === "user" && !!themeCtx && variant === undefined;
  const providerVariant = canUseProvider ? themeCtx?.variant : undefined;

  // Priority:
  // - a local selection (user just picked) wins so the UI updates immediately
  // - provider (global/current-user theme) applies when available
  // - explicit variant prop acts as controlled/initial value
  // - fallback to defaultVariant/internal
  const activeVariant =
    (hasLocalSelection ? internalVariant : undefined) ??
    providerVariant ??
    (variant !== undefined && !hasLocalSelection ? variant : undefined) ??
    internalVariant ??
    defaultVariant;

  const isPickerOpen = themePickerOpen ?? uncontrolledOpen;

  const setPickerOpen = useCallback(
    (open: boolean) => {
      if (themePickerOpen === undefined) {
        setUncontrolledOpen(open);
      }
      onThemePickerOpenChange?.(open);
    },
    [onThemePickerOpenChange, themePickerOpen],
  );

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current != null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearLongPress, [clearLongPress]);

  const openPicker = useCallback(() => {
    if (!enableThemePicker) return;
    suppressClickRef.current = true;
    setPickerOpen(true);
  }, [enableThemePicker, setPickerOpen]);

  const closePicker = useCallback(() => {
    setPickerOpen(false);
  }, [setPickerOpen]);

  const handleVariantSelect = useCallback(
    (id: string) => {
      if (canUseProvider) {
        // Global/current-user behavior when using BubbleThemeProvider.
        themeCtx!.setVariant(id);
      } else if (variant === undefined || enableThemePicker) {
        // Local/message-level selection (uncontrolled / initial-variant mode).
        setInternalVariant(id);
        setHasLocalSelection(true);
      }
      onVariantChange?.(id);
      onThemeChange?.(id);
    },
    [canUseProvider, enableThemePicker, onThemeChange, onVariantChange, themeCtx, variant],
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!enableThemePicker) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      pressStartRef.current = { x: event.clientX, y: event.clientY };
      clearLongPress();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        pressStartRef.current = null;
        openPicker();
      }, LONG_PRESS_MS);
    },
    [clearLongPress, enableThemePicker, openPicker],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const start = pressStartRef.current;
      if (!start || longPressTimerRef.current == null) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.hypot(dx, dy) > MOVE_TOLERANCE_PX) {
        clearLongPress();
        pressStartRef.current = null;
      }
    },
    [clearLongPress],
  );

  const handlePointerEnd = useCallback(() => {
    clearLongPress();
    pressStartRef.current = null;
  }, [clearLongPress]);

  const handleContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!enableThemePicker) return;
      event.preventDefault();
    },
    [enableThemePicker],
  );

  const handleClickCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (!enableThemePicker) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPicker();
      }
    },
    [enableThemePicker, openPicker],
  );

  const resolved = useMemo(() => {
    const base = (activeVariant && getBubbleStyle(activeVariant)) || DEFAULT_STYLE;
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
    activeVariant,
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
    enableThemePicker ? baseStyles.themePickerEnabled : "",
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

  const previewSource = children ?? message;
  const previewText =
    pickerPreviewText ??
    (typeof previewSource === "string" || typeof previewSource === "number"
      ? String(previewSource).slice(0, 28) || "Hi!"
      : "Hi!");

  return (
    <>
      <div
        ref={rootRef}
        className={rootClass}
        style={{ ...cssVars, ...style } as CSSProperties}
        data-ecb-variant={resolved.merged.id}
        data-ecb-shape={resolved.merged.shape ?? "default"}
        data-ecb-side={side}
        data-ecb-animated={resolved.shouldAnimate ? "true" : "false"}
        data-ecb-theme-picker={enableThemePicker ? "enabled" : undefined}
        data-testid={dataTestId}
        role={role}
        aria-label={ariaLabel}
        aria-haspopup={enableThemePicker ? "dialog" : undefined}
        aria-expanded={enableThemePicker ? isPickerOpen : undefined}
        tabIndex={enableThemePicker ? 0 : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onContextMenu={handleContextMenu}
        onClickCapture={handleClickCapture}
        onKeyDown={handleKeyDown}
      >
        {resolved.merged.shape === "sunny" ? <SunnyFuzzFilter id={fuzzId} /> : null}
        <div className={frameClass}>
          <div ref={surfaceRef} className={surfaceClass} style={surfaceStyle}>
            <BubbleDecorationLayer decorations={resolved.behind} layer="behind" />
            <div className={contentClass} style={contentStyle}>
              {children ?? message}
            </div>
            <BubbleDecorationLayer decorations={resolved.front} layer="front" />
          </div>
        </div>
      </div>
      {enableThemePicker ? (
        <ChatBubbleThemePicker
          open={isPickerOpen}
          value={activeVariant ?? resolved.merged.id}
          onChange={handleVariantSelect}
          onClose={closePicker}
          styles={availableVariants ?? availableThemes}
          title={pickerTitle}
          previewText={previewText}
        />
      ) : null}
    </>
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
