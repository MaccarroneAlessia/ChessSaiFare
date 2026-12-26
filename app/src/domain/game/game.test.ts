import { describe, expect, it } from 'vitest';
import { START_FEN } from '../chess/rules';
import {
  type Game,
  createGame,
  moveFromUci,
  needsPromotion,
  playMove,
  takeBack,
  targetsFrom,
  viewGame,
} from './game';

function after(fen: string, ...moves: string[]): Game {
  return moves.reduce((game, uci) => {
    const next = playMove(game, moveFromUci(uci));
    if (next === null) throw new Error(`illegal move ${uci}`);
    return next;
  }, createGame(fen));
}

describe('game', () => {
  it('records the moves with their numbers', () => {
    const view = viewGame(after(START_FEN, 'e2e4', 'e7e5', 'g1f3'));
    expect(view.records.map((r) => `${String(r.number)}${r.color} ${r.san}`)).toEqual([
      '1w e4',
      '1b e5',
      '2w Nf3',
    ]);
    expect(view.turn).toBe('b');
    expect(view.outcome).toBeNull();
  });

  it('lists the squares a piece can reach', () => {
    expect(targetsFrom(createGame(START_FEN), 'g1').sort()).toEqual(['f3', 'h3']);
  });

  it('rejects an illegal move', () => {
    expect(playMove(createGame(START_FEN), { from: 'e2', to: 'e5' })).toBeNull();
  });

  it('asks for the promotion piece and applies it', () => {
    const game = createGame('8/P6k/8/8/8/8/7K/8 w - - 0 1');
    expect(needsPromotion(game, 'a7', 'a8')).toBe(true);
    expect(viewGame(after(game.startFen, 'a7a8n')).fen.startsWith('N7/')).toBe(true);
  });

  it('detects checkmate, stalemate, repetition and missing material', () => {
    expect(viewGame(after(START_FEN, 'f2f3', 'e7e5', 'g2g4', 'd8h4')).outcome).toEqual({
      kind: 'checkmate',
      winner: 'b',
    });
    expect(viewGame(createGame('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).outcome?.kind).toBe('stalemate');
    const shuffle = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
    expect(viewGame(after(START_FEN, ...shuffle, ...shuffle)).outcome?.kind).toBe('repetition');
    expect(viewGame(createGame('7k/8/8/8/8/8/8/K7 w - - 0 1')).outcome?.kind).toBe('material');
    expect(viewGame(createGame('7k/8/8/8/8/8/8/KR6 w - - 100 80')).outcome?.kind).toBe(
      'fifty-moves',
    );
  });

  it('takes back the player move and the reply', () => {
    const game = after(START_FEN, 'e2e4', 'e7e5', 'g1f3', 'b8c6');
    expect(takeBack(game, 'w').moves).toHaveLength(2);
    // With the bot still to answer, only the player's move goes.
    expect(takeBack(after(START_FEN, 'e2e4'), 'w').moves).toHaveLength(0);
    expect(takeBack(createGame(START_FEN), 'w').moves).toHaveLength(0);
  });
});
