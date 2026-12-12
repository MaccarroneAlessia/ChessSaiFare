import type { Piece } from '@/domain/board/placement';
import type { SiteContent } from '@/shared/content';
import { PieceGlyph } from './PieceGlyph';

type PiecePaletteProps = Readonly<{
  text: SiteContent['board'];
  selected: Piece | null;
  disabled: boolean;
  onSelect: (piece: Piece | null) => void;
}>;

const TYPES = ['k', 'q', 'r', 'b', 'n', 'p'] as const;
const SPARE: readonly Piece[] = (['w', 'b'] as const).flatMap((color) =>
  TYPES.map((type) => ({ color, type })),
);

/** The spare pieces. Pressing the selected one again puts it down. */
export function PiecePalette({ text, selected, disabled, onSelect }: PiecePaletteProps) {
  return (
    <div className="palette" role="group" aria-label={text.paletteLabel}>
      {SPARE.map((piece) => {
        const pressed = selected?.color === piece.color && selected.type === piece.type;
        return (
          <button
            key={`${piece.color}${piece.type}`}
            type="button"
            className="palette-piece"
            aria-label={text.pieces[piece.color][piece.type]}
            aria-pressed={pressed}
            disabled={disabled}
            onClick={() => {
              onSelect(pressed ? null : piece);
            }}
          >
            <PieceGlyph piece={piece} />
          </button>
        );
      })}
    </div>
  );
}
