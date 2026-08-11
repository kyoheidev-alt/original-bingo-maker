"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BingoCard } from "@/components/bingo-card";
import { BingoEffects } from "@/components/bingo-effects";
import { DrawRoulette } from "@/components/draw-roulette";
import { useRoomRealtime } from "@/hooks/use-room-realtime";
import {
  cellsInLines,
  evaluateBingo,
  normalizeCard,
  openedCellsForDrawn,
} from "@/lib/bingo";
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
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const savedScrollRef = useRef(0);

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

  const { room, players, loading, error, setRoom, setPlayers } =
    useRoomRealtime(roomId);
  const me = players.find((p) => p.id === playerId);

  // 抽選モードでは drawn_items から表示用の開マスを導出（即時反映）
  const displayOpenedByPlayer = useMemo(() => {
    if (!room) return {} as Record<string, number[]>;
    const map: Record<string, number[]> = {};
    for (const p of players) {
      map[p.id] =
        room.mode === "auto"
          ? openedCellsForDrawn(
              p.card,
              room.grid_size,
              room.drawn_items,
              p.opened_cells,
            )
          : p.opened_cells;
    }
    return map;
  }, [room, players]);

  const myOpened = me ? (displayOpenedByPlayer[me.id] ?? me.opened_cells) : [];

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
    return evaluateBingo(myOpened, room.grid_size);
  }, [me, room, myOpened]);

  // スクロール位置を保持（再レンダー後に復元）
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    const onScroll = () => {
      savedScrollRef.current = el.scrollTop;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [room?.id]);

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    if (el.scrollTop !== savedScrollRef.current) {
      el.scrollTop = savedScrollRef.current;
    }
  });

  async function handleDraw(item: string) {
    if (!room) return;
    const drawn = [...room.drawn_items, item];
    const nextRoom = { ...room, drawn_items: drawn, status: "in_progress" as const };

    // 楽観更新: ルーム＋全プレイヤーの開マス
    setRoom(nextRoom);
    const nextPlayers = players.map((p) => ({
      ...p,
      card: normalizeCard(p.card),
      opened_cells: openedCellsForDrawn(
        p.card,
        room.grid_size,
        drawn,
        p.opened_cells,
      ),
    }));
    setPlayers(nextPlayers);

    const supabase = createBrowserClient();
    await supabase
      .from("rooms")
      .update({
        drawn_items: drawn,
        status: "in_progress",
      })
      .eq("id", room.id);

    await Promise.all(
      nextPlayers.map((p) =>
        supabase
          .from("players")
          .update({ opened_cells: p.opened_cells })
          .eq("id", p.id),
      ),
    );
  }

  async function copyInvite() {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // 初回のみローディング表示（以降は中身を維持してスクロールを守る）
  if ((loading && !room) || !room || !me) {
    return (
      <main className="page">
        <p className="muted p-8 text-center">ホスト画面を準備中...</p>
        {error && <p className="error-box mx-4">{error}</p>}
      </main>
    );
  }

  const myCard = normalizeCard(me.card);

  return (
    <main className="page relative">
      <BingoEffects
        isBingo={status.isBingo}
        bingoCount={status.bingoCount}
        muted={muted}
      />
      <div
        ref={scrollBoxRef}
        className="mx-auto h-[100dvh] w-full max-w-3xl overflow-y-auto px-3 py-5 sm:px-4"
      >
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
              const opened = displayOpenedByPlayer[p.id] ?? p.opened_cells;
              const s = evaluateBingo(opened, room.grid_size);
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border border-[#ffe0ec] bg-white px-3 py-2 text-sm font-bold shadow-[0_8px_16px_rgba(240,66,123,0.08)]"
                >
                  <span>
                    {p.nickname}
                    {p.is_host ? "（ホスト）" : ""}
                  </span>
                  <span className="muted">
                    開 {opened.length}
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
            card={myCard}
            gridSize={room.grid_size}
            openedCells={myOpened}
            reachCells={cellsInLines(status.reachLines)}
            bingoCells={cellsInLines(status.bingoLines)}
            interactive={room.mode === "click"}
            onCellClick={async (index) => {
              if (room.mode !== "click") return;
              const opened = new Set(me.opened_cells);
              if (opened.has(index)) return;
              opened.add(index);
              const next = Array.from(opened).sort((a, b) => a - b);
              const prevOpened = me.opened_cells;
              setPlayers((list) =>
                list.map((p) =>
                  p.id === me.id ? { ...p, opened_cells: next } : p,
                ),
              );
              const supabase = createBrowserClient();
              const { error: updateError } = await supabase
                .from("players")
                .update({ opened_cells: next })
                .eq("id", me.id);
              if (updateError) {
                setPlayers((list) =>
                  list.map((p) =>
                    p.id === me.id ? { ...p, opened_cells: prevOpened } : p,
                  ),
                );
              }
            }}
          />
        </section>
      </div>
    </main>
  );
}
