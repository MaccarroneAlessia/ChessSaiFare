import { describe, expect, it } from 'vitest';
import { START_FEN } from '../chess/rules';
import { EMPTY_FEN, pieceAt, setPiece, setTurn, turnOf } from './editor';
import { checkPosition } from './position';

describe('setPiece', () => {
  it('puts a piece on an empty square', () => {
    const fen = setPiece(EMPTY_FEN, 'e4', { color: 'w', type: 'n' });
    expect(fen).toBe('8/8/8/8/4N3/8/8/8 w - - 0 1');
    expect(pieceAt(fen, 'e4')).toEqual({ color: 'w', type: 'n' });
  });

  it('empties a square', () => {
    const fen = setPiece(START_FEN, 'e2', null);
    expect(fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1');
  });

  it('keeps the side to move', () => {
    const fen = setPiece('4k3/8/8/8/8/8/8/4K3 b - - 3 9', 'a2', { color: 'w', type: 'p' });
    expect(fen).toBe('4k3/8/8/8/8/8/P7/4K3 b - - 0 1');
  });

  it('drops the castling right of a rook that left its square', () => {
    expect(setPiece(START_FEN, 'h1', null).split(' ')[2]).toBe('Qkq');
  });

  it('allows castling only with king and rook on their initial squares', () => {
    let fen = setPiece(EMPTY_FEN, 'e1', { color: 'w', type: 'k' });
    fen = setPiece(fen, 'a1', { color: 'w', type: 'r' });
    fen = setPiece(fen, 'g8', { color: 'b', type: 'r' });
    expect(fen.split(' ')[2]).toBe('Q');
  });

  it('can build a playable position from an empty board', () => {
    let fen = setPiece(EMPTY_FEN, 'e1', { color: 'w', type: 'k' });
    fen = setPiece(fen, 'e8', { color: 'b', type: 'k' });
    expect(checkPosition(fen)).toEqual({ ok: true });
  });
});

describe('setTurn', () => {
  it('changes the side to move and drops the en passant square', () => {
    const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
    const fen = setTurn(afterE4, 'w');
    expect(turnOf(fen)).toBe('w');
    expect(fen.split(' ')[3]).toBe('-');
  });
});
