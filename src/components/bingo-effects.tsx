"use client";

import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";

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
  const firedRef = useRef(false);

  useEffect(() => {
    if (!isBingo) {
      firedRef.current = false;
      return;
    }
    if (firedRef.current) return;
    firedRef.current = true;

    const end = Date.now() + (bingoCount >= 2 ? 2500 : 1600);
    const frame = () => {
      confetti({
        particleCount: bingoCount >= 2 ? 6 : 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ["#0d9488", "#f97316", "#fbbf24", "#ffffff"],
      });
      confetti({
        particleCount: bingoCount >= 2 ? 6 : 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ["#0d9488", "#f97316", "#fbbf24", "#ffffff"],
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

  return (
    <AnimatePresence>
      {isBingo && (
        <motion.div
          className="bingo-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.p
            className="bingo-banner"
            initial={{ scale: 0.3, y: 40, rotate: -8 }}
            animate={{
              scale: [0.3, 1.2, 1],
              y: [40, -10, 0],
              rotate: [-8, 4, 0],
            }}
            transition={{ type: "spring", stiffness: 260, damping: 12 }}
          >
            {label}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
