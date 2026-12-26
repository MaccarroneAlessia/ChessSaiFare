import type { Locale } from './types';

export type PlayText = Readonly<{
  nav: string;
  heading: string;
  levelLabel: string;
  levels: Readonly<Record<'easy' | 'medium' | 'hard', string>>;
  colorLabel: string;
  colors: Readonly<Record<'w' | 'b', string>>;
  yourTurn: string;
  thinking: string;
  check: string;
  won: string;
  lost: string;
  draws: Readonly<Record<'stalemate' | 'repetition' | 'fifty-moves' | 'material', string>>;
  unavailable: string;
  retry: string;
  promote: string;
  takeBack: string;
  newGame: string;
  moves: string;
  badPosition: string;
  engine: string;
  engineSource: string;
  engineLicence: string;
}>;

// Checked by the compiler: every language has every key.
export const playText: Readonly<Record<Locale, PlayText>> = {
  it: {
    nav: 'Gioca',
    heading: 'Gioca contro il bot',
    levelLabel: 'Livello del bot',
    levels: { easy: 'Facile', medium: 'Medio', hard: 'Difficile' },
    colorLabel: 'Il tuo colore (inizia una nuova partita)',
    colors: { w: 'Col bianco', b: 'Col nero' },
    yourTurn: 'Tocca a te.',
    thinking: 'Il bot sta pensando…',
    check: 'Scacco!',
    won: 'Scacco matto: hai vinto!',
    lost: 'Scacco matto: ha vinto il bot.',
    draws: {
      stalemate: 'Patta per stallo.',
      repetition: 'Patta per ripetizione della posizione.',
      'fifty-moves': 'Patta per la regola delle 50 mosse.',
      material: 'Patta: non ci sono abbastanza pezzi per dare matto.',
    },
    unavailable: 'Il bot non risponde.',
    retry: 'Riprova',
    promote: 'Scegli il pezzo per la promozione',
    takeBack: 'Annulla mossa',
    newGame: 'Nuova partita',
    moves: 'Mosse',
    badPosition: 'La posizione richiesta non è valida: parti da quella iniziale.',
    engine: 'Il bot è Stockfish.',
    engineSource: 'Codice sorgente',
    engineLicence: 'Licenza GPL-3',
  },
  en: {
    nav: 'Play',
    heading: 'Play the bot',
    levelLabel: 'Bot level',
    levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    colorLabel: 'Your colour (starts a new game)',
    colors: { w: 'As white', b: 'As black' },
    yourTurn: 'Your turn.',
    thinking: 'The bot is thinking…',
    check: 'Check!',
    won: 'Checkmate: you won!',
    lost: 'Checkmate: the bot won.',
    draws: {
      stalemate: 'Draw by stalemate.',
      repetition: 'Draw by repetition.',
      'fifty-moves': 'Draw by the 50-move rule.',
      material: 'Draw: not enough pieces to mate.',
    },
    unavailable: 'The bot is not answering.',
    retry: 'Try again',
    promote: 'Choose the promotion piece',
    takeBack: 'Take back',
    newGame: 'New game',
    moves: 'Moves',
    badPosition: 'That position is not valid: this game starts from the usual one.',
    engine: 'The bot is Stockfish.',
    engineSource: 'Source code',
    engineLicence: 'GPL-3 licence',
  },
};
