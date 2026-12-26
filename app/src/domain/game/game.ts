import { Chess } from 'chess.js';
import type { Square } from '../board/square';

export type Color = 'w' | 'b';
export type Promotion = 'q' | 'r' | 'b' | 'n';
export type GameMove = Readonly<{ from: string; to: string; promotion?: string | undefined }>;

/** A game is its start position plus the moves: everything else is computed from them. */
export type Game = Readonly<{ startFen: string; moves: readonly GameMove[] }>;

export type Outcome =
  | Readonly<{ kind: 'checkmate'; winner: Color }>
  | Readonly<{ kind: 'stalemate' | 'repetition' | 'fifty-moves' | 'material' }>;

export type MoveRecord = Readonly<{ number: number; color: Color; san: string }>;

export type GameView = Readonly<{
  fen: string;
  turn: Color;
  inCheck: boolean;
  outcome: Outcome | null;
  records: readonly MoveRecord[];
  lastMove: GameMove | null;
}>;

export function createGame(startFen: string): Game {
  return { startFen, moves: [] };
}

function load(game: Game): Chess {
  const chess = new Chess(game.startFen);
  for (const move of game.moves) {
    chess.move({
      from: move.from,
      to: move.to,
      ...(move.promotion ? { promotion: move.promotion } : {}),
    });
  }
  return chess;
}

function outcomeOf(chess: Chess): Outcome | null {
  if (chess.isCheckmate()) return { kind: 'checkmate', winner: chess.turn() === 'w' ? 'b' : 'w' };
  if (chess.isStalemate()) return { kind: 'stalemate' };
  if (chess.isInsufficientMaterial()) return { kind: 'material' };
  if (chess.isThreefoldRepetition()) return { kind: 'repetition' };
  if (chess.isDrawByFiftyMoves()) return { kind: 'fifty-moves' };
  return null;
}

export function viewGame(game: Game): GameView {
  const chess = load(game);
  const records = chess.history({ verbose: true }).map((move) => ({
    // The move number is the sixth field of the position before the move.
    number: Number(move.before.split(' ')[5]),
    color: move.color,
    san: move.san,
  }));
  return {
    fen: chess.fen(),
    turn: chess.turn(),
    inCheck: chess.inCheck(),
    outcome: outcomeOf(chess),
    records,
    lastMove: game.moves.at(-1) ?? null,
  };
}

/** The squares the piece on `from` can go to. */
export function targetsFrom(game: Game, from: Square): Square[] {
  const moves = load(game).moves({ square: from, verbose: true });
  return [...new Set(moves.map((move) => move.to))];
}

export function needsPromotion(game: Game, from: string, to: string): boolean {
  return load(game)
    .moves({ verbose: true })
    .some((move) => move.from === from && move.to === to && move.promotion !== undefined);
}

/** Adds a move. An illegal move leaves the game unchanged and returns null. */
export function playMove(game: Game, move: GameMove): Game | null {
  const next = { startFen: game.startFen, moves: [...game.moves, move] };
  try {
    load(next);
  } catch {
    return null;
  }
  return next;
}

/** Turns the engine's "e7e8q" into a move. */
export function moveFromUci(uci: string): GameMove {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] };
}

/** Takes back the player's last move, together with the reply to it. */
export function takeBack(game: Game, player: Color): Game {
  const colors = viewGame(game).records.map((record) => record.color);
  const last = colors.lastIndexOf(player);
  return last < 0 ? game : { startFen: game.startFen, moves: game.moves.slice(0, last) };
}
