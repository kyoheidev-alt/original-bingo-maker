"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BingoCard } from "@/components/bingo-card";
import { BingoEffects } from "@/components/bingo-effects";
import { useRoomRealtime } from "@/hooks/use-room-realtime";
import { cellsInLines, evaluateBingo, FREE_CELL } from "@/lib/bingo";
import { createBrowserClient } from "@/lib/supabase/client";
import type { Player } from "@/lib/types";
import { useSessionStore } from "@/store/session-store";

export default function PlayPage() {
  const params = useParams<{ code: string }>();
  const code = String(params.code ?? "").toUpperCase();
  const router = useRouter();
  const playerId = useSessionStore((s) => s.getPlayerId(code));
  const [muted, setMuted] = useState(false);
  const [roomId, setRoomId] = useState<string>();
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    if (!playerId) {
      router.replace(`/room/${code}/join`);
      return;
    }

    const supabase = createBrowserClient();
    (async () => {
      const { data: player } = await supabase
        .from("players")
        .select("*, rooms(*)")
        .eq("id", playerId)
        .single();

      if (!player) {
        setBootError("プレイヤー情報が見つかりません。再入室してください。");
        return;
      }
      setRoomId(player.room_id as string);
    })();
  }, [playerId, code, router]);

  const { room, players, loading, error } = useRoomRealtime(roomId);
  const me = players.find((p) => p.id === playerId) as Player | undefined;

  const status = useMemo(() => {
    if (!me || !room) {
      return {
        reachLines: [],
        bingoLines: [],
        isReach: false,
        isBingo: false,
        bingoCount: 0,
      };
    }
    return evaluateBingo(me.opened_cells, room.grid_size);
  }, [me, room]);

  const reachCells = cellsInLines(status.reachLines);
  const bingoCells = cellsInLines(status.bingoLines);

  // 抽選モード: drawn_items に合わせて自動オープン
  useEffect(() => {
    if (!room || !me || room.mode !== "auto") return;
    const drawn = new Set(room.drawn_items);
    const center = Math.floor((room.grid_size * room.grid_size) / 2);
    const nextOpened = new Set(me.opened_cells);
    nextOpened.add(center);

    me.card.forEach((label, index) => {
      if (label !== FREE_CELL && drawn.has(label)) {
        nextOpened.add(index);
      }
    });

    const next = Array.from(nextOpened).sort((a, b) => a - b);
    const same =
      next.length === me.opened_cells.length &&
      next.every((v, i) => v === me.opened_cells[i]);
    if (same) return;

    const supabase = createBrowserClient();
    void supabase
      .from("players")
      .update({ opened_cells: next })
      .eq("id", me.id);
  }, [room, me]);

  async function toggleCell(index: number) {
    if (!me || !room || room.mode !== "click") return;
    if (me.card[index] === FREE_CELL) return;

    const opened = new Set(me.opened_cells);
    if (opened.has(index)) return;
    opened.add(index);
    const next = Array.from(opened).sort((a, b) => a - b);

    const supabase = createBrowserClient();
    await supabase
      .from("players")
      .update({ opened_cells: next })
      .eq("id", me.id);
  }

  if (bootError) {
    return (
      <main className="page">
        <div className="mx-auto max-w-md px-4 py-10">
          <p className="error-box">{bootError}</p>
          <Link href={`/room/${code}/join`} className="btn btn-primary mt-4">
            入室画面へ
          </Link>
        </div>
      </main>
    );
  }

  if (loading || !room || !me) {
    return (
      <main className="page">
        <p className="muted p-8 text-center">カードを準備中...</p>
        {error && <p className="error-box mx-4">{error}</p>}
      </main>
    );
  }

  return (
    <main className="page relative">
      <BingoEffects
        isBingo={status.isBingo}
        bingoCount={status.bingoCount}
        muted={muted}
      />
      <div className="mx-auto w-full max-w-lg px-3 py-5 sm:px-4">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="brand-mark">Original Bingo Maker</p>
            <h1 className="text-xl font-bold sm:text-2xl">{me.nickname} のカード</h1>
            <p className="muted text-sm">
              ルーム {code} ／{" "}
              {room.mode === "auto" ? "抽選モード" : "クリックモード"}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setMuted((v) => !v)}
          >
            {muted ? "ミュート解除" : "ミュート"}
          </button>
        </div>

        {(status.isReach || status.isBingo) && (
          <p
            className={`status-banner ${status.isBingo ? "is-bingo" : "is-reach"}`}
          >
            {status.isBingo
              ? status.bingoCount >= 2
                ? `${status.bingoCount} ライン BINGO!`
                : "BINGO!"
              : "リーチ！あと1マス"}
          </p>
        )}

        <BingoCard
          card={me.card}
          gridSize={room.grid_size}
          openedCells={me.opened_cells}
          reachCells={reachCells}
          bingoCells={bingoCells}
          interactive={room.mode === "click"}
          onCellClick={toggleCell}
        />

        {room.mode === "auto" && room.drawn_items.length > 0 && (
          <div className="mt-5">
            <p className="section-kicker">抽選済み</p>
            <div className="drawn-list">
              {room.drawn_items.map((item) => (
                <span key={item} className="chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="muted mt-6 text-center text-sm">
          参加者 {players.length} 人
        </p>
      </div>
    </main>
  );
}
