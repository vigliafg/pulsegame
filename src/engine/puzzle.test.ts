import { describe, expect, it } from 'vitest';
import {
  DIGITS,
  RHYTHMS,
  correctPositions,
  dayNumber,
  hits,
  markRow,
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

describe('i 2187 ritmi', () => {
  it('copre ogni ritmo esattamente una volta in 2187 giorni', () => {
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
  it('ha otto cifre e sette passi', () => {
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

  const kinds = (marks: ReturnType<typeof markRow>) => marks.map((mark) => mark.kind);

  it('come Wordle: giusto al posto giusto, presente altrove, assente', () => {
    const target = [9, 0, 0, 9, 9, 9, 9, 9];
    // uno al posto giusto, uno presente altrove, il resto assente
    expect(kinds(markRow(target, [9, 0, 9, 2, 3, 4, 5, 6]))).toEqual([
      'miss',
      'hit',
      'near',
      'miss',
      'miss',
      'miss',
      'miss',
      'miss',
    ]);
    // quattro di fila giusti, e uno 0 che c'è ma è un'altra posizione
    expect(kinds(markRow(target, [9, 1, 1, 9, 9, 9, 9, 0]))).toEqual([
      'miss',
      'miss',
      'miss',
      'hit',
      'hit',
      'hit',
      'hit',
      'near',
    ]);
  });

  it('dice anche quanto è lontano il posto giusto', () => {
    const target = [9, 0, 0, 9, 9, 9, 9, 9];
    const marks = markRow(target, [9, 0, 9, 2, 3, 4, 5, 6]);
    const near = marks[2];
    // Il 9 del tentativo sta in posizione 3, il 9 più vicino del bersaglio in 4.
    expect(near).toEqual({ kind: 'near', distance: 1 });

    // Copia lontana: il 9 è in 1, il bersaglio ne ha uno solo in 6.
    const far = markRow([9, 1, 2, 3, 4, 5, 9, 0], [9, 9, 2, 3, 4, 5, 6, 7]);
    expect(far[1]).toEqual({ kind: 'near', distance: 5 });
  });

  it('le distanze non si contendono la stessa copia', () => {
    // Bersaglio con un solo 7 (posizione 4); nel tentativo ce ne sono due,
    // uno a distanza 3 e uno a distanza 2: vince il più vicino.
    const target = [9, 1, 2, 3, 7, 5, 6, 0];
    const marks = markRow(target, [9, 7, 8, 8, 8, 8, 7, 0]);
    expect(marks[6]).toEqual({ kind: 'near', distance: 2 });
    expect(marks[1].kind).toBe('miss');
    expect(marks.filter((mark) => mark.kind === 'near')).toHaveLength(1);
  });

  it('non regala un “altrove” per ogni copia: le ripetizioni si contano', () => {
    const target = [9, 1, 1, 1, 2, 3, 4, 5];
    // Tre 1 nel bersaglio, cinque nel tentativo: tre "giusti", gli altri assenti.
    expect(kinds(markRow(target, [9, 1, 1, 1, 1, 1, 1, 1]))).toEqual([
      'miss',
      'hit',
      'hit',
      'hit',
      'miss',
      'miss',
      'miss',
      'miss',
    ]);
  });

  it('la partenza non viene mai colorata', () => {
    const target = [4, 5, 6, 7, 8, 9, 0, 1];
    expect(markRow(target, [4, 5, 6, 7, 8, 9, 0, 1])[0].kind).toBe('miss');
  });

  it('il punteggio del commento coincide con le cifre verdi', () => {
    const target = [9, 0, 0, 9, 9, 9, 9, 9];
    const guess = [9, 1, 0, 1, 0, 1, 1, 0];
    expect(markRow(target, guess).filter((mark) => mark.kind === 'hit')).toHaveLength(
      hits(target, guess),
    );
  });

  it('dice anche quali posizioni sono giuste, mai la prima', () => {
    const marks = correctPositions([1, 2, 3, 4, 5, 6, 7, 8], [9, 2, 9, 4, 9, 6, 9, 8]);
    expect(marks).toEqual([false, true, false, true, false, true, false, true]);
    expect(marks.filter(Boolean)).toHaveLength(
      hits([1, 2, 3, 4, 5, 6, 7, 8], [9, 2, 9, 4, 9, 6, 9, 8]),
    );
  });

  it('conta le posizioni, non le cifre in generale', () => {
    expect(hits([1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 9, 9, 9, 9, 7, 9])).toBe(2);
    expect(hits([1, 2, 3, 4, 5, 6, 7, 8], [1, 9, 3, 9, 5, 9, 7, 9])).toBe(3);
  });
});
