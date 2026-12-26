'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { cellsFromPlacement } from '@/domain/board/placement';
import { type Square, isDarkSquare } from '@/domain/board/square';
import type { SiteContent } from '@/shared/content';
import { PieceGlyph } from './PieceGlyph';

type BoardGridProps = Readonly<{
  placement: string;
  text: SiteContent['board'];
  disabled: boolean;
  onSquare: (square: Square) => void;
  /** Shows the board from the black side. */
  flipped?: boolean;
  /** Extra class of some squares, such as the selected one. */
  marks?: Partial<Record<Square, string>>;
}>;

// Index steps on the 8x8 grid, whose cells run from a8 to h1.
const STEPS: Readonly<Record<string, { file: number; row: number }>> = {
  ArrowLeft: { file: -1, row: 0 },
  ArrowRight: { file: 1, row: 0 },
  ArrowUp: { file: 0, row: -1 },
  ArrowDown: { file: 0, row: 1 },
};

const clamp = (value: number): number => Math.min(7, Math.max(0, value));

/** 64 buttons with a single tab stop: the arrow keys move between the squares. */
export function BoardGrid({
  placement,
  text,
  disabled,
  onSquare,
  flipped = false,
  marks = {},
}: BoardGridProps) {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (event: KeyboardEvent, index: number) => {
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = clamp(Math.floor(index / 8) + step.row) * 8 + clamp((index % 8) + step.file);
    setActive(next);
    buttons.current[next]?.focus();
  };

  const cells = cellsFromPlacement(placement);
  if (flipped) cells.reverse();

  return (
    <div className="board" role="group" aria-label={text.heading}>
      {cells.map(({ square, piece }, index) => (
        <button
          key={square}
          ref={(element) => {
            buttons.current[index] = element;
          }}
          type="button"
          data-square={square}
          className={[
            'board-square',
            isDarkSquare(square) ? 'dark' : 'light',
            marks[square] ?? '',
          ].join(' ')}
          aria-label={`${square}: ${
            piece === null ? text.emptySquare : text.pieces[piece.color][piece.type]
          }`}
          tabIndex={index === active ? 0 : -1}
          disabled={disabled}
          onClick={() => {
            setActive(index);
            onSquare(square);
          }}
          onKeyDown={(event) => {
            move(event, index);
          }}
        >
          {piece !== null && <PieceGlyph piece={piece} />}
        </button>
      ))}
    </div>
  );
}
