import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface BubbleThemeContextValue {
  variant: string | undefined;
  setVariant: (variant: string) => void;
}

const BubbleThemeContext = createContext<BubbleThemeContextValue | null>(null);

export interface BubbleThemeProviderProps {
  children: ReactNode;
  /** Initial/default variant for the current user. */
  defaultVariant?: string;
  /** Controlled variant value. */
  variant?: string;
  /** Called when the variant changes. Use this to persist in your own storage/backend. */
  onVariantChange?: (variant: string) => void;
  /**
   * Optional localStorage key for convenience persistence.
   * If provided, the provider reads/writes the selected variant to localStorage.
   * Developers who need backend/custom persistence should use `onVariantChange` instead.
   */
  storageKey?: string;
}

function readStoredVariant(storageKey: string | undefined): string | undefined {
  if (!storageKey || typeof window === "undefined") return undefined;
  try {
    const value = window.localStorage.getItem(storageKey);
    return value || undefined;
  } catch {
    return undefined;
  }
}

export function BubbleThemeProvider({
  children,
  defaultVariant,
  variant,
  onVariantChange,
  storageKey,
}: BubbleThemeProviderProps) {
  const [uncontrolled, setUncontrolled] = useState<string | undefined>(() => {
    return readStoredVariant(storageKey) ?? defaultVariant;
  });

  useEffect(() => {
    if (variant !== undefined) return;
    const stored = readStoredVariant(storageKey);
    if (stored) setUncontrolled(stored);
  }, [storageKey, variant]);

  const activeVariant = variant ?? uncontrolled;

  const setVariant = useCallback(
    (next: string) => {
      if (variant === undefined) {
        setUncontrolled(next);
      }
      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, next);
        } catch {
          // ignore storage failures
        }
      }
      onVariantChange?.(next);
    },
    [onVariantChange, storageKey, variant],
  );

  const value = useMemo(() => ({ variant: activeVariant, setVariant }), [activeVariant, setVariant]);

  return <BubbleThemeContext.Provider value={value}>{children}</BubbleThemeContext.Provider>;
}

export function useBubbleTheme(): BubbleThemeContextValue {
  const ctx = useContext(BubbleThemeContext);
  if (!ctx) {
    throw new Error("useBubbleTheme must be used within a BubbleThemeProvider");
  }
  return ctx;
}

export function useOptionalBubbleTheme(): BubbleThemeContextValue | null {
  return useContext(BubbleThemeContext);
}
