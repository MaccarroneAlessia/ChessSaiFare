'use client';

import { useEffect, useState } from 'react';
import { placementOf } from '@/domain/board/placement';
import type { Square } from '@/domain/board/square';
import { START_FEN } from '@/domain/chess/rules';
import {
  type Color,
  type Game,
  type GameMove,
  type Promotion,
  createGame,
  moveFromUci,
  needsPromotion,
  playMove,
  takeBack,
  targetsFrom,
  viewGame,
} from '@/domain/game/game';
import { BOT_LEVELS, BOT_SETTINGS, type BotLevel } from '@/domain/game/levels';
import { sanToItalian } from '@/domain/notation/italian';
import { parsePosition } from '@/domain/schemas/position';
import { BoardGrid } from '@/features/board/BoardGrid';
import { PieceGlyph } from '@/features/board/PieceGlyph';
import { useHydrated } from '@/features/shared/useHydrated';
import { createBrowserEngineWorker } from '@/infrastructure/engine/browserWorker';
import { StockfishWorkerEngine } from '@/infrastructure/engine/stockfishWorkerEngine';
import { type Locale, contentFor } from '@/shared/content';
import { playText } from '@/shared/content/play';

const ENGINE_URL = '/engine/stockfish-19-lite-single.js';
// The first request also downloads the engine, which can be slow on a phone.
const ENGINE_TIMEOUT_MS = 30_000;
// A reply that is instant is hard to follow.
const MIN_REPLY_MS = 400;
const PROMOTIONS: readonly Promotion[] = ['q', 'r', 'b', 'n'];

/** A game against Stockfish. Nothing is saved: reloading the page starts again. */
export function PlayView({ locale }: Readonly<{ locale: Locale }>) {
  // The start position comes from the address, which only the browser knows.
  return useHydrated() ? <PlayGame locale={locale} /> : null;
}

function readStart(): { fen: string; bad: boolean } {
  const requested = new URLSearchParams(window.location.search).get('fen');
  if (requested === null) return { fen: START_FEN, bad: false };
  const parsed = parsePosition(requested);
  return parsed.ok ? { fen: parsed.fen, bad: false } : { fen: START_FEN, bad: true };
}

function PlayGame({ locale }: Readonly<{ locale: Locale }>) {
  const text = playText[locale];
  const board = contentFor(locale).board;

  const [start] = useState(readStart);
  const [game, setGame] = useState<Game>(() => createGame(start.fen));
  // Whoever has the move in the start position is the player's colour.
  const [player, setPlayer] = useState<Color>(() => viewGame(createGame(start.fen)).turn);
  const [level, setLevel] = useState<BotLevel>('easy');
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<GameMove | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [engine] = useState(
    () => new StockfishWorkerEngine(() => createBrowserEngineWorker(ENGINE_URL), ENGINE_TIMEOUT_MS),
  );

  const view = viewGame(game);
  const botToMove = view.outcome === null && view.turn !== player;
  const targets = selected === null ? [] : targetsFrom(game, selected);

  useEffect(
    () => () => {
      engine.dispose();
    },
    [engine],
  );

  useEffect(() => {
    if (!botToMove) return;
    let cancelled = false;
    const { depth, skill } = BOT_SETTINGS[level];
    const pause = new Promise((resolve) => setTimeout(resolve, MIN_REPLY_MS));
    Promise.all([engine.evaluate(view.fen, depth, skill), pause]).then(
      ([result]) => {
        if (cancelled) return;
        const next = playMove(game, moveFromUci(result.bestMove));
        if (next === null) setFailed(true);
        else setGame(next);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [engine, game, level, botToMove, view.fen, attempt]);

  const show = (next: Game) => {
    setGame(next);
    setSelected(null);
    setPromotion(null);
    setFailed(false);
  };

  const move = (next: GameMove) => {
    const played = playMove(game, next);
    if (played !== null) show(played);
  };

  const touch = (square: Square) => {
    if (botToMove || view.outcome !== null) return;
    if (selected !== null && targets.includes(square)) {
      const next = { from: selected, to: square };
      if (needsPromotion(game, selected, square)) setPromotion(next);
      else move(next);
      return;
    }
    setPromotion(null);
    setSelected(square !== selected && targetsFrom(game, square).length > 0 ? square : null);
  };

  const status = () => {
    const { outcome } = view;
    if (outcome?.kind === 'checkmate') return outcome.winner === player ? text.won : text.lost;
    if (outcome !== null) return text.draws[outcome.kind];
    if (failed) return text.unavailable;
    const turn = botToMove ? text.thinking : text.yourTurn;
    return view.inCheck ? `${text.check} ${turn}` : turn;
  };

  const marks: Partial<Record<Square, string>> = {};
  if (view.lastMove !== null) {
    marks[view.lastMove.from as Square] = 'last';
    marks[view.lastMove.to as Square] = 'last';
  }
  for (const target of targets) marks[target] = 'target';
  if (selected !== null) marks[selected] = 'selected';

  return (
    <div className="play">
      {start.bad && <p role="alert">{text.badPosition}</p>}
      <div className="board-toolbar" role="group" aria-label={text.levelLabel}>
        {BOT_LEVELS.map((name) => (
          <button
            key={name}
            type="button"
            className="filter-button"
            aria-pressed={level === name}
            onClick={() => {
              setLevel(name);
            }}
          >
            {text.levels[name]}
          </button>
        ))}
      </div>
      <div className="board-toolbar" role="group" aria-label={text.colorLabel}>
        {(['w', 'b'] as const).map((color) => (
          <button
            key={color}
            type="button"
            className="filter-button"
            aria-pressed={player === color}
            onClick={() => {
              setPlayer(color);
              show(createGame(start.fen));
            }}
          >
            {text.colors[color]}
          </button>
        ))}
      </div>
      <p role="status">{status()}</p>
      {failed && (
        <button
          type="button"
          className="filter-button"
          onClick={() => {
            setFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          {text.retry}
        </button>
      )}
      <BoardGrid
        placement={placementOf(view.fen)}
        text={board}
        disabled={false}
        onSquare={touch}
        flipped={player === 'b'}
        marks={marks}
      />
      {promotion !== null && (
        <div className="board-toolbar" role="group" aria-label={text.promote}>
          {PROMOTIONS.map((piece) => (
            <button
              key={piece}
              type="button"
              className="play-promotion"
              aria-label={board.pieces[player][piece]}
              onClick={() => {
                move({ ...promotion, promotion: piece });
              }}
            >
              <PieceGlyph piece={{ color: player, type: piece }} />
            </button>
          ))}
        </div>
      )}
      <div className="board-toolbar">
        <button
          type="button"
          className="filter-button"
          disabled={!view.records.some((record) => record.color === player)}
          onClick={() => {
            show(takeBack(game, player));
          }}
        >
          {text.takeBack}
        </button>
        <button
          type="button"
          className="filter-button"
          onClick={() => {
            show(createGame(start.fen));
          }}
        >
          {text.newGame}
        </button>
      </div>
      <h2>{text.moves}</h2>
      <ol className="play-moves">
        {view.records.map((record) => (
          <li key={`${String(record.number)}${record.color}`}>
            {String(record.number)}
            {record.color === 'w' ? '.' : '…'}{' '}
            {locale === 'it' ? sanToItalian(record.san) : record.san}
          </li>
        ))}
      </ol>
      <p className="status">
        {text.engine} <a href="https://github.com/nmrugg/stockfish.js">{text.engineSource}</a> ·{' '}
        <a href="/engine/COPYING-stockfish.txt">{text.engineLicence}</a>
      </p>
    </div>
  );
}
