export type GridSize = 3 | 5 | 7 | 9;
export type GameMode = "auto" | "click";
export type RoomStatus = "waiting" | "in_progress" | "finished";

export type Room = {
  id: string;
  code: string;
  grid_size: GridSize;
  items: string[];
  mode: GameMode;
  drawn_items: string[];
  status: RoomStatus;
  created_at: string;
};

export type Player = {
  id: string;
  room_id: string;
  nickname: string;
  card: string[];
  opened_cells: number[];
  is_host: boolean;
  joined_at: string;
};

export type LineType = "row" | "col" | "diag";

export type BingoLine = {
  type: LineType;
  index: number;
  cells: number[];
};

export type BingoStatus = {
  reachLines: BingoLine[];
  bingoLines: BingoLine[];
  isReach: boolean;
  isBingo: boolean;
  bingoCount: number;
};

export const GRID_SIZES: GridSize[] = [3, 5, 7, 9];

export function requiredItemCount(gridSize: GridSize): number {
  return gridSize * gridSize - 1;
}
