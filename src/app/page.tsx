"use client";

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
    <main className="hero-page">
      <div className="hero-atmosphere" aria-hidden />
      <div className="hero-content">
        <p className="brand-hero">Original Bingo Maker</p>
        <h1 className="hero-title">好きな項目で、リアルタイム対戦ビンゴ</h1>
        <p className="hero-lead">
          ボウリング大会や飲み会のお題をカードにして、みんなで同時に盛り上がろう。
        </p>
        <div className="hero-actions">
          <Link href="/create" className="btn btn-primary">
            ルームを作成
          </Link>
          <form onSubmit={handleJoin} className="join-inline">
            <input
              className="field"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ルームコード"
              maxLength={8}
              aria-label="ルームコード"
            />
            <button type="submit" className="btn btn-accent" disabled={!code.trim()}>
              参加
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
