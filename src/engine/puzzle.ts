/**
 * Il puzzle del giorno.
 *
 * Ogni giorno nasconde un ritmo di sette passi. Le cifre sono otto: la prima
 * è data (nessuno deve indovinarla), le altre sette seguono il ritmo.
 *
 * Il giorno sceglie il ritmo con una permutazione, non con un sorteggio:
 * così per 2187 giorni nessun ritmo si ripete, e poi il ciclo riparte
 * esattamente nello stesso ordine.
 */

import { MOVE_ORDER, walk, type Move } from './moves';

/** Passi nascosti: ogni passo produce una cifra in più. */
export const STEPS = 7;
/** Cifre da scrivere in tutto, partenza compresa. */
export const DIGITS = STEPS + 1;
/** Tentativi disponibili. */
export const ATTEMPTS = 6;
/** Quanti ritmi esistono: 3 possibili passi per 7 posizioni. */
export const RHYTHMS = 3 ** STEPS;
/** Primo giorno del ciclo. */
export const EPOCH = '2026-01-01';
/** Moltiplicatore della permutazione: coprimo con 2187 (non multiplo di 3). */
const SCRAMBLE = 311;
const MS_PER_DAY = 86_400_000;
const ROME = 'Europe/Rome';

export type Puzzle = {
  /** Giorni trascorsi dall'inizio del ciclo. */
  day: number;
  /** Cifra di partenza, mostrata al giocatore. */
  start: number;
  /** Le sei mosse nascoste. */
  rhythm: Move[];
  /** Le otto cifre da indovinare. */
  target: number[];
};

/** La data di oggi a Roma, come YYYY-MM-DD. Fuso fisso: il puzzle è uguale per tutti. */
export function todayInRome(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ROME,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return parts;
}

/** Numero di giorni dall'inizio del ciclo (può essere negativo per date passate). */
export function dayNumber(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  const then = Date.UTC(year, month - 1, day);
  const [ey, em, ed] = EPOCH.split('-').map(Number);
  const epoch = Date.UTC(ey, em - 1, ed);
  return Math.round((then - epoch) / MS_PER_DAY);
}

/** Il ritmo del giorno, letto come indice in base 3. */
export function rhythmForDay(day: number): Move[] {
  const index = (((day * SCRAMBLE) % RHYTHMS) + RHYTHMS) % RHYTHMS;
  const moves: Move[] = [];
  let rest = index;
  for (let i = 0; i < STEPS; i += 1) {
    moves.push(MOVE_ORDER[rest % 3]);
    rest = Math.floor(rest / 3);
  }
  return moves;
}

/** La cifra da cui si parte: varia ogni giorno, così i numeri non sono sempre gli stessi. */
export function startForDay(day: number): number {
  return (((day * 37 + 11) % 10) + 10) % 10;
}

export function puzzleForDay(day: number): Puzzle {
  const start = startForDay(day);
  const rhythm = rhythmForDay(day);
  return { day, start, rhythm, target: walk(start, rhythm) };
}

export function puzzleFor(iso: string): Puzzle {
  return puzzleForDay(dayNumber(iso));
}

/**
 * Un giorno a caso, per la modalità di prova.
 *
 * `puzzleForDay` è pura: qualsiasi intero le si passi produce un puzzle
 * valido. La modalità prova sfrutta questo per generare ritmi nuovi su
 * richiesta, senza toccare il puzzle del giorno.
 */
export function randomSeed(): number {
  return Math.floor(Math.random() * RHYTHMS);
}

/**
 * Come in Wordle, ma su cifre: ogni posizione riceve un segnale.
 *
 *   hit  → la cifra è quella giusta, al posto giusto
 *   near → la cifra esiste nel bersaglio, ma da un'altra parte
 *   miss → la cifra non compare
 *
 * Per i "near" si calcola anche la distanza dalla copia più vicina: non
 * serve al colore (che è uno solo), ma a decidere quali copie si assegnano
 * per prime. La distanza è in posizioni, da 1 a 6.
 *
 * Le ripetizioni si contano una volta sola: prima si assegnano i "hit", poi
 * i "near" si disputano le copie rimaste, partendo dalla coppia più vicina.
 * Altrimenti tre 1 nel tentativo risulterebbero tutti "near" contro un solo
 * 1 nel bersaglio.
 *
 * La prima cifra è data a tutti, quindi resta fuori dal conteggio.
 */
export type CellMark =
  | { kind: 'hit' }
  | { kind: 'near'; distance: number }
  | { kind: 'miss' };

export function markRow(target: number[], guess: number[]): CellMark[] {
  const marks: CellMark[] = new Array(DIGITS).fill({ kind: 'miss' });
  const marksCopy = marks.slice();
  const leftovers: { digit: number; position: number }[] = [];

  for (let i = 1; i < DIGITS; i += 1) {
    if (guess[i] === target[i]) {
      marksCopy[i] = { kind: 'hit' };
    } else {
      leftovers.push({ digit: target[i], position: i });
    }
  }

  // Tutte le coppie possibili, dalla più vicina alla più lontana.
  const pairs: { guess: number; index: number; distance: number }[] = [];
  for (let i = 1; i < DIGITS; i += 1) {
    if (marksCopy[i].kind === 'hit') continue;
    leftovers.forEach((left, index) => {
      if (left.digit === guess[i]) {
        pairs.push({ guess: i, index, distance: Math.abs(left.position - i) });
      }
    });
  }
  pairs.sort((a, b) => a.distance - b.distance);

  const usedGuess = new Set<number>();
  const usedLeftover = new Set<number>();
  for (const pair of pairs) {
    if (usedGuess.has(pair.guess) || usedLeftover.has(pair.index)) continue;
    usedGuess.add(pair.guess);
    usedLeftover.add(pair.index);
    marksCopy[pair.guess] = { kind: 'near', distance: pair.distance };
  }

  // La partenza non si colora: è data a tutti.
  marksCopy[0] = { kind: 'miss' };
  return marksCopy;
}

/** Quali cifre del tentativo coincidono col bersaglio, posizione per posizione. */
export function correctPositions(target: number[], guess: number[]): boolean[] {
  return markRow(target, guess).map((mark) => mark.kind === 'hit');
}

/**
 * Quante cifre del tentativo coincidono col bersaglio.
 * Si contano solo le sette cifre scritte dal giocatore: la partenza è data
 * a tutti, non vale punto.
 */
export function hits(target: number[], guess: number[]): number {
  let found = 0;
  for (let i = 1; i < DIGITS; i += 1) {
    if (guess[i] === target[i]) found += 1;
  }
  return found;
}
