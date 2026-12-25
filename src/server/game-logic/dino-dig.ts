import { randomInt } from 'crypto';

export const DINO_SIZE = 10;
export const DINO_TURNS = 12;

export type DinoBoard = {
  cells: number[];
  crystalRow: number;
  crystalColumn: number;
  rows: Set<number>;
  columns: Set<number>;
  turns: number;
  coins: number;
  crystalFound: boolean;
};

/** The archived DinoHuntGameEngine uses a 10x10 grid and a 2x2 fragment. */
export function createDinoBoard(): DinoBoard {
  const crystalRow = randomInt(1, DINO_SIZE - 2);
  const crystalColumn = randomInt(1, DINO_SIZE - 2);
  const cells = Array<number>(DINO_SIZE * DINO_SIZE).fill(0);
  const eligible: number[] = [];
  for (let row = 0; row < DINO_SIZE; row++) {
    for (let col = 0; col < DINO_SIZE; col++) {
      if (row !== crystalRow && col !== crystalColumn) eligible.push(row * DINO_SIZE + col);
    }
  }
  for (let n = 0; n < 34; n++) {
    const index = randomInt(n, eligible.length);
    [eligible[n], eligible[index]] = [eligible[index], eligible[n]];
    cells[eligible[n]] = 1;
  }
  cells[crystalRow * DINO_SIZE + crystalColumn] = 100;
  return { cells, crystalRow, crystalColumn, rows: new Set(), columns: new Set(), turns: 0, coins: 0, crystalFound: false };
}

/** Validate the native right/down button names and alternate directions. */
export function digDinoBoard(board: DinoBoard, name: string, direction: string, index: number): boolean {
  if (board.turns >= DINO_TURNS || !Number.isSafeInteger(index) || index < 0 || index >= DINO_SIZE) return false;
  const expected = board.turns % 2 === 0 ? 'right' : 'down';
  if (direction !== expected || name !== direction + 'button' + index + '_mc') return false;
  const selected = direction === 'right' ? board.rows : board.columns;
  if (selected.has(index)) return false;
  selected.add(index);
  board.turns++;
  board.coins = 0;
  for (const row of board.rows) {
    for (const col of board.columns) {
      if (board.cells[row * DINO_SIZE + col] === 1) board.coins++;
    }
  }
  const r = board.crystalRow, c = board.crystalColumn;
  board.crystalFound = board.rows.has(r) && board.rows.has(r + 1) && board.columns.has(c) && board.columns.has(c + 1);
  return true;
}
