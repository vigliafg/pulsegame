/**
 * I commenti.
 *
 * Dopo ogni tentativo il gioco dice la sua: umorismo leggero, partecipazione,
 * tono motivazionale. Mai paternalistico, mai offensivo, e soprattutto mai
 * rivelatore: i commenti conoscono solo il punteggio, che è già pubblico.
 */

import type { Status } from './game';

type Bank = Record<number, string[]>;

const BY_HITS: Bank = {
  0: [
    'Zero su sette. Il ritmo non ti sta evitando: ti sta studiando.',
    'Nessuna cifra a segno. È un dato, non un giudizio.',
    'Zero. Ora sai cosa il ritmo non è, ed è già una notizia.',
    'Il ritmo ha detto no a tutto. Ha tutta l’aria di chi si fa pregare.',
    'Zero su sette. Anche i grandi esploratori partono da una mappa vuota.',
  ],
  1: [
    'Una cifra. Uno spiraglio, subito richiuso.',
    'Uno su sette: un inizio timido, non un verdetto.',
    'Una. Piccola, ma è la prima crepa nel muro.',
    'Il ritmo ha lasciato passare una cifra. Poco, ma è un dialogo.',
  ],
  2: [
    'Due su sette. Qualcosa si muove, e non è solo l’ansia.',
    'Due cifre a segno: il ritmo comincia a parlare la tua lingua.',
    'Due. Il doppio del vuoto, e la strada è ancora tua.',
    'Due su sette. Il ritmo ha smesso di essere un muro e ha iniziato a fare rumore.',
  ],
  3: [
    'Tre su sette. Meno di metà, ma la direzione è quella.',
    'Tre. Stai battendo il tempo giusto, ti manca il resto del giro.',
    'Tre cifre. Il ritmo ha smesso di nascondersi e ha iniziato a negoziare.',
    'Tre su sette: il passo comincia a essere tuo.',
  ],
  4: [
    'Quattro su sette. Più di metà strada, e si sente.',
    'Quattro. Non è fortuna: è che stai ascoltando.',
    'Quattro cifre a segno. Adesso il difficile è non avere fretta.',
    'Quattro su sette. La strada è corta, la tentazione di correre è lunga.',
  ],
  5: [
    'Cinque su sette. Il ritmo sta quasi consegnando le chiavi.',
    'Cinque. Ti mancano due passi, e hai ancora fiato.',
    'Cinque su sette. È il momento di fidarti della tua lettura.',
    'Cinque. Il ritmo ha ceduto quasi tutto: non regalargli il resto.',
  ],
  6: [
    'Sei su sette! Una cifra ti separa dalla giornata giusta.',
    'Sei. Ti manca un passo, e hai ancora fiato per farlo.',
    'Sei su sette. È il momento di fidarti della tua lettura.',
    'Sei. Il ritmo ha ceduto quasi tutto: non regalargli l’ultimo pezzo.',
  ],
  7: [
    'Sette su sette. Il ritmo era tuo e non lo sapeva.',
    'Perfetto. Oggi il numero ha seguito te.',
    'Sette su sette, senza sbagliare un passo.',
  ],
};

const LAST_CHANCE = [
  'Ultimo tentativo. Nessuna pressione: solo il destino, tu, e sette cifre.',
  'Ultimo colpo. Il ritmo è ancora lì che aspetta di essere letto.',
  'Un tentativo rimasto. Chi ha orecchio, adesso, lo usa.',
];

const LOST = [
  'Non è oggi. Domani il ritmo cambia e tu arrivi con una lezione in più.',
  'Sconfitta pulita: nessun danno, un ritmo in più che sai riconoscere.',
  'Il ritmo ha vinto, ma per poco. Domani riparte da capo, e tu no.',
];

function hash(a: number, b: number): number {
  let h = (a * 73856093) ^ (b * 19349663);
  h = (h ^ (h >>> 13)) >>> 0;
  return h;
}

function choose(lines: string[], salt: number): string {
  return lines[salt % lines.length];
}

export type CommentContext = {
  hits: number;
  /** Numero del tentativo appena giocato, a partire da 1. */
  attempt: number;
  /** Tentativi ancora disponibili dopo questo. */
  attemptsLeft: number;
  status: Status;
};

export function commentFor(ctx: CommentContext): string {
  const salt = hash(ctx.attempt, ctx.hits);

  if (ctx.status === 'won') {
    const quick = ctx.attempt <= 3;
    const line = quick
      ? 'Chiuso in fretta. Il ritmo non ha nemmeno provato a difendersi.'
      : 'Ce l’hai fatta. Il ritmo ha ceduto prima di te.';
    return choose(BY_HITS[7].concat(line), salt);
  }

  if (ctx.status === 'lost') {
    return choose(LOST, salt);
  }

  if (ctx.attemptsLeft === 1) {
    return choose(LAST_CHANCE, salt);
  }

  return choose(BY_HITS[ctx.hits] ?? BY_HITS[0], salt);
}

const READY = [
  'Riga completa. Inviala: il ritmo non si spaventa.',
  'Sette cifre scritte. Ora la parte difficile è lasciarle andare.',
  'Pronto. Un invio, e il ritmo dice la sua.',
];

/** Riga pronta ma non ancora inviata. */
export function readyComment(attempt: number): string {
  return choose(READY, hash(attempt, 7));
}

/** Riga di apertura, prima del primo tentativo. */
export const OPENING =
  'Oggi si parte da questa cifra. Sette passi nascondono il resto: sali, resta o scendi.';
