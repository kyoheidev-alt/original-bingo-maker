"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useTransition } from "react";
import { getRoomByCodeAction, joinRoomAction } from "@/lib/actions/rooms";
import type { Room } from "@/lib/types";
import { useSessionStore } from "@/store/session-store";

export default function JoinPage() {
  const params = useParams<{ code: string }>();
  const code = String(params.code ?? "").toUpperCase();
  const router = useRouter();
  const setPlayerId = useSessionStore((s) => s.setPlayerId);
  const existingId = useSessionStore((s) => s.getPlayerId(code));

  const [nickname, setNickname] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getRoomByCodeAction(code);
      if (cancelled) return;
      if (!result.ok) {
        setError(result.error);
        setLoadingRoom(false);
        return;
      }
      setRoom(result.data);
      setLoadingRoom(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [code]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await joinRoomAction({ code, nickname });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPlayerId(code, result.data.player.id);
      router.push(`/room/${code}/play`);
    });
  }

  return (
    <main className="page">
      <div className="mx-auto w-full max-w-md px-4 py-8">
        <Link href="/" className="back-link">
          ← トップへ
        </Link>
        <header className="mb-8 mt-4">
          <p className="brand-mark">Original Bingo Maker</p>
          <h1 className="page-title">ルームに参加</h1>
          <p className="lead">
            コード <span className="code-pill">{code}</span>
          </p>
        </header>

        {loadingRoom && <p className="muted">ルーム情報を読み込み中...</p>}

        {room && (
          <div className="panel space-y-4">
            <p className="text-sm">
              {room.grid_size}×{room.grid_size} ／{" "}
              {room.mode === "auto" ? "抽選モード" : "クリックモード"}
            </p>
            {existingId && (
              <Link href={`/room/${code}/play`} className="btn btn-ghost w-full">
                前回のセッションで続行
              </Link>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-2">
                <span className="section-title text-base">ニックネーム</span>
                <input
                  className="field"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="表示名を入力"
                  maxLength={20}
                  required
                />
              </label>
              {error && <p className="error-box">{error}</p>}
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={pending || !nickname.trim()}
              >
                {pending ? "入室中..." : "入室する"}
              </button>
            </form>
          </div>
        )}

        {!loadingRoom && !room && error && (
          <p className="error-box">{error}</p>
        )}
      </div>
    </main>
  );
}
