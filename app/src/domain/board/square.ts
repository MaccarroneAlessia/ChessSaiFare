export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

export type File = (typeof FILES)[number];
export type Rank = (typeof RANKS)[number];
export type Square = `${File}${Rank}`;

const SQUARE_PATTERN = /^[a-h][1-8]$/;

/** True when the value is a board square name such as "e4". Case sensitive. */
export function isSquare(value: string): value is Square {
  return SQUARE_PATTERN.test(value);
}

/** True for the dark squares of the board (a1 is dark, h1 is light). */
export function isDarkSquare(square: Square): boolean {
  const file = FILES.findIndex((name) => square.startsWith(name));
  const rank = RANKS.findIndex((name) => square.endsWith(name));
  return (file + rank) % 2 === 0;
}
