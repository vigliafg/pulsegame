import { describe, expect, it } from 'vitest';
import {
  DIGITS,
  RHYTHMS,
  correctPositions,
  dayNumber,
  hits,
  puzzleForDay,
  rhythmForDay,
} from './puzzle';
import { walk } from './moves';

describe('calendario', () => {
  it('conta i giorni dall’inizio del ciclo', () => {
    expect(dayNumber('2026-01-01')).toBe(0);
    expect(dayNumber('2026-01-02')).toBe(1);
    expect(dayNumber('2026-03-01')).toBe(59);
  });

  it('non si sposta di un’ora con il cambio d’ora', () => {
    // 29 marzo 2026: ora legale in Italia. Il conteggio resta in giorni interi.
    expect(dayNumber('2026-03-29') - dayNumber('2026-03-28')).toBe(1);
    expect(dayNumber('2026-10-25') - dayNumber('2026-10-24')).toBe(1);
  });
});

describe('i 729 ritmi', () => {
  it('copre ogni ritmo esattamente una volta in 729 giorni', () => {
    const seen = new Set<string>();
    for (let day = 0; day < RHYTHMS; day += 1) {
      seen.add(rhythmForDay(day).join(''));
    }
    expect(seen.size).toBe(RHYTHMS);
  });

  it('non ripete un ritmo prima della fine del ciclo', () => {
    const seen = new Set<string>();
    for (let day = 0; day < RHYTHMS; day += 1) {
      const key = rhythmForDay(day).join('');
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it('è deterministico e indipendente dal tempo', () => {
    expect(rhythmForDay(1234)).toEqual(rhythmForDay(1234));
    expect(puzzleForDay(42)).toEqual(puzzleForDay(42));
  });
});

describe('il puzzle', () => {
  it('ha sette cifre e sei passi', () => {
    const puzzle = puzzleForDay(0);
    expect(puzzle.target).toHaveLength(DIGITS);
    expect(puzzle.rhythm).toHaveLength(DIGITS - 1);
  });

  it('il bersaglio segue davvero il ritmo', () => {
    for (let day = 0; day < 50; day += 1) {
      const puzzle = puzzleForDay(day);
      expect(walk(puzzle.start, puzzle.rhythm)).toEqual(puzzle.target);
    }
  });

  it('conta solo le cifre scritte dal giocatore', () => {
    const puzzle = puzzleForDay(7);
    // Un tentativo identico al bersaglio fa punteggio pieno...
    expect(hits(puzzle.target, puzzle.target)).toBe(DIGITS - 1);
    // ...e la partenza, essendo data a tutti, non regala punti.
    const wrongStart = [...puzzle.target];
    wrongStart[0] = (wrongStart[0] + 1) % 10;
    expect(hits(puzzle.target, wrongStart)).toBe(DIGITS - 1);
  });

  it('dice anche quali posizioni sono giuste, mai la prima', () => {
    const marks = correctPositions([1, 2, 3, 4, 5, 6, 7], [9, 2, 9, 4, 9, 6, 9]);
    expect(marks).toEqual([false, true, false, true, false, true, false]);
    expect(marks.filter(Boolean)).toHaveLength(
      hits([1, 2, 3, 4, 5, 6, 7], [9, 2, 9, 4, 9, 6, 9]),
    );
  });

  it('conta le posizioni, non le cifre in generale', () => {
    expect(hits([1, 2, 3, 4, 5, 6, 7], [1, 2, 9, 9, 9, 9, 7])).toBe(2);
    expect(hits([1, 2, 3, 4, 5, 6, 7], [1, 9, 3, 9, 5, 9, 7])).toBe(3);
  });
});
