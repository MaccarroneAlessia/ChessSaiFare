export const BOT_LEVELS = ['easy', 'medium', 'hard'] as const;
export type BotLevel = (typeof BOT_LEVELS)[number];

/** Stockfish settings of each level. First version: to be tuned by playing against them. */
export const BOT_SETTINGS: Readonly<Record<BotLevel, { depth: number; skill: number }>> = {
  easy: { depth: 1, skill: 0 },
  medium: { depth: 5, skill: 5 },
  hard: { depth: 10, skill: 12 },
};
