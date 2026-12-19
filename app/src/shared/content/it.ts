import type { SiteContent } from './types';

// Italian text. Kept out of the logic on purpose.
export const it = {
  brand: {
    logoLabel: 'Punto interrogativo di ChessSaiFare',
  },
  nav: {
    lessons: 'Lezioni',
    switchLanguage: 'English',
    switchLanguageLabel: 'Passa all’inglese',
  },
  home: {
    title: 'ChessSaiFare',
    subtitle: 'Impara a giocare a scacchi con un prof che ti spiega ogni mossa.',
    status: 'Stiamo costruendo la prima versione del sito.',
  },
  board: {
    heading: 'Scacchiera',
    fenLabel: 'Posizione (FEN)',
    valid: 'Posizione valida.',
    reasons: {
      'invalid-fen': 'Il testo non è una posizione FEN valida.',
      kings: 'Ci deve essere esattamente un re per colore.',
      'pawn-back-rank': 'Un pedone non può stare sulla prima o sull’ottava traversa.',
      'too-many-pawns': 'Ogni colore può avere al massimo otto pedoni.',
      'too-many-pieces': 'Ci sono più pezzi promossi dei pedoni mancanti.',
      'kings-adjacent': 'I due re non possono stare vicini.',
      'opponent-in-check': 'Il lato che non muove non può essere sotto scacco.',
    },
    paletteLabel: 'Riserva dei pezzi',
    turnLabel: 'Chi muove',
    turns: { w: 'Muove il bianco', b: 'Muove il nero' },
    start: 'Posizione iniziale',
    clear: 'Svuota',
    undo: 'Annulla',
    redo: 'Ripeti',
    copy: 'Copia FEN',
    copied: 'FEN copiata.',
    copyFailed: 'Copia non riuscita: seleziona il testo e copialo a mano.',
    emptySquare: 'vuota',
    pieces: {
      w: {
        k: 're bianco',
        q: 'donna bianca',
        r: 'torre bianca',
        b: 'alfiere bianco',
        n: 'cavallo bianco',
        p: 'pedone bianco',
      },
      b: {
        k: 're nero',
        q: 'donna nera',
        r: 'torre nera',
        b: 'alfiere nero',
        n: 'cavallo nero',
        p: 'pedone nero',
      },
    },
    help: 'Scegli un pezzo e tocca una casa per metterlo. Tocca un pezzo sulla scacchiera per toglierlo.',
  },
  player: {
    back: 'Tutte le lezioni',
    boardLabel: 'Posizione della lezione',
    start: 'Inizio',
    previous: 'Indietro',
    next: 'Avanti',
    end: 'Fine',
    moves: 'Mosse',
    voice: 'Leggi ad alta voce',
  },
  lessons: {
    heading: 'Lezioni',
    filterLevel: 'Livello',
    filterSide: 'Colore',
    all: 'Tutti',
    levels: {
      Principiante: 'Principiante',
      Intermedio: 'Intermedio',
      Avanzato: 'Avanzato',
    },
    sides: {
      bianco: 'Bianco',
      nero: 'Nero',
    },
    empty: 'Nessuna lezione con questi filtri.',
  },
} satisfies SiteContent;
