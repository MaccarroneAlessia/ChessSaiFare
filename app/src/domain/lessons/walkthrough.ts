import { Chess } from 'chess.js';
import { START_FEN } from '../chess/rules';
import { sanToItalian } from '../notation/italian';

export type WalkthroughStep = Readonly<{
  /** Move number and Italian notation, such as "2. Cf3" or "2… Cc6". */
  label: string;
  comment: string;
  /** The position after the move. */
  fen: string;
  from: string;
  to: string;
}>;

/**
 * Plays a lesson from the standard position and records what each step shows.
 * Throws on an illegal move: a broken lesson must stop the build, not reach the page.
 */
export function buildWalkthrough(
  steps: readonly Readonly<{ san: string; t: string }>[],
): WalkthroughStep[] {
  const game = new Chess(START_FEN);
  return steps.map(({ san, t }, index) => {
    const number = String(Math.floor(index / 2) + 1);
    const { from, to } = game.move(san, { strict: true });
    return {
      label: `${number}${index % 2 === 0 ? '.' : '…'} ${sanToItalian(san)}`,
      comment: t,
      fen: game.fen(),
      from,
      to,
    };
  });
}
