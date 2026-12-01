/**
 * Le mosse: tutto il gioco sta in queste tre righe.
 *
 * Le cifre 0-9 sono un anello. Da una cifra si può solo salire di uno,
 * restare fermi, o scendere di uno. Nient'altro: niente salti, niente
 * aritmetica da sapere a memoria.
 */

export type Move = 'down' | 'same' | 'up';

/** Ordine usato per decodificare l'indice del giorno in base 3. */
export const MOVE_ORDER: Move[] = ['down', 'same', 'up'];

export const DELTA: Record<Move, number> = {
  down: -1,
  same: 0,
  up: 1,
};

/**
 * Le tre frecce. "Resta uguale" è un uguale, non una pausa: è lo stesso
 * simbolo che compare sul tasto centrale, e chi gioca non deve tradurre.
 */
export const ARROW: Record<Move, string> = {
  down: '↘',
  same: '=',
  up: '↗',
};

/** Nome accessibile di ogni mossa, per screen reader e descrizioni. */
export const MOVE_LABEL: Record<Move, string> = {
  down: 'uno in meno',
  same: 'resta uguale',
  up: 'uno in più',
};

/** Applica una mossa a una cifra, restando sull'anello 0-9. */
export function step(digit: number, move: Move): number {
  return (digit + DELTA[move] + 10) % 10;
}

/** Costruisce la sequenza di cifre partendo da `start` e seguendo `moves`. */
export function walk(start: number, moves: Move[]): number[] {
  const digits = [start];
  for (const move of moves) {
    digits.push(step(digits[digits.length - 1], move));
  }
  return digits;
}

/** La mossa che porta da `from` a `to`, oppure null se è un salto illegale. */
export function moveBetween(from: number, to: number): Move | null {
  const delta = (to - from + 10) % 10;
  if (delta === 0) return 'same';
  if (delta === 1) return 'up';
  if (delta === 9) return 'down';
  return null;
}
