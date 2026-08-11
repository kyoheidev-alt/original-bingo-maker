"use server";

import { createClient } from "@supabase/supabase-js";
import { generateBingoCard } from "@/lib/bingo";
import { generateRoomCode } from "@/lib/room-code";
import type { GameMode, GridSize, Player, Room } from "@/lib/types";
import { requiredItemCount } from "@/lib/types";

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase 環境変数が設定されていません");
  }
  return createClient(url, anonKey);
}

export type CreateRoomInput = {
  gridSize: GridSize;
  items: string[];
  mode: GameMode;
  hostNickname: string;
};

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function createRoomAction(
  input: CreateRoomInput,
): Promise<ActionResult<{ room: Room; player: Player }>> {
  try {
    const needed = requiredItemCount(input.gridSize);
    const items = input.items.map((i) => i.trim()).filter(Boolean);
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    for (const item of items) {
      if (seen.has(item)) duplicates.add(item);
      else seen.add(item);
    }
    if (duplicates.size > 0) {
      return {
        ok: false,
        error: `重複している項目があります: ${Array.from(duplicates).join("、")}`,
      };
    }

    if (items.length < needed) {
      return {
        ok: false,
        error: `項目が不足しています（あと ${needed - items.length} 個）`,
      };
    }
    if (!input.hostNickname.trim()) {
      return { ok: false, error: "ホストのニックネームを入力してください" };
    }

    const supabase = getServerSupabase();
    let room: Room | null = null;
    let lastError = "";

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateRoomCode();
      const { data, error } = await supabase
        .from("rooms")
        .insert({
          code,
          grid_size: input.gridSize,
          items: items.slice(0, needed),
          mode: input.mode,
          drawn_items: [],
          status: "waiting",
        })
        .select()
        .single();

      if (!error && data) {
        room = data as Room;
        break;
      }
      lastError = error?.message ?? "ルーム作成に失敗しました";
      if (error?.code !== "23505") break;
    }

    if (!room) {
      return { ok: false, error: lastError };
    }

    const card = generateBingoCard(room.items, room.grid_size);
    const { data: player, error: playerError } = await supabase
      .from("players")
      .insert({
        room_id: room.id,
        nickname: input.hostNickname.trim(),
        card,
        opened_cells: [Math.floor((room.grid_size * room.grid_size) / 2)],
        is_host: true,
      })
      .select()
      .single();

    if (playerError || !player) {
      return {
        ok: false,
        error: playerError?.message ?? "ホストプレイヤーの作成に失敗しました",
      };
    }

    return { ok: true, data: { room, player: player as Player } };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "ルーム作成に失敗しました",
    };
  }
}

export async function getRoomByCodeAction(
  code: string,
): Promise<ActionResult<Room>> {
  try {
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code.toUpperCase())
      .single();

    if (error || !data) {
      return { ok: false, error: "ルームが見つかりません" };
    }
    return { ok: true, data: data as Room };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "ルーム取得に失敗しました",
    };
  }
}

export async function joinRoomAction(input: {
  code: string;
  nickname: string;
}): Promise<ActionResult<{ room: Room; player: Player }>> {
  try {
    const nickname = input.nickname.trim();
    if (!nickname) {
      return { ok: false, error: "ニックネームを入力してください" };
    }

    const roomResult = await getRoomByCodeAction(input.code);
    if (!roomResult.ok) return roomResult;

    const room = roomResult.data;
    if (room.status === "finished") {
      return { ok: false, error: "このルームは終了しています" };
    }

    const supabase = getServerSupabase();
    const card = generateBingoCard(room.items, room.grid_size);
    const center = Math.floor((room.grid_size * room.grid_size) / 2);

    const { data: player, error } = await supabase
      .from("players")
      .insert({
        room_id: room.id,
        nickname,
        card,
        opened_cells: [center],
        is_host: false,
      })
      .select()
      .single();

    if (error || !player) {
      return { ok: false, error: error?.message ?? "参加に失敗しました" };
    }

    if (room.status === "waiting") {
      await supabase
        .from("rooms")
        .update({ status: "in_progress" })
        .eq("id", room.id);
    }

    return { ok: true, data: { room, player: player as Player } };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "参加に失敗しました",
    };
  }
}
