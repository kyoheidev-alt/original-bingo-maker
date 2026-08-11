"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

function BingoLogo() {
  return (
    <div className="landing-logo" aria-hidden>
      <svg viewBox="0 0 88 88" className="landing-logo-svg">
        <rect
          x="8"
          y="8"
          width="72"
          height="72"
          rx="18"
          fill="#fff"
          stroke="#111"
          strokeWidth="3"
        />
        {[0, 1, 2].flatMap((row) =>
          [0, 1, 2].map((col) => {
            const x = 18 + col * 18;
            const y = 18 + row * 18;
            const isCenter = row === 1 && col === 1;
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width="14"
                  height="14"
                  rx="3"
                  fill={isCenter ? "#ffe14a" : "#ffe0ec"}
                  stroke="#111"
                  strokeWidth="1.5"
                />
                {isCenter && (
                  <path
                    d="M25 22.2l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z"
                    fill="#ff2d8a"
                  />
                )}
              </g>
            );
          }),
        )}
      </svg>
      <span className="landing-logo-rays" />
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    router.push(`/room/${normalized}/join`);
  }

  return (
    <main className="landing">
      <section className="landing-hero">
        <div className="landing-hero-decor" aria-hidden />
        <motion.div
          className="landing-hero-inner"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <BingoLogo />
          <h1 className="landing-brand">
            オリジナル
            <span className="landing-brand-bingo">ビンゴ</span>
            メーカー
          </h1>
          <p className="landing-hero-copy">
            好きな言葉でオリジナルビンゴを作ってみんなで楽しもう！
          </p>
        </motion.div>
        <div className="landing-wave" aria-hidden>
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
            <path
              d="M0,40 C240,90 480,0 720,40 C960,80 1200,10 1440,45 L1440,90 L0,90 Z"
              fill="#fff7f9"
            />
          </svg>
        </div>
      </section>

      <section className="landing-body">
        <motion.div
          className="landing-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4 }}
        >
          <div className="landing-card-icon is-create" aria-hidden>
            +
          </div>
          <h2 className="landing-card-title is-create">ルームを作成する</h2>
          <p className="landing-card-text">
            オリジナルのビンゴルームを作成します
          </p>
          <Link href="/create" className="landing-btn is-create">
            ルームを作成する
            <span aria-hidden>›</span>
          </Link>
        </motion.div>

        <div className="landing-or" role="separator">
          <span>または</span>
        </div>

        <motion.form
          className="landing-card"
          onSubmit={handleJoin}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.4 }}
        >
          <div className="landing-card-icon is-join" aria-hidden>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <circle cx="12" cy="8" r="3.5" stroke="#fff" strokeWidth="2" />
              <path
                d="M5 19c1.8-3.2 4-4.8 7-4.8s5.2 1.6 7 4.8"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h2 className="landing-card-title is-join">ルームに参加する</h2>
          <p className="landing-card-text">
            ルームコードを入力して参加します
          </p>
          <input
            className="landing-input"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ルームコードを入力"
            maxLength={8}
            aria-label="ルームコード"
          />
          <button
            type="submit"
            className="landing-btn is-join"
            disabled={!code.trim()}
          >
            参加する
            <span aria-hidden>›</span>
          </button>
        </motion.form>

        <p className="landing-tip">
          <span aria-hidden>ⓘ</span>
          ルームコードは主催者から共有されます
        </p>
      </section>
    </main>
  );
}
