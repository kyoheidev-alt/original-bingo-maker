"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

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
      <header className="landing-nav">
        <Link href="/" className="landing-wordmark">
          オリジナル<span>ビンゴ</span>
        </Link>
        <Link href="/create" className="landing-nav-cta">
          ルーム作成
        </Link>
      </header>

      <section className="landing-hero">
        <motion.div
          className="landing-hero-inner"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="landing-eyebrow">
            <span>オリジナルビンゴメーカー</span>
            <span>言葉を並べて、その場で配る</span>
          </p>
          <h1 className="landing-brand">
            BINGO
            <em>.</em>
          </h1>
          <p className="landing-hero-copy">
            好きな項目でカードを作り、ルームコードで集まってリアルタイムに遊ぶ。
            抽選でも、タップ開けでも。
          </p>
          <dl className="landing-meta">
            <div>
              <dt>作る</dt>
              <dd>項目リスト</dd>
            </div>
            <div>
              <dt>配る</dt>
              <dd>ルームコード</dd>
            </div>
            <div>
              <dt>遊ぶ</dt>
              <dd>同時進行</dd>
            </div>
          </dl>
        </motion.div>
      </section>

      <div className="landing-marquee" aria-hidden>
        <div className="landing-marquee-track">
          <span>
            好きな言葉でビンゴ ✱ ホストが進行 ✱ 参加はコードひとつ ✱ リーチもビンゴもその場で ✱
          </span>
          <span>
            好きな言葉でビンゴ ✱ ホストが進行 ✱ 参加はコードひとつ ✱ リーチもビンゴもその場で ✱
          </span>
        </div>
      </div>

      <section className="landing-body">
        <motion.div
          className="landing-slab is-create"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
        >
          <p className="landing-slab-kicker">Host</p>
          <h2 className="landing-slab-title">ルームを作る</h2>
          <p className="landing-slab-text">
            マス数と項目を決めて、招待URLを配る側になります。
          </p>
          <Link href="/create" className="landing-btn is-create">
            作成する
          </Link>
        </motion.div>

        <motion.form
          className="landing-slab is-join"
          onSubmit={handleJoin}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.35 }}
        >
          <p className="landing-slab-kicker">Player</p>
          <h2 className="landing-slab-title">ルームに入る</h2>
          <p className="landing-slab-text">
            主催者から受け取ったコードを入れて参加します。
          </p>
          <input
            className="landing-input"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ROOM CODE"
            maxLength={8}
            aria-label="ルームコード"
          />
          <button
            type="submit"
            className="landing-btn is-join"
            disabled={!code.trim()}
          >
            参加する
          </button>
        </motion.form>
      </section>

      <p className="landing-tip">ルームコードは主催者から共有されます</p>

      <footer className="landing-footer" aria-hidden>
        <div className="landing-footer-track">
          <span>
            ORIGINAL BINGO MAKER · 作って · 配って · 遊べ · ORIGINAL BINGO MAKER ·
          </span>
          <span>
            ORIGINAL BINGO MAKER · 作って · 配って · 遊べ · ORIGINAL BINGO MAKER ·
          </span>
        </div>
      </footer>
    </main>
  );
}
