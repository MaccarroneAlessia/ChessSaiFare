import { type Piece, type SquareCell, cellsFromPlacement, placementOf } from './placement';
import type { Square } from './square';

export type Turn = Piece['color'];

export const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';

export function turnOf(fen: string): Turn {
  return fen.trim().split(/\s+/)[1] === 'b' ? 'b' : 'w';
}

export function pieceAt(fen: string, square: Square): Piece | null {
  const cell = cellsFromPlacement(placementOf(fen)).find((entry) => entry.square === square);
  return cell?.piece ?? null;
}

/**
 * Puts a piece on a square, or empties the square when the piece is null.
 * The result may break the chess rules (a half-built position): checkPosition reports why.
 */
export function setPiece(fen: string, square: Square, piece: Piece | null): string {
  const cells = cellsFromPlacement(placementOf(fen)).map((cell) =>
    cell.square === square ? { square, piece } : cell,
  );
  return editedFen(cells, turnOf(fen));
}

export function setTurn(fen: string, turn: Turn): string {
  return editedFen(cellsFromPlacement(placementOf(fen)), turn);
}

/**
 * The FEN of a position built by hand. There is no move history, so there is no en passant square
 * and the counters restart. Castling is allowed only with king and rook on their initial squares.
 */
function editedFen(cells: readonly SquareCell[], turn: Turn): string {
  return `${placementFromCells(cells)} ${turn} ${castlingRights(cells)} - 0 1`;
}

/** The inverse of cellsFromPlacement: 64 cells from a8 to h1 become the first FEN field. */
function placementFromCells(cells: readonly SquareCell[]): string {
  const ranks: string[] = [];
  for (let start = 0; start < cells.length; start += 8) {
    let text = '';
    let empty = 0;
    for (const { piece } of cells.slice(start, start + 8)) {
      if (piece === null) {
        empty++;
        continue;
      }
      if (empty > 0) text += String(empty);
      empty = 0;
      text += piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
    }
    ranks.push(empty > 0 ? text + String(empty) : text);
  }
  return ranks.join('/');
}

const CASTLING = [
  { right: 'K', color: 'w', king: 'e1', rook: 'h1' },
  { right: 'Q', color: 'w', king: 'e1', rook: 'a1' },
  { right: 'k', color: 'b', king: 'e8', rook: 'h8' },
  { right: 'q', color: 'b', king: 'e8', rook: 'a8' },
] as const;

function castlingRights(cells: readonly SquareCell[]): string {
  const holds = (square: Square, color: Turn, type: Piece['type']): boolean =>
    cells.some(
      (cell) => cell.square === square && cell.piece?.color === color && cell.piece.type === type,
    );
  const rights = CASTLING.filter(
    ({ color, king, rook }) => holds(king, color, 'k') && holds(rook, color, 'r'),
  ).map(({ right }) => right);
  return rights.join('') || '-';
}
