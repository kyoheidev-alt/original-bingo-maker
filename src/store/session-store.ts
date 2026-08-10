"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type SessionState = {
  playerIdByRoom: Record<string, string>;
  setPlayerId: (roomCode: string, playerId: string) => void;
  getPlayerId: (roomCode: string) => string | undefined;
  clearPlayerId: (roomCode: string) => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      playerIdByRoom: {},
      setPlayerId: (roomCode, playerId) =>
        set((state) => ({
          playerIdByRoom: {
            ...state.playerIdByRoom,
            [roomCode.toUpperCase()]: playerId,
          },
        })),
      getPlayerId: (roomCode) =>
        get().playerIdByRoom[roomCode.toUpperCase()],
      clearPlayerId: (roomCode) =>
        set((state) => {
          const next = { ...state.playerIdByRoom };
          delete next[roomCode.toUpperCase()];
          return { playerIdByRoom: next };
        }),
    }),
    { name: "original-bingo-session" },
  ),
);
