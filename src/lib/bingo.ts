import type { BingoLine, BingoStatus, GridSize } from "@/lib/types";

export const FREE_CELL = "FREE";

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/** 中央 FREE 固定で、残り項目をシャッフル配置したカードを生成 */
export function generateBingoCard(items: string[], gridSize: GridSize): string[] {
  const needed = gridSize * gridSize - 1;
  if (items.length < needed) {
    throw new Error(`項目が不足しています（必要: ${needed}）`);
  }

  const pool = shuffle(items).slice(0, needed);
  const card: string[] = [];
  const center = Math.floor((gridSize * gridSize) / 2);
  let itemIndex = 0;

  for (let i = 0; i < gridSize * gridSize; i++) {
    if (i === center) {
      card.push(FREE_CELL);
    } else {
      card.push(pool[itemIndex]!);
      itemIndex += 1;
    }
  }

  return card;
}

export function getCenterIndex(gridSize: GridSize): number {
  return Math.floor((gridSize * gridSize) / 2);
}

/** jsonb などからカード配列を正規化 */
export function normalizeCard(card: unknown): string[] {
  if (Array.isArray(card)) return card.map(String);
  if (card && typeof card === "object") {
    return Object.values(card as Record<string, unknown>).map(String);
  }
  return [];
}

/** 抽選済み項目に基づく開マス（表示・永続化共通） */
export function openedCellsForDrawn(
  card: unknown,
  gridSize: GridSize,
  drawnItems: string[],
  existingOpened: number[] = [],
): number[] {
  const cells = normalizeCard(card);
  const drawn = new Set(drawnItems);
  const opened = new Set(existingOpened);
  opened.add(getCenterIndex(gridSize));
  cells.forEach((label, index) => {
    if (label !== FREE_CELL && drawn.has(label)) opened.add(index);
  });
  return Array.from(opened).sort((a, b) => a - b);
}

export function getAllLines(gridSize: GridSize): BingoLine[] {
  const lines: BingoLine[] = [];

  for (let r = 0; r < gridSize; r++) {
    const cells = Array.from({ length: gridSize }, (_, c) => r * gridSize + c);
    lines.push({ type: "row", index: r, cells });
  }

  for (let c = 0; c < gridSize; c++) {
    const cells = Array.from({ length: gridSize }, (_, r) => r * gridSize + c);
    lines.push({ type: "col", index: c, cells });
  }

  lines.push({
    type: "diag",
    index: 0,
    cells: Array.from({ length: gridSize }, (_, i) => i * gridSize + i),
  });

  lines.push({
    type: "diag",
    index: 1,
    cells: Array.from(
      { length: gridSize },
      (_, i) => i * gridSize + (gridSize - 1 - i),
    ),
  });

  return lines;
}

export function evaluateBingo(
  openedCells: number[],
  gridSize: GridSize,
): BingoStatus {
  const opened = new Set(openedCells);
  const center = getCenterIndex(gridSize);
  opened.add(center);

  const reachLines: BingoLine[] = [];
  const bingoLines: BingoLine[] = [];

  for (const line of getAllLines(gridSize)) {
    const missing = line.cells.filter((cell) => !opened.has(cell));
    if (missing.length === 0) {
      bingoLines.push(line);
    } else if (missing.length === 1) {
      reachLines.push(line);
    }
  }

  return {
    reachLines,
    bingoLines,
    isReach: reachLines.length > 0 && bingoLines.length === 0,
    isBingo: bingoLines.length > 0,
    bingoCount: bingoLines.length,
  };
}

export function cellsInLines(lines: BingoLine[]): Set<number> {
  const set = new Set<number>();
  for (const line of lines) {
    for (const cell of line.cells) set.add(cell);
  }
  return set;
}
