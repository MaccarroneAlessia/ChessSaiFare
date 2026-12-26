'use client';

import { useState, useSyncExternalStore } from 'react';
import { EMPTY_FEN, pieceAt, setPiece, setTurn, turnOf } from '@/domain/board/editor';
import { type History, createHistory, record, redo, undo } from '@/domain/board/history';
import { type Piece, placementOf } from '@/domain/board/placement';
import type { Square } from '@/domain/board/square';
import { START_FEN } from '@/domain/chess/rules';
import { parsePosition } from '@/domain/schemas/position';
import type { SiteContent } from '@/shared/content';
import { BoardGrid } from './BoardGrid';
import { PiecePalette } from './PiecePalette';

type BoardViewProps = Readonly<{ text: SiteContent['board'] }>;

const subscribeNever = () => () => undefined;

/** False in the static HTML, true once the buttons can answer. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/**
 * Board with a FEN field and a position editor. The board never blocks: a position that breaks the
 * rules shows its reasons, and a text that is not a position leaves the board as it was.
 */
export function BoardView({ text }: BoardViewProps) {
  const [history, setHistory] = useState(() => createHistory(START_FEN));
  const [draft, setDraft] = useState(START_FEN);
  const [selected, setSelected] = useState<Piece | null>(null);
  const [copyResult, setCopyResult] = useState('');
  const ready = useHydrated();

  const fen = history.present;
  const parsed = parsePosition(draft);
  const message = parsed.ok
    ? text.valid
    : parsed.reasons.map((reason) => text.reasons[reason]).join(' ');

  const show = (next: History) => {
    setHistory(next);
    setDraft(next.present);
    setCopyResult('');
  };
  const edit = (next: string) => {
    show(record(history, next));
  };

  const type = (value: string) => {
    setDraft(value);
    setCopyResult('');
    const result = parsePosition(value);
    if (result.ok) setHistory(record(history, result.fen, { typed: true }));
  };

  const touch = (square: Square) => {
    const current = pieceAt(fen, square);
    const same =
      current !== null && current.color === selected?.color && current.type === selected.type;
    if (current !== null && (selected === null || same)) edit(setPiece(fen, square, null));
    else if (selected !== null) edit(setPiece(fen, square, selected));
  };

  const copy = () => {
    navigator.clipboard.writeText(draft).then(
      () => {
        setCopyResult(text.copied);
      },
      () => {
        setCopyResult(text.copyFailed);
      },
    );
  };

  const actions = [
    {
      label: text.start,
      run: () => {
        edit(START_FEN);
      },
      off: false,
    },
    {
      label: text.clear,
      run: () => {
        edit(EMPTY_FEN);
      },
      off: false,
    },
    {
      label: text.undo,
      run: () => {
        show(undo(history));
      },
      off: history.past.length === 0,
    },
    {
      label: text.redo,
      run: () => {
        show(redo(history));
      },
      off: history.future.length === 0,
    },
    { label: text.copy, run: copy, off: false },
  ];

  return (
    <section aria-labelledby="board-heading" className="board-section">
      <h2 id="board-heading">{text.heading}</h2>
      <label>
        <span>{text.fenLabel}</span>
        <input
          type="text"
          value={draft}
          onChange={(event) => {
            type(event.target.value);
          }}
          aria-describedby="board-message"
          spellCheck={false}
          autoComplete="off"
        />
      </label>
      <p id="board-message" role="status">
        {message}
      </p>
      <BoardGrid placement={placementOf(fen)} text={text} disabled={!ready} onSquare={touch} />
      <p>{text.help}</p>
      <PiecePalette text={text} selected={selected} disabled={!ready} onSelect={setSelected} />
      <div className="board-toolbar" role="group" aria-label={text.turnLabel}>
        {(['w', 'b'] as const).map((turn) => (
          <button
            key={turn}
            type="button"
            className="filter-button"
            aria-pressed={turnOf(fen) === turn}
            disabled={!ready}
            onClick={() => {
              if (turnOf(fen) !== turn) edit(setTurn(fen, turn));
            }}
          >
            {text.turns[turn]}
          </button>
        ))}
      </div>
      <div className="board-toolbar">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="filter-button"
            disabled={!ready || action.off}
            onClick={action.run}
          >
            {action.label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{copyResult}</p>
      {parsePosition(fen).ok && (
        <p>
          <a className="board-play" href={`${text.playPath}?fen=${encodeURIComponent(fen)}`}>
            {text.playHere}
          </a>
        </p>
      )}
    </section>
  );
}
