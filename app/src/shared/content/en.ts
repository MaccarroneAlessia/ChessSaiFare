import type { SiteContent } from './types';

// English text. Same keys as the Italian file; the compiler checks it.
export const en = {
  brand: {
    logoLabel: 'LetsChess question mark',
  },
  nav: {
    lessons: 'Lessons',
    switchLanguage: 'Italiano',
    switchLanguageLabel: 'Switch to Italian',
  },
  home: {
    title: 'LetsChess',
    subtitle: 'Learn chess with a teacher who explains every move.',
    status: 'We are building the first version of the site.',
  },
  board: {
    heading: 'Board',
    fenLabel: 'Position (FEN)',
    valid: 'Valid position.',
    reasons: {
      'invalid-fen': 'The text is not a valid FEN position.',
      kings: 'There must be exactly one king per colour.',
      'pawn-back-rank': 'A pawn cannot stand on the first or eighth rank.',
      'too-many-pawns': 'Each colour can have at most eight pawns.',
      'too-many-pieces': 'There are more promoted pieces than missing pawns.',
      'kings-adjacent': 'The two kings cannot stand next to each other.',
      'opponent-in-check': 'The side not to move cannot be in check.',
    },
    paletteLabel: 'Spare pieces',
    turnLabel: 'Side to move',
    turns: { w: 'White to move', b: 'Black to move' },
    start: 'Starting position',
    clear: 'Clear board',
    undo: 'Undo',
    redo: 'Redo',
    copy: 'Copy FEN',
    copied: 'FEN copied.',
    copyFailed: 'Copy failed: select the text and copy it by hand.',
    emptySquare: 'empty',
    pieces: {
      w: {
        k: 'white king',
        q: 'white queen',
        r: 'white rook',
        b: 'white bishop',
        n: 'white knight',
        p: 'white pawn',
      },
      b: {
        k: 'black king',
        q: 'black queen',
        r: 'black rook',
        b: 'black bishop',
        n: 'black knight',
        p: 'black pawn',
      },
    },
    help: 'Pick a piece and tap a square to place it. Tap a piece on the board to remove it.',
  },
  player: {
    back: 'All lessons',
    boardLabel: 'Lesson position',
    start: 'Start',
    previous: 'Back',
    next: 'Next',
    end: 'End',
    moves: 'Moves',
    voice: 'Read aloud',
  },
  lessons: {
    heading: 'Lessons',
    filterLevel: 'Level',
    filterSide: 'Colour',
    all: 'All',
    levels: {
      Principiante: 'Beginner',
      Intermedio: 'Intermediate',
      Avanzato: 'Advanced',
    },
    sides: {
      bianco: 'White',
      nero: 'Black',
    },
    empty: 'No lessons match these filters.',
  },
} satisfies SiteContent;
