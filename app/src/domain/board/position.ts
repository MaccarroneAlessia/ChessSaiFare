import { Chess } from 'chess.js';
import { checkFen } from '../chess/rules';
import { cellsFromPlacement, placementOf } from './placement';

export type PositionReason =
  | 'invalid-fen'
  | 'kings'
  | 'pawn-back-rank'
  | 'too-many-pawns'
  | 'too-many-pieces'
  | 'kings-adjacent'
  | 'opponent-in-check';

type PositionCheck = { ok: true } | { ok: false; reasons: readonly PositionReason[] };

/** Writes a FEN with single spaces between fields and no whitespace around it. */
export function normalizeFen(text: string): string {
  return text.trim().split(/\s+/).join(' ');
}

/**
 * Checks a position built by hand (the position editor) before it is used for play or analysis.
 * Rules: one king per colour, no pawn on the first or eighth rank, at most eight pawns per colour,
 * no more promoted pieces than missing pawns, kings apart, and the side that is not to move is not
 * in check.
 * The placement rules run first, so the user gets a specific reason instead of a generic FEN error.
 */
export function checkPosition(text: string): PositionCheck {
  const fen = normalizeFen(text);
  const placement = placementOf(fen);
  const ranks = placement.split('/');
  if (ranks.length !== 8) return { ok: false, reasons: ['invalid-fen'] };

  const count = (piece: string): number => placement.split(piece).length - 1;

  const reasons: PositionReason[] = [];
  if (count('K') !== 1 || count('k') !== 1) reasons.push('kings');
  if (/[pP]/.test(ranks[0] ?? '') || /[pP]/.test(ranks[7] ?? '')) reasons.push('pawn-back-rank');
  if (count('P') > 8 || count('p') > 8) reasons.push('too-many-pawns');
  else if (tooManyPieces(count, 'PQRBN') || tooManyPieces(count, 'pqrbn')) {
    reasons.push('too-many-pieces');
  }
  if (reasons.length > 0) return { ok: false, reasons };

  if (!checkFen(fen).ok) return { ok: false, reasons: ['invalid-fen'] };
  if (kingsAdjacent(fen)) return { ok: false, reasons: ['kings-adjacent'] };
  if (opponentInCheck(fen)) return { ok: false, reasons: ['opponent-in-check'] };
  return { ok: true };
}

/** Every queen, rook, bishop or knight beyond the initial ones needs a pawn that was promoted. */
function tooManyPieces(count: (piece: string) => number, letters: 'PQRBN' | 'pqrbn'): boolean {
  const [pawn = '', ...others] = letters;
  const initial = [1, 2, 2, 2];
  const promoted = others.reduce(
    (total, piece, index) => total + Math.max(0, count(piece) - (initial[index] ?? 0)),
    0,
  );
  return promoted > 8 - count(pawn);
}

/** Expects a position with one king per colour. */
function kingsAdjacent(fen: string): boolean {
  const kings = cellsFromPlacement(placementOf(fen)).flatMap((cell, index) =>
    cell.piece?.type === 'k' ? [{ file: index % 8, row: Math.floor(index / 8) }] : [],
  );
  const [first, second] = kings;
  if (first === undefined || second === undefined) return false;
  return Math.abs(first.file - second.file) <= 1 && Math.abs(first.row - second.row) <= 1;
}

/**
 * Checks whether the side that is NOT to move is attacked, by asking chess.js with the turn flipped.
 * Expects a normalized FEN (single spaces).
 */
function opponentInCheck(fen: string): boolean {
  const fields = fen.split(' ');
  fields[1] = fields[1] === 'w' ? 'b' : 'w';
  fields[3] = '-';
  try {
    return new Chess(fields.join(' ')).isCheck();
  } catch {
    // chess.js refused the flipped position: treat it as not playable rather than accept it.
    return true;
  }
}
