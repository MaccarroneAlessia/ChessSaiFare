import { z } from 'zod';
import { type PositionReason, checkPosition, normalizeFen } from '../board/position';

/** A FEN is at most about 90 characters; anything much longer is not a position. */
export const MAX_POSITION_INPUT = 120;

/** Position text typed or pasted by the user: bounded in length, then written with single spaces. */
const PositionInputSchema = z.string().max(MAX_POSITION_INPUT).transform(normalizeFen);

type ParsedPosition = { ok: true; fen: string } | { ok: false; reasons: readonly PositionReason[] };

/** Validates user input as a position: Zod at the boundary, then the chess rules. */
export function parsePosition(text: string): ParsedPosition {
  const input = PositionInputSchema.safeParse(text);
  if (!input.success) return { ok: false, reasons: ['invalid-fen'] };
  const check = checkPosition(input.data);
  return check.ok ? { ok: true, fen: input.data } : check;
}
