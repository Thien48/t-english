"use client";

import { createContext, useContext, useEffect, useState } from "react";

export const textSizes = ["S", "M", "L"] as const;
export type TextSize = (typeof textSizes)[number];

const TextSizeContext = createContext<{ textSize: TextSize; setTextSize: (size: TextSize) => void } | null>(null);
const storageKey = "tenglish-text-size";

export function TextSizeProvider({ children }: { children: React.ReactNode }) {
  const [textSize, updateTextSize] = useState<TextSize>("M");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (textSizes.includes(saved as TextSize)) updateTextSize(saved as TextSize);
    } catch { /* Preference storage is optional. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.textSize = textSize;
    try { localStorage.setItem(storageKey, textSize); } catch { /* Preference storage is optional. */ }
  }, [ready, textSize]);

  return <TextSizeContext.Provider value={{ textSize, setTextSize: updateTextSize }}>{children}</TextSizeContext.Provider>;
}

export function useTextSize() {
  const context = useContext(TextSizeContext);
  if (!context) throw new Error("useTextSize must be used within TextSizeProvider");
  return context;
}
