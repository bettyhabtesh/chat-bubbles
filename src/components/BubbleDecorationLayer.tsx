import type { BubbleDecoration } from "../types";
import { resolveDecorationStyle } from "../utils/decorationPosition";
import styles from "../styles/ChatBubble.module.css";

export interface BubbleDecorationLayerProps {
  decorations: BubbleDecoration[];
  layer?: "front" | "behind";
}

export function BubbleDecorationLayer({
  decorations,
  layer = "front",
}: BubbleDecorationLayerProps) {
  if (decorations.length === 0) return null;

  return (
    <div
      className={[
        styles.decorationLayer,
        layer === "behind" ? styles.decorationLayerBehind : styles.decorationLayerFront,
      ].join(" ")}
      aria-hidden="true"
    >
      {decorations.map((decoration, index) => {
        const style = resolveDecorationStyle(decoration);
        return (
          <img
            key={`${decoration.src}-${index}`}
            src={decoration.src}
            alt={decoration.alt ?? ""}
            className={[styles.decoration, decoration.className].filter(Boolean).join(" ")}
            style={style}
            draggable={false}
          />
        );
      })}
    </div>
  );
}
