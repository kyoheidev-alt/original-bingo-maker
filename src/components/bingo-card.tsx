"use client";

import { FREE_CELL } from "@/lib/bingo";
import type { GridSize } from "@/lib/types";

type Props = {
  card: string[];
  gridSize: GridSize;
  openedCells: number[];
  reachCells?: Set<number>;
  bingoCells?: Set<number>;
  interactive?: boolean;
  onCellClick?: (index: number) => void;
};

export function BingoCard({
  card,
  gridSize,
  openedCells,
  reachCells,
  bingoCells,
  interactive = false,
  onCellClick,
}: Props) {
  const opened = new Set(openedCells);

  return (
    <div className="bingo-board mx-auto w-full max-w-lg">
      <div
        className="bingo-grid w-full"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        }}
      >
      {card.map((label, index) => {
        const isFree = label === FREE_CELL;
        const isOpen = opened.has(index) || isFree;
        const isReach = reachCells?.has(index) ?? false;
        const isBingo = bingoCells?.has(index) ?? false;

        return (
          <button
            key={`${index}-${label}`}
            type="button"
            disabled={!interactive || isFree || isOpen}
            onClick={() => onCellClick?.(index)}
            className={[
              "bingo-cell",
              isOpen ? "is-open" : "",
              isReach && !isBingo ? "is-reach" : "",
              isBingo ? "is-bingo" : "",
              interactive && !isOpen && !isFree ? "is-interactive" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="bingo-cell-label">{isFree ? "FREE" : label}</span>
          </button>
        );
      })}
      </div>
    </div>
  );
}
