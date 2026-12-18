import type { Piece } from '@/domain/board/placement';

// Both colours use the filled symbols: the CSS colours them by piece, so a piece looks the same on
// every square. U+FE0E asks for the text glyph, because some phones draw the pawn as an emoji.
const SYMBOLS: Record<Piece['type'], string> = {
  k: '♚︎',
  q: '♛︎',
  r: '♜︎',
  b: '♝︎',
  n: '♞︎',
  p: '♟︎',
};

export function PieceGlyph({ piece }: Readonly<{ piece: Piece }>) {
  return (
    <span
      className={piece.color === 'w' ? 'piece white' : 'piece black'}
      data-piece={`${piece.color}${piece.type}`}
      aria-hidden="true"
    >
      {SYMBOLS[piece.type]}
    </span>
  );
}
