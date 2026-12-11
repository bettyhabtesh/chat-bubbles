import { useEffect, useId, useRef } from "react";
import type { ChatBubbleThemePickerProps } from "../types";
import { listBubbleStyles, getBubbleStyle } from "../themes/registry";
import { ChatBubble } from "./ChatBubble";
import styles from "../styles/ChatBubbleThemePicker.module.css";

export function ChatBubbleThemePicker({
  open,
  value,
  onChange,
  onClose,
  styles: styleIds,
  title = "Choose your bubble style",
  previewText = "Hi!",
  "aria-label": ariaLabel = "Choose your bubble style",
}: ChatBubbleThemePickerProps) {
  const headingId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  const options =
    styleIds && styleIds.length > 0
      ? styleIds
          .map((id) => getBubbleStyle(id))
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
      : listBubbleStyles();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const target = selectedRef.current ?? panelRef.current?.querySelector<HTMLElement>("button:not([disabled])");
    target?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className={styles.overlay} data-ecb-theme-picker-open="true">
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close theme picker"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={headingId}
      >
        <div className={styles.handle} aria-hidden="true" />
        <div className={styles.header}>
          <div className={styles.headingWrap}>
            <p className={styles.eyebrow}>Personalize</p>
            <h2 id={headingId} className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>Long-press your message anytime to switch it up.</p>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className={styles.grid} role="radiogroup" aria-label={ariaLabel}>
          {options.map((styleOption) => {
            const selected = value === styleOption.id;
            return (
              <button
                key={styleOption.id}
                ref={selected ? selectedRef : undefined}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={styleOption.name}
                className={[styles.option, selected ? styles.selected : ""].filter(Boolean).join(" ")}
                onClick={() => {
                  onChange?.(styleOption.id);
                  onClose?.();
                }}
              >
                <div className={styles.preview} aria-hidden="true">
                  <div className={styles.previewBubble}>
                    <ChatBubble variant={styleOption.id} animated={false} maxWidth={220}>
                      {previewText}
                    </ChatBubble>
                  </div>
                </div>
                <span className={styles.meta}>
                  <span className={styles.name}>{styleOption.name}</span>
                  <span className={styles.check} aria-hidden="true">
                    {selected ? (
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

ChatBubbleThemePicker.displayName = "ChatBubbleThemePicker";
