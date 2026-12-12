import { describe, expect, it } from 'vitest';
import { isDarkSquare, isSquare } from './square';

describe('isSquare', () => {
  it.each(['a1', 'e4', 'h8'])('accepts %s', (value) => {
    expect(isSquare(value)).toBe(true);
  });

  it.each(['', 'i1', 'a9', 'E4', 'e44', 'e', ' e4'])('rejects %j', (value) => {
    expect(isSquare(value)).toBe(false);
  });
});

describe('isDarkSquare', () => {
  it.each(['a1', 'c1', 'd4', 'h8'] as const)('%s is dark', (square) => {
    expect(isDarkSquare(square)).toBe(true);
  });

  it.each(['h1', 'a8', 'e4', 'd5'] as const)('%s is light', (square) => {
    expect(isDarkSquare(square)).toBe(false);
  });
});
