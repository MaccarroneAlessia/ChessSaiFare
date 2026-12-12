import { describe, expect, it } from 'vitest';
import { START_FEN } from '../chess/rules';
import { MAX_POSITION_INPUT, parsePosition } from './position';

describe('parsePosition', () => {
  it('returns the normalized FEN of a valid position', () => {
    expect(parsePosition(`  ${START_FEN}  `)).toEqual({ ok: true, fen: START_FEN });
  });

  it('collapses whitespace between fields', () => {
    expect(parsePosition('4k3/8/8/8/8/8/8/4K3  w -\t- 0 1')).toEqual({
      ok: true,
      fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
    });
  });

  it('rejects an empty text', () => {
    expect(parsePosition('')).toEqual({ ok: false, reasons: ['invalid-fen'] });
  });

  it('rejects a text longer than any FEN without checking it', () => {
    const long = `${START_FEN}${' '.repeat(MAX_POSITION_INPUT)}`;
    expect(parsePosition(long)).toEqual({ ok: false, reasons: ['invalid-fen'] });
  });

  it('passes on the reasons of the chess rules', () => {
    expect(parsePosition('4k2R/8/8/8/8/8/8/4K3 w - - 0 1')).toEqual({
      ok: false,
      reasons: ['opponent-in-check'],
    });
  });
});
