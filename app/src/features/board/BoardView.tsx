'use client';

import { useState } from 'react';
import { START_FEN } from '@/domain/chess/rules';
import {
  type Piece,
  type SquareCell,
  cellsFromPlacement,
  placementOf,
} from '@/domain/board/placement';
import { isDarkSquare } from '@/domain/board/square';
import { parsePosition } from '@/domain/schemas/position';
import type { SiteContent } from '@/shared/content';

type BoardViewProps = Readonly<{ text: SiteContent['board'] }>;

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

/**
 * Board with a FEN field. The board always shows the last valid position: an invalid text
 * shows its reason, but never blocks the board.
 */
export function BoardView({ text }: BoardViewProps) {
  const [draft, setDraft] = useState(START_FEN);
  const [shown, setShown] = useState(START_FEN);

  const parsed = parsePosition(draft);
  const message = parsed.ok
    ? text.valid
    : parsed.reasons.map((reason) => text.reasons[reason]).join(' ');
  const cells = cellsFromPlacement(placementOf(shown));

  return (
    <section aria-labelledby="board-heading" className="board-section">
      <h2 id="board-heading">{text.heading}</h2>
      <label>
        <span>{text.fenLabel}</span>
        <input
          type="text"
          value={draft}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const result = parsePosition(next);
            if (result.ok) setShown(result.fen);
          }}
          aria-describedby="board-message"
          spellCheck={false}
          autoComplete="off"
        />
      </label>
      <p id="board-message" role="status">
        {message}
      </p>
      <div className="board" role="img" aria-label={text.heading}>
        {cells.map((cell) => (
          <Square key={cell.square} cell={cell} />
        ))}
      </div>
    </section>
  );
}

function Square({ cell }: Readonly<{ cell: SquareCell }>) {
  return (
    <div className={isDarkSquare(cell.square) ? 'board-square dark' : 'board-square light'}>
      {cell.piece !== null && (
        <span
          className={cell.piece.color === 'w' ? 'piece white' : 'piece black'}
          data-piece={`${cell.piece.color}${cell.piece.type}`}
        >
          {SYMBOLS[cell.piece.type]}
        </span>
      )}
    </div>
  );
}
