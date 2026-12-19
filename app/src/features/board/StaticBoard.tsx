import { cellsFromPlacement } from '@/domain/board/placement';
import { isDarkSquare } from '@/domain/board/square';
import { PieceGlyph } from './PieceGlyph';

type StaticBoardProps = Readonly<{
  placement: string;
  label: string;
  highlighted: readonly string[];
  /** Shows the board from the black side. */
  flipped: boolean;
}>;

/** A board to look at: the squares of the last move are outlined. */
export function StaticBoard({ placement, label, highlighted, flipped }: StaticBoardProps) {
  const cells = cellsFromPlacement(placement);
  if (flipped) cells.reverse();
  return (
    <div className="board readonly" role="img" aria-label={label}>
      {cells.map(({ square, piece }) => (
        <div
          key={square}
          data-square={square}
          className={[
            'board-square',
            isDarkSquare(square) ? 'dark' : 'light',
            highlighted.includes(square) ? 'last' : '',
          ].join(' ')}
        >
          {piece !== null && <PieceGlyph piece={piece} />}
        </div>
      ))}
    </div>
  );
}
