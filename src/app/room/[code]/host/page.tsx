"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BingoCard } from "@/components/bingo-card";
import { BingoEffects } from "@/components/bingo-effects";
import { DrawRoulette } from "@/components/draw-roulette";
import { useRoomRealtime } from "@/hooks/use-room-realtime";
import { cellsInLines, evaluateBingo, FREE_CELL } from "@/lib/bingo";
import { createBrowserClient } from "@/lib/supabase/client";
import { useSessionStore } from "@/store/session-store";

export default function HostPage() {
  const params = useParams<{ code: string }>();
  const code = String(params.code ?? "").toUpperCase();
  const router = useRouter();
  const playerId = useSessionStore((s) => s.getPlayerId(code));
  const [roomId, setRoomId] = useState<string>();
  const [muted, setMuted] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInviteUrl(`${window.location.origin}/room/${code}/join`);
  }, [code]);

  useEffect(() => {
    if (!playerId) {
      router.replace(`/room/${code}/join`);
      return;
    }
    const supabase = createBrowserClient();
    (async () => {
      const { data } = await supabase
        .from("players")
        .select("*")
        .eq("id", playerId)
        .single();
      if (!data?.is_host) {
        router.replace(`/room/${code}/play`);
        return;
      }
      setRoomId(data.room_id as string);
    })();
  }, [playerId, code, router]);

  const { room, players, loading, error } = useRoomRealtime(roomId);
  const me = players.find((p) => p.id === playerId);

  useEffect(() => {
    if (!room || !me || room.mode !== "auto") return;
    const drawn = new Set(room.drawn_items);
    const center = Math.floor((room.grid_size * room.grid_size) / 2);
    const nextOpened = new Set(me.opened_cells);
    nextOpened.add(center);
    me.card.forEach((label, index) => {
      if (label !== FREE_CELL && drawn.has(label)) nextOpened.add(index);
    });
    const next = Array.from(nextOpened).sort((a, b) => a - b);
    const same =
      next.length === me.opened_cells.length &&
      next.every((v, i) => v === me.opened_cells[i]);
    if (same) return;
    const supabase = createBrowserClient();
    void supabase.from("players").update({ opened_cells: next }).eq("id", me.id);
  }, [room, me]);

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

  async function handleDraw(item: string) {
    if (!room) return;
    const supabase = createBrowserClient();
    const drawn = [...room.drawn_items, item];
    await supabase
      .from("rooms")
      .update({
        drawn_items: drawn,
        status: "in_progress",
      })
      .eq("id", room.id);
  }

  async function copyInvite() {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (loading || !room || !me) {
    return (
      <main className="page">
        <p className="muted p-8 text-center">ホスト画面を準備中...</p>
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
      <div className="mx-auto w-full max-w-3xl px-3 py-5 sm:px-4">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="brand-mark">Original Bingo Maker</p>
            <h1 className="text-xl font-bold sm:text-2xl">ホスト進行画面</h1>
            <p className="muted text-sm">
              ルームコード <span className="code-pill">{code}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setMuted((v) => !v)}
            >
              {muted ? "ミュート解除" : "ミュート"}
            </button>
            <Link href={`/room/${code}/play`} className="btn btn-ghost">
              自分のカード
            </Link>
          </div>
        </div>

        <section className="panel mb-5 space-y-3">
          <h2 className="section-title">招待</h2>
          <p className="break-all text-sm">{inviteUrl}</p>
          <button type="button" className="btn btn-accent" onClick={copyInvite}>
            {copied ? "コピーしました" : "招待URLをコピー"}
          </button>
        </section>

        {room.mode === "auto" ? (
          <div className="mb-5">
            <DrawRoulette
              items={room.items}
              drawnItems={room.drawn_items}
              onDraw={handleDraw}
            />
          </div>
        ) : (
          <section className="panel mb-5">
            <h2 className="section-title">クリックモード</h2>
            <p className="muted text-sm">
              参加者は自分のカード上でマスをタップして開けます。ホスト側の抽選操作はありません。
            </p>
          </section>
        )}

        <section className="panel mb-5">
          <h2 className="section-title">参加者（{players.length}）</h2>
          <ul className="mt-3 space-y-2">
            {players.map((p) => {
              const s = evaluateBingo(p.opened_cells, room.grid_size);
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-2 text-sm"
                >
                  <span>
                    {p.nickname}
                    {p.is_host ? "（ホスト）" : ""}
                  </span>
                  <span className="muted">
                    開 {p.opened_cells.length}
                    {s.isBingo
                      ? ` / BINGO×${s.bingoCount}`
                      : s.isReach
                        ? " / リーチ"
                        : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="section-title mb-3">ホストのカード</h2>
          <BingoCard
            card={me.card}
            gridSize={room.grid_size}
            openedCells={me.opened_cells}
            reachCells={cellsInLines(status.reachLines)}
            bingoCells={cellsInLines(status.bingoLines)}
            interactive={room.mode === "click"}
            onCellClick={async (index) => {
              if (room.mode !== "click") return;
              const opened = new Set(me.opened_cells);
              if (opened.has(index)) return;
              opened.add(index);
              const supabase = createBrowserClient();
              await supabase
                .from("players")
                .update({
                  opened_cells: Array.from(opened).sort((a, b) => a - b),
                })
                .eq("id", me.id);
            }}
          />
        </section>
      </div>
    </main>
  );
}
