"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/supabase/client";
import type { Player, Room } from "@/lib/types";

export function useRoomRealtime(roomId: string | undefined) {
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const supabase = createBrowserClient();
    let cancelled = false;

    async function loadInitial() {
      setLoading(true);
      const [
        { data: roomData, error: roomError },
        { data: playersData, error: playersError },
      ] = await Promise.all([
        supabase.from("rooms").select("*").eq("id", roomId).single(),
        supabase
          .from("players")
          .select("*")
          .eq("room_id", roomId)
          .order("joined_at", { ascending: true }),
      ]);

      if (cancelled) return;
      if (roomError || playersError) {
        setError(roomError?.message ?? playersError?.message ?? "読み込み失敗");
        setLoading(false);
        return;
      }
      setRoom(roomData as Room);
      setPlayers((playersData as Player[]) ?? []);
      setLoading(false);
    }

    void loadInitial();

    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rooms",
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.new) setRoom(payload.new as Room);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "players",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const next = payload.new as Player;
          setPlayers((prev) => {
            if (prev.some((p) => p.id === next.id)) return prev;
            return [...prev, next];
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "players",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const next = payload.new as Player;
          setPlayers((prev) =>
            prev.map((p) => (p.id === next.id ? { ...p, ...next } : p)),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "players",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const old = payload.old as { id?: string };
          if (!old.id) return;
          setPlayers((prev) => prev.filter((p) => p.id !== old.id));
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [roomId]);

  return { room, players, loading, error, setRoom, setPlayers };
}
