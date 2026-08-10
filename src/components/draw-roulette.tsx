"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

type Props = {
  items: string[];
  drawnItems: string[];
  onDraw: (item: string) => Promise<void>;
  disabled?: boolean;
};

export function DrawRoulette({
  items,
  drawnItems,
  onDraw,
  disabled,
}: Props) {
  const remaining = items.filter((item) => !drawnItems.includes(item));
  const [spinning, setSpinning] = useState(false);
  const [display, setDisplay] = useState<string>("?");
  const [lastDrawn, setLastDrawn] = useState<string | null>(null);

  useEffect(() => {
    if (drawnItems.length === 0) return;
    setLastDrawn(drawnItems[drawnItems.length - 1] ?? null);
  }, [drawnItems]);

  async function handleDraw() {
    if (spinning || remaining.length === 0 || disabled) return;
    setSpinning(true);

    const winner = remaining[Math.floor(Math.random() * remaining.length)]!;
    const duration = 2200;
    const started = Date.now();

    const tick = () => {
      const idx = Math.floor(Math.random() * remaining.length);
      setDisplay(remaining[idx]!);
      if (Date.now() - started < duration) {
        requestAnimationFrame(tick);
      }
    };
    tick();

    await new Promise((r) => setTimeout(r, duration));
    setDisplay(winner);
    setLastDrawn(winner);
    await onDraw(winner);
    setSpinning(false);
  }

  return (
    <div className="draw-panel">
      <p className="section-kicker">抽選</p>
      <div className="roulette-window" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.span
            key={display}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.08 }}
            className="roulette-text"
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        className="btn btn-accent w-full"
        onClick={handleDraw}
        disabled={spinning || remaining.length === 0 || disabled}
      >
        {spinning
          ? "抽選中..."
          : remaining.length === 0
            ? "抽選完了"
            : "ガラガラ抽選"}
      </button>

      <p className="muted mt-3 text-sm">
        残り {remaining.length} / {items.length}
        {lastDrawn ? `　直前: ${lastDrawn}` : ""}
      </p>

      {drawnItems.length > 0 && (
        <div className="drawn-list">
          {drawnItems.map((item) => (
            <span key={item} className="chip">
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
