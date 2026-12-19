// Text for every language has exactly these keys. A missing key is a compile error.
export const LOCALES = ['it', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export type SiteContent = {
  brand: {
    logoLabel: string;
  };
  nav: {
    lessons: string;
    switchLanguage: string;
    switchLanguageLabel: string;
  };
  home: {
    title: string;
    subtitle: string;
    status: string;
  };
  board: {
    heading: string;
    fenLabel: string;
    valid: string;
    // Must list the same keys as PositionReason in domain/board/position.ts. Shared cannot import
    // domain; BoardView indexes this map with PositionReason, so the compiler catches any drift.
    reasons: Readonly<
      Record<
        | 'invalid-fen'
        | 'kings'
        | 'pawn-back-rank'
        | 'too-many-pawns'
        | 'too-many-pieces'
        | 'kings-adjacent'
        | 'opponent-in-check',
        string
      >
    >;
    paletteLabel: string;
    turnLabel: string;
    turns: Readonly<Record<'w' | 'b', string>>;
    start: string;
    clear: string;
    undo: string;
    redo: string;
    copy: string;
    copied: string;
    copyFailed: string;
    emptySquare: string;
    pieces: Readonly<
      Record<'w' | 'b', Readonly<Record<'k' | 'q' | 'r' | 'b' | 'n' | 'p', string>>>
    >;
    help: string;
  };
  player: {
    back: string;
    boardLabel: string;
    start: string;
    previous: string;
    next: string;
    end: string;
    moves: string;
    voice: string;
  };
  lessons: {
    heading: string;
    filterLevel: string;
    filterSide: string;
    all: string;
    levels: Readonly<Record<'Principiante' | 'Intermedio' | 'Avanzato', string>>;
    sides: Readonly<Record<'bianco' | 'nero', string>>;
    empty: string;
  };
};
