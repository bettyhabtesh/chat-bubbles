import type { BubbleStylePickerProps } from "../types";
import { listBubbleStyles, getBubbleStyle } from "../themes/registry";
import { ChatBubble } from "./ChatBubble";
import styles from "../styles/BubbleStylePicker.module.css";

export function BubbleStylePicker({
  value,
  onChange,
  styles: styleIds,
  className,
  previewText = "Hi!",
  disabled = false,
  name = "bubble-style",
  "aria-label": ariaLabel = "Choose a bubble style",
}: BubbleStylePickerProps) {
  const options =
    styleIds && styleIds.length > 0
      ? styleIds
          .map((id) => getBubbleStyle(id))
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
      : listBubbleStyles();

  return (
    <div
      className={[styles.picker, className].filter(Boolean).join(" ")}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {options.map((style) => {
        const selected = value === style.id;
        return (
          <button
            key={style.id}
            type="button"
            role="radio"
            name={name}
            aria-checked={selected}
            aria-label={style.name}
            disabled={disabled}
            className={[styles.option, selected ? styles.selected : ""]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onChange?.(style.id)}
          >
            <div className={styles.preview}>
              <ChatBubble variant={style.id} animated={false}>
                {previewText}
              </ChatBubble>
            </div>
            <span className={styles.label}>{style.name}</span>
          </button>
        );
      })}
    </div>
  );
}

BubbleStylePicker.displayName = "BubbleStylePicker";
