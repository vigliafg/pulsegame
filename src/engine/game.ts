/**
 * Lo stato della partita, come funzioni pure.
 *
 * Nessun effetto collaterale: ogni funzione prende una partita e ne
 * restituisce una nuova. È il motivo per cui il salvataggio su localStorage
 * è banale e i test non hanno bisogno di un browser.
 */

import {
  ATTEMPTS,
  DIGITS,
  hits,
  type Puzzle,
} from './puzzle';
import { moveBetween } from './moves';

export type Attempt = {
  digits: number[];
  hits: number;
};

export type Status = 'playing' | 'won' | 'lost';

export type Game = {
  puzzle: Puzzle;
  attempts: Attempt[];
  /** La riga in costruzione. Il primo elemento è sempre la partenza. */
  draft: number[];
  status: Status;
};

export function newGame(puzzle: Puzzle): Game {
  return { puzzle, attempts: [], draft: [puzzle.start], status: 'playing' };
}

export function currentDigit(game: Game): number {
  return game.draft[game.draft.length - 1];
}

/** Le tre cifre premibili adesso, in ordine: giù, uguale, su. */
export function options(game: Game): number[] {
  const digit = currentDigit(game);
  return [(digit + 9) % 10, digit, (digit + 1) % 10];
}

export function canPick(game: Game, digit: number): boolean {
  if (game.status !== 'playing') return false;
  if (game.draft.length >= DIGITS) return false;
  return moveBetween(currentDigit(game), digit) !== null;
}

export function canSubmit(game: Game): boolean {
  return game.status === 'playing' && game.draft.length === DIGITS;
}

export function pick(game: Game, digit: number): Game {
  if (!canPick(game, digit)) return game;
  return { ...game, draft: [...game.draft, digit] };
}

export function undo(game: Game): Game {
  if (game.status !== 'playing' || game.draft.length <= 1) return game;
  return { ...game, draft: game.draft.slice(0, -1) };
}

export function submit(game: Game): Game {
  if (!canSubmit(game)) return game;

  const found = hits(game.puzzle.target, game.draft);
  const attempts = [...game.attempts, { digits: game.draft, hits: found }];
  const won = found === DIGITS - 1;
  const exhausted = attempts.length >= ATTEMPTS;

  return {
    ...game,
    attempts,
    draft: [game.puzzle.start],
    status: won ? 'won' : exhausted ? 'lost' : 'playing',
  };
}

export function lastAttempt(game: Game): Attempt | undefined {
  return game.attempts[game.attempts.length - 1];
}
