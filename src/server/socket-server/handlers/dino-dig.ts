import { createDinoBoard, digDinoBoard, DINO_SIZE, DINO_TURNS, DinoBoard } from '@server/game-logic/dino-dig';
import { GameGuard, GameHandler } from './handlers';

const sessions = new WeakMap<object, DinoBoard>();
export const isPrehistoricDinoGame: GameGuard = ({ game, data }) =>
  game.getId() === 961 && data.getPartyProgress()?.id === 'prehistoric-2016';

/** Waddle is an offline game. Run one player's dig using the original z# protocol. */
export const handleDinoJoin: GameHandler<[]> = async ({ penguin, msg }) => {
  // Reopening after leaving the game must start a fresh board.
  const board = createDinoBoard();
  sessions.set(penguin, board);
  await msg.send(penguin, 'jz', 961, 0);
  await msg.send(penguin, 'sz', 961, penguin.name, '', DINO_SIZE, DINO_SIZE, 34, 1,
    DINO_TURNS, 25, 1, board.crystalRow + ',' + board.crystalColumn, board.cells.join(','));
};

export const handleDinoDig: GameHandler<[string, string, number]> = async ({ penguin, msg, prst }, name, direction, index) => {
  const board = sessions.get(penguin);
  if (board === undefined || !digDinoBoard(board, name, direction, index)) return;
  await msg.send(penguin, 'zm', 961, name, direction, index);
  if (board.turns === DINO_TURNS) {
    // The client awards its displayed coin total locally. Persist it once here.
    const balance = penguin.currency.add(board.coins);
    prst(penguin);
    await msg.send(penguin, 'dzo', 961, board.coins, board.crystalFound ? 1 : 0, board.coins + (board.crystalFound ? 25 : 0));
    await msg.send(penguin, 'ac', balance);
    sessions.delete(penguin);
  }
};

export const handleDinoAbort: GameHandler<[]> = ({ penguin, msg }) => {
  sessions.delete(penguin);
  void msg.send(penguin, 'cz', 961);
};

// DinoHuntGameEngine completes through dzo and returns to the previous room.
// Ignore a legacy zo packet here so it cannot pay a second time.
export const handleDinoLeave: GameHandler<[number]> = ({ penguin }) => {
  sessions.delete(penguin);
};
