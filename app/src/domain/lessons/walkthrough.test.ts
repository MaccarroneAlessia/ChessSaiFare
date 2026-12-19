import { describe, expect, it } from 'vitest';
import { buildWalkthrough } from './walkthrough';

const steps = (...sans: string[]) => sans.map((san) => ({ san, t: `commento ${san}` }));

describe('buildWalkthrough', () => {
  it('numbers the moves and writes them in Italian notation', () => {
    const labels = buildWalkthrough(steps('e4', 'e5', 'Nf3', 'Nc6')).map((step) => step.label);
    expect(labels).toEqual(['1. e4', '1… e5', '2. Cf3', '2… Cc6']);
  });

  it('records the position and the squares of each move', () => {
    const [first] = buildWalkthrough(steps('e4'));
    expect(first).toMatchObject({ from: 'e2', to: 'e4', comment: 'commento e4' });
    expect(first?.fen.startsWith('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b')).toBe(true);
  });

  it('throws on an illegal move', () => {
    expect(() => buildWalkthrough(steps('e4', 'e4'))).toThrow();
  });
});
