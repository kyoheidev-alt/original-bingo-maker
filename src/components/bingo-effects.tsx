"use client";

import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Props = {
  isBingo: boolean;
  bingoCount: number;
  muted?: boolean;
};

function playBingoSound() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.12;
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch {
    // 音声再生不可環境は無視
  }
}

export function BingoEffects({ isBingo, bingoCount, muted = false }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const lastFiredCountRef = useRef(0);

  useEffect(() => {
    if (!isBingo) {
      setDismissed(false);
      lastFiredCountRef.current = 0;
      return;
    }

    // 初回ビンゴ、またはライン数が増えたときだけ演出
    if (bingoCount <= lastFiredCountRef.current) return;
    lastFiredCountRef.current = bingoCount;
    setDismissed(false);

    const end = Date.now() + (bingoCount >= 2 ? 2500 : 1600);
    const frame = () => {
      confetti({
        particleCount: bingoCount >= 2 ? 6 : 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ["#ff2d8a", "#ffe14a", "#ffffff", "#111111"],
      });
      confetti({
        particleCount: bingoCount >= 2 ? 6 : 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ["#ff2d8a", "#ffe14a", "#ffffff", "#111111"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();

    if (!muted) playBingoSound();
  }, [isBingo, bingoCount, muted]);

  const label =
    bingoCount >= 3
      ? "TRIPLE BINGO!"
      : bingoCount === 2
        ? "DOUBLE BINGO!"
        : "BINGO!";

  const visible = isBingo && !dismissed;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="bingo-overlay"
          role="button"
          tabIndex={0}
          aria-label="ビンゴ演出を閉じる"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setDismissed(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setDismissed(true);
            }
          }}
        >
          <motion.p
            className="bingo-banner"
            initial={{ scale: 0.3, y: 40, rotate: -8 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 12 }}
          >
            {label}
          </motion.p>
          <p className="bingo-overlay-hint">タップして閉じる</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
