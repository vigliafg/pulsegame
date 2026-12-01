import { describe, expect, it } from 'vitest';
import { ATTEMPTS, DIGITS, puzzleForDay } from './puzzle';
import { walk } from './moves';
import {
  canPick,
  canSubmit,
  currentDigit,
  newGame,
  options,
  pick,
  submit,
  undo,
  type Game,
} from './game';

const puzzle = puzzleForDay(3);

/** Gioca una sequenza completa partendo dalla cifra del puzzle. */
function playLine(game: Game, digits: number[]): Game {
  return digits.reduce((acc, digit) => pick(acc, digit), game);
}

describe('input', () => {
  it('parte dalla cifra del giorno, già scritta', () => {
    const game = newGame(puzzle);
    expect(game.draft).toEqual([puzzle.start]);
    expect(currentDigit(game)).toBe(puzzle.start);
  });

  it('offre esattamente tre cifre: giù, uguale, su', () => {
    const game = newGame(puzzle);
    expect(options(game)).toHaveLength(3);
    expect(options(game)).toContain(puzzle.start);
  });

  it('dal 9 il tasto “su” è lo 0', () => {
    const game = { ...newGame(puzzle), draft: [9] };
    expect(options(game)).toEqual([8, 9, 0]);
  });

  it('rifiuta i salti', () => {
    const game = { ...newGame(puzzle), draft: [4] };
    expect(canPick(game, 4)).toBe(true);
    expect(canPick(game, 5)).toBe(true);
    expect(canPick(game, 3)).toBe(true);
    expect(canPick(game, 8)).toBe(false);
    expect(pick(game, 8)).toBe(game);
  });

  it('cancella l’ultima cifra e non la partenza', () => {
    const game = pick(newGame(puzzle), (puzzle.start + 1) % 10);
    const back = undo(game);
    expect(back.draft).toHaveLength(1);
    expect(undo(back)).toBe(back);
  });

  it('non accetta più di sette cifre', () => {
    let game = newGame(puzzle);
    for (let i = 0; i < DIGITS + 3; i += 1) game = pick(game, currentDigit(game));
    expect(game.draft).toHaveLength(DIGITS);
  });
});

describe('tentativi', () => {
  it('conta le cifre giuste e resetta la riga', () => {
    const game = newGame(puzzle);
    const played = playLine(game, puzzle.target.slice(1));
    const after = submit(played);
    expect(after.attempts).toHaveLength(1);
    expect(after.attempts[0].hits).toBe(DIGITS - 1);
    expect(after.draft).toEqual([puzzle.start]);
    expect(after.status).toBe('won');
  });

  it('una riga incompleta non si invia', () => {
    const game = newGame(puzzle);
    expect(canSubmit(game)).toBe(false);
    expect(submit(game)).toBe(game);
  });

  it('perde solo dopo l’ultimo tentativo', () => {
    let game = newGame(puzzle);

    // Riga legale che sbaglia un solo passo: prende il ritmo e cambia l'ultima mossa.
    const moves = [...puzzle.rhythm];
    const lastMove = moves[moves.length - 1];
    moves[moves.length - 1] = lastMove === 'same' ? 'up' : 'same';
    const line = walk(puzzle.start, moves).slice(1);

    for (let i = 0; i < ATTEMPTS; i += 1) {
      game = submit(playLine(game, line));
      if (i < ATTEMPTS - 1) expect(game.status).toBe('playing');
    }
    expect(game.attempts).toHaveLength(ATTEMPTS);
    expect(game.attempts.every((attempt) => attempt.hits === DIGITS - 2)).toBe(true);
    expect(game.status).toBe('lost');
  });

  it('dopo la fine non accetta altre mosse', () => {
    const game = submit(playLine(newGame(puzzle), puzzle.target.slice(1)));
    expect(pick(game, currentDigit(game))).toBe(game);
    expect(submit(game)).toBe(game);
  });
});
