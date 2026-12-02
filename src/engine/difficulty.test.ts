import { describe, expect, it } from 'vitest';
import { ATTEMPTS, DIGITS, RHYTHMS, STEPS, markRow } from './puzzle';
import { MOVE_ORDER, walk, type Move } from './moves';

/**
 * Controllo della difficoltà.
 *
 * Il giocatore modello non sa nulla del puzzle: tiene l'elenco dei ritmi
 * ancora possibili, prova il primo della lista e scarta quelli che non
 * producono gli stessi colori che vede sul tabellone. È il comportamento di
 * chi prende appunti, non di chi tira a indovinare.
 *
 * Le cifre di partenza danno tutte la stessa distribuzione: il controllo
 * ne usa una sola, che basta come guardia.
 */

const START = 0;

const ALL: Move[][] = [];
for (let i = 0; i < RHYTHMS; i += 1) {
  let rest = i;
  const moves: Move[] = [];
  for (let k = 0; k < STEPS; k += 1) {
    moves.push(MOVE_ORDER[rest % 3]);
    rest = Math.floor(rest / 3);
  }
  ALL.push(moves);
}

const DIGITS_OF: number[][] = ALL.map((moves) => walk(START, moves));

/* Stessa logica di markRow, ma senza allocare: il controllo fa milioni di
   confronti e la versione con array nuovi diventa lentissima. */
const hit = new Uint8Array(DIGITS);
const near = new Uint8Array(DIGITS);
const usedLeft = new Uint8Array(DIGITS);
const usedGuess = new Uint8Array(DIGITS);
const leftDigit = new Uint8Array(DIGITS);
const leftPos = new Uint8Array(DIGITS);
const pairGuess = new Uint8Array(DIGITS * DIGITS);
const pairLeft = new Uint8Array(DIGITS * DIGITS);
const pairDistance = new Uint8Array(DIGITS * DIGITS);

function signature(guess: number[], target: number[]): number {
  hit.fill(0);
  near.fill(0);
  usedLeft.fill(0);
  usedGuess.fill(0);

  let leftovers = 0;
  for (let i = 1; i < DIGITS; i += 1) {
    if (guess[i] === target[i]) {
      hit[i] = 1;
    } else {
      leftDigit[leftovers] = target[i];
      leftPos[leftovers] = i;
      leftovers += 1;
    }
  }

  let pairs = 0;
  for (let i = 1; i < DIGITS; i += 1) {
    if (hit[i]) continue;
    for (let j = 0; j < leftovers; j += 1) {
      if (leftDigit[j] !== guess[i]) continue;
      pairGuess[pairs] = i;
      pairLeft[pairs] = j;
      pairDistance[pairs] = Math.abs(leftPos[j] - i);
      pairs += 1;
    }
  }

  // Ordinamento per distanza, stabile: a parità resta l'ordine di scoperta.
  for (let a = 1; a < pairs; a += 1) {
    const g = pairGuess[a];
    const l = pairLeft[a];
    const d = pairDistance[a];
    let b = a - 1;
    while (b >= 0 && pairDistance[b] > d) {
      pairGuess[b + 1] = pairGuess[b];
      pairLeft[b + 1] = pairLeft[b];
      pairDistance[b + 1] = pairDistance[b];
      b -= 1;
    }
    pairGuess[b + 1] = g;
    pairLeft[b + 1] = l;
    pairDistance[b + 1] = d;
  }

  for (let p = 0; p < pairs; p += 1) {
    const g = pairGuess[p];
    const l = pairLeft[p];
    if (usedGuess[g] || usedLeft[l]) continue;
    usedGuess[g] = 1;
    usedLeft[l] = 1;
    near[g] = 1;
  }

  let value = 0;
  for (let i = 1; i < DIGITS; i += 1) {
    value = value * 3 + (hit[i] ? 1 : near[i] ? 2 : 0);
  }
  return value;
}

/* Le righe di risposta si calcolano solo quando servono. */
const rows = new Map<number, Uint16Array>();
function rowFor(guess: number): Uint16Array {
  let row = rows.get(guess);
  if (!row) {
    row = new Uint16Array(RHYTHMS);
    const digits = DIGITS_OF[guess];
    for (let target = 0; target < RHYTHMS; target += 1) {
      row[target] = signature(digits, DIGITS_OF[target]);
    }
    rows.set(guess, row);
  }
  return row;
}

function attemptsFor(target: number): number {
  let pool = Array.from({ length: RHYTHMS }, (_, i) => i);
  let attempts = 0;
  let submitted = false;

  while (pool.length > 1 && attempts < ATTEMPTS) {
    const guess = pool[0];
    attempts += 1;
    if (guess === target) {
      submitted = true;
      break;
    }
    const row = rowFor(guess);
    const seen = row[target];
    pool = pool.filter((candidate) => row[candidate] === seen);
  }

  return submitted ? attempts : attempts + 1;
}

describe('difficoltà', () => {
  it('la firma del tabellone coincide con markRow', () => {
    for (let g = 0; g < RHYTHMS; g += 37) {
      const guess = DIGITS_OF[g];
      for (let t = 0; t < RHYTHMS; t += 41) {
        const marks = markRow(DIGITS_OF[t], guess);
        let expected = 0;
        for (let i = 1; i < DIGITS; i += 1) {
          expected = expected * 3 + (marks[i].kind === 'hit' ? 1 : marks[i].kind === 'near' ? 2 : 0);
        }
        expect(signature(guess, DIGITS_OF[t])).toBe(expected);
      }
    }
  });

  it('un giocatore sistematico chiude entro i tentativi disponibili', () => {
    const distribution = new Array<number>(ATTEMPTS + 2).fill(0);
    let total = 0;
    let worst = 0;

    for (let target = 0; target < RHYTHMS; target += 1) {
      const attempts = attemptsFor(target);
      distribution[attempts] += 1;
      total += attempts;
      worst = Math.max(worst, attempts);
    }

    let seen = 0;
    let median = 0;
    for (let i = 0; i < distribution.length; i += 1) {
      seen += distribution[i];
      if (median === 0 && seen >= RHYTHMS / 2) median = i;
    }

    const mean = total / RHYTHMS;
    console.log(
      `difficoltà: ${STEPS} passi · media ${mean.toFixed(2)} · mediana ${median} · peggiore ${worst} · ${distribution.join(' ')}`,
    );

    expect(median).toBeGreaterThanOrEqual(3);
    expect(worst).toBeLessThan(ATTEMPTS);
  });
});
