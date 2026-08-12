"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

type Phase = "idle" | "spinning" | "eject" | "reveal";

type MachineProps = {
  playing: boolean;
  winnerLabel: string | null;
  phase: Phase;
  reduced: boolean;
};

const BALL_COLORS = ["#c4122f", "#e8c547", "#1e3a6e", "#f5ead2", "#8b1e2d"];

function GaraponMachine({
  playing,
  winnerLabel,
  phase,
  reduced,
}: MachineProps) {
  const showWinner = phase === "eject" || phase === "reveal";

  const tumbleBalls = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        color: BALL_COLORS[i % BALL_COLORS.length]!,
        x: 48 + (i % 4) * 18,
        y: 58 + Math.floor(i / 4) * 16,
      })),
    [],
  );

  return (
    <div className="garapon-stage" aria-hidden>
      <svg viewBox="0 0 320 280" className="garapon-svg">
        <defs>
          <linearGradient id="drumGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c4122f" />
            <stop offset="55%" stopColor="#8b1e2d" />
            <stop offset="100%" stopColor="#5c1018" />
          </linearGradient>
          <linearGradient id="standGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#333" />
            <stop offset="100%" stopColor="#111" />
          </linearGradient>
          <clipPath id="drumClip">
            <circle cx="160" cy="118" r="72" />
          </clipPath>
        </defs>

        <ellipse cx="160" cy="248" rx="88" ry="10" fill="rgba(0,0,0,0.18)" />

        <path
          d="M78 210 L110 130 L120 130 L100 230 Z"
          fill="url(#standGrad)"
          stroke="#000"
          strokeWidth="3"
        />
        <path
          d="M242 210 L210 130 L200 130 L220 230 Z"
          fill="url(#standGrad)"
          stroke="#000"
          strokeWidth="3"
        />
        <rect
          x="70"
          y="226"
          width="180"
          height="16"
          rx="8"
          fill="#111"
          stroke="#000"
          strokeWidth="3"
        />

        <path
          d="M148 188 L172 188 L186 226 L134 226 Z"
          fill="#e8c547"
          stroke="#000"
          strokeWidth="3"
        />

        <motion.g
          style={{ transformOrigin: "160px 118px" }}
          animate={
            playing && !reduced
              ? { rotate: 360 }
              : { rotate: phase === "idle" ? 0 : 12 }
          }
          transition={
            playing && !reduced
              ? { repeat: Infinity, duration: 0.55, ease: "linear" }
              : { duration: 0.25 }
          }
        >
          <circle
            cx="160"
            cy="118"
            r="78"
            fill="url(#drumGrad)"
            stroke="#000"
            strokeWidth="5"
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={160}
                y1={118}
                x2={160 + Math.cos(a) * 74}
                y2={118 + Math.sin(a) * 74}
                stroke="#000"
                strokeWidth="3"
                opacity="0.35"
              />
            );
          })}
          <circle
            cx="160"
            cy="118"
            r="70"
            fill="rgba(255,255,255,0.18)"
            stroke="#000"
            strokeWidth="3"
          />

          <g clipPath="url(#drumClip)">
            <circle cx="160" cy="118" r="70" fill="rgba(255,255,255,0.35)" />
            {tumbleBalls.map((b, i) => (
              <motion.circle
                key={b.id}
                r="9"
                fill={b.color}
                stroke="#000"
                strokeWidth="2.5"
                initial={{ cx: b.x + 70, cy: b.y + 40 }}
                animate={
                  playing && !reduced
                    ? {
                        cx: [b.x + 70, 160 + ((i * 17) % 50) - 25, b.x + 90],
                        cy: [b.y + 40, 100 + ((i * 13) % 40), b.y + 55],
                      }
                    : { cx: b.x + 80, cy: b.y + 45 }
                }
                transition={
                  playing && !reduced
                    ? {
                        repeat: Infinity,
                        duration: 0.45 + (i % 3) * 0.08,
                        ease: "easeInOut",
                      }
                    : { duration: 0.2 }
                }
              />
            ))}
          </g>

          <circle
            cx="160"
            cy="118"
            r="12"
            fill="#111"
            stroke="#e8c547"
            strokeWidth="3"
          />
          <rect
            x="156"
            y="48"
            width="8"
            height="40"
            rx="4"
            fill="#e8c547"
            stroke="#000"
            strokeWidth="2.5"
          />
          <circle
            cx="160"
            cy="48"
            r="10"
            fill="#fff"
            stroke="#000"
            strokeWidth="2.5"
          />
        </motion.g>

        <ellipse
          cx="160"
          cy="188"
          rx="14"
          ry="7"
          fill="#111"
          stroke="#000"
          strokeWidth="2"
        />
      </svg>

      <AnimatePresence>
        {showWinner && winnerLabel && (
          <motion.div
            className="garapon-ball-out"
            initial={
              reduced
                ? { opacity: 1, y: 0, scale: 1, x: "-50%" }
                : { opacity: 0, y: -48, scale: 0.35, x: "-50%" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.85, x: "-50%" }}
            transition={{ type: "spring", stiffness: 280, damping: 16 }}
          >
            <span className="garapon-ball-label">{winnerLabel}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type DrawProps = {
  items: string[];
  drawnItems: string[];
  onDraw: (item: string) => Promise<void>;
  disabled?: boolean;
};

const SPIN_MS = 2400;
const EJECT_MS = 700;
const STORAGE_KEY = "original-bingo-draw-anim";

export function DrawRoulette({
  items,
  drawnItems,
  onDraw,
  disabled,
}: DrawProps) {
  const remaining = items.filter((item) => !drawnItems.includes(item));
  const prefersReduced = useReducedMotion();
  const [animEnabled, setAnimEnabled] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const [display, setDisplay] = useState<string>("?");
  const [lastDrawn, setLastDrawn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const skipRef = useRef(false);
  const winnerRef = useRef<string | null>(null);
  const finishedRef = useRef(false);
  const timeoutIds = useRef<number[]>([]);
  const intervalIds = useRef<number[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "0") setAnimEnabled(false);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (drawnItems.length === 0) return;
    setLastDrawn(drawnItems[drawnItems.length - 1] ?? null);
  }, [drawnItems]);

  useEffect(() => {
    return () => {
      timeoutIds.current.forEach((id) => window.clearTimeout(id));
      intervalIds.current.forEach((id) => window.clearInterval(id));
    };
  }, []);

  function clearWaits() {
    timeoutIds.current.forEach((id) => window.clearTimeout(id));
    intervalIds.current.forEach((id) => window.clearInterval(id));
    timeoutIds.current = [];
    intervalIds.current = [];
  }

  function persistAnim(next: boolean) {
    setAnimEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  function wait(ms: number) {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => resolve(), ms);
      timeoutIds.current.push(id);
    });
  }

  async function finishWith(winner: string) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearWaits();
    setDisplay(winner);
    setLastDrawn(winner);
    setPhase("reveal");
    try {
      await onDraw(winner);
    } finally {
      setBusy(false);
      setPhase("idle");
      skipRef.current = false;
      winnerRef.current = null;
    }
  }

  async function handleDraw() {
    if (busy || remaining.length === 0 || disabled) return;
    const winner = remaining[Math.floor(Math.random() * remaining.length)]!;
    winnerRef.current = winner;
    skipRef.current = false;
    finishedRef.current = false;
    setBusy(true);

    const useAnim = animEnabled && !prefersReduced;
    if (!useAnim) {
      await finishWith(winner);
      return;
    }

    setPhase("spinning");
    setDisplay("?");

    const scramble = window.setInterval(() => {
      if (skipRef.current || finishedRef.current) return;
      const idx = Math.floor(Math.random() * remaining.length);
      setDisplay(remaining[idx]!);
    }, 90);
    intervalIds.current.push(scramble);

    await wait(SPIN_MS);
    clearWaits();

    if (skipRef.current || finishedRef.current) return;

    setPhase("eject");
    setDisplay(winner);
    await wait(EJECT_MS);

    if (skipRef.current || finishedRef.current) return;
    await finishWith(winner);
  }

  async function handleSkip() {
    if (!busy || finishedRef.current) return;
    const winner = winnerRef.current;
    if (!winner) return;
    skipRef.current = true;
    clearWaits();
    setPhase("eject");
    setDisplay(winner);
    await finishWith(winner);
  }

  const playing = phase === "spinning";
  const reduced = !animEnabled || Boolean(prefersReduced);

  return (
    <div className="draw-panel">
      <div className="draw-toolbar">
        <p className="section-kicker mb-0">抽選</p>
        <div className="draw-toolbar-actions">
          <button
            type="button"
            className={`btn btn-ghost draw-toggle ${animEnabled ? "is-on" : ""}`}
            onClick={() => persistAnim(!animEnabled)}
            disabled={busy}
            aria-pressed={animEnabled}
          >
            アニメ {animEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleSkip}
            disabled={!busy || reduced}
          >
            スキップ
          </button>
        </div>
      </div>

      <GaraponMachine
        playing={playing}
        winnerLabel={phase === "eject" || phase === "reveal" ? display : null}
        phase={phase}
        reduced={reduced}
      />

      <div className="roulette-window" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.span
            key={`${phase}-${display}`}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="roulette-text"
          >
            {!busy && display === "?"
              ? "READY"
              : busy && phase === "spinning"
                ? display
                : display}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        className="btn btn-accent w-full"
        onClick={handleDraw}
        disabled={busy || remaining.length === 0 || disabled}
      >
        {busy
          ? phase === "spinning"
            ? "ガラガラ中..."
            : "結果確定中..."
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
