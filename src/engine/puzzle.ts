/**
 * Il puzzle del giorno.
 *
 * Ogni giorno nasconde un ritmo di sei passi. Le cifre sono sette: la prima
 * è data (nessuno deve indovinarla), le altre sei seguono il ritmo.
 *
 * Il giorno sceglie il ritmo con una permutazione, non con un sorteggio:
 * così per 729 giorni nessun ritmo si ripete, e poi il ciclo riparte
 * esattamente nello stesso ordine.
 */

import { MOVE_ORDER, walk, type Move } from './moves';

/** Passi nascosti: ogni passo produce una cifra in più. */
export const STEPS = 6;
/** Cifre da scrivere in tutto, partenza compresa. */
export const DIGITS = STEPS + 1;
/** Tentativi disponibili. */
export const ATTEMPTS = 7;
/** Quanti ritmi esistono: 3 possibili passi per 6 posizioni. */
export const RHYTHMS = 3 ** STEPS;
/** Primo giorno del ciclo. */
export const EPOCH = '2026-01-01';
/** Moltiplicatore della permutazione: coprimo con 729 (non multiplo di 3). */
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
  /** Le sette cifre da indovinare. */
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
 * Quali cifre del tentativo coincidono col bersaglio, posizione per posizione.
 * La prima cifra è data a tutti, quindi resta fuori dal conteggio.
 */
export function correctPositions(target: number[], guess: number[]): boolean[] {
  const marks: boolean[] = [];
  for (let i = 0; i < DIGITS; i += 1) {
    marks.push(i > 0 && guess[i] === target[i]);
  }
  return marks;
}

/**
 * Quante cifre del tentativo coincidono col bersaglio.
 * Si contano solo le sei cifre scritte dal giocatore: la partenza è data
 * a tutti, non vale punto.
 */
export function hits(target: number[], guess: number[]): number {
  let found = 0;
  for (let i = 1; i < DIGITS; i += 1) {
    if (guess[i] === target[i]) found += 1;
  }
  return found;
}
