/**
 * Salvataggio locale: partita del giorno e storico.
 *
 * Tutto in localStorage, nessuna rete. Lo storico è un elenco di risultati
 * indicizzati per giorno: rilanciare la pagina non conta due volte, e le
 * statistiche sono sempre ricalcolabili da zero.
 */

import type { Game } from './engine/game';
import { ATTEMPTS, DIGITS, STEPS } from './engine/puzzle';

const GAME_KEY = (iso: string) => `pulse:game:${iso}`;
const RECORDS_KEY = 'pulse:records';

export type DayRecord = {
  /** Giorni dall'inizio del ciclo. */
  day: number;
  won: boolean;
  /** Tentativi usati (1-ATTEMPTS). */
  attempts: number;
};

type Records = globalThis.Record<number, DayRecord>;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Spazio pieno o storage disabilitato: il gioco funziona lo stesso.
  }
}

export function loadGame(iso: string): Game | null {
  const saved = read<Game>(GAME_KEY(iso));
  if (!saved || !Array.isArray(saved.draft) || typeof saved.status !== 'string') return null;
  // Una partita salvata con una sequenza di lunghezza diversa non vale più.
  if (!Array.isArray(saved.puzzle?.target) || saved.puzzle.target.length !== DIGITS) return null;
  if (!Array.isArray(saved.puzzle?.rhythm) || saved.puzzle.rhythm.length !== STEPS) return null;
  return saved;
}

export function saveGame(iso: string, game: Game): void {
  write(GAME_KEY(iso), game);
}

/** Azzera la partita di oggi, lasciando intatto lo storico. */
export function clearGame(iso: string): void {
  try {
    localStorage.removeItem(GAME_KEY(iso));
  } catch {
    // storage non disponibile: nulla da fare.
  }
}

export function recordResult(game: Game): void {
  if (game.status === 'playing') return;
  const records = read<Records>(RECORDS_KEY) ?? {};
  records[game.puzzle.day] = {
    day: game.puzzle.day,
    won: game.status === 'won',
    attempts: game.attempts.length,
  };
  write(RECORDS_KEY, records);
}

export type Stats = {
  played: number;
  won: number;
  streak: number;
  maxStreak: number;
  /** Quante volte hai vinto con 1, 2, ... ATTEMPTS tentativi. */
  distribution: number[];
};

export function readStats(today: number): Stats {
  const records = read<Records>(RECORDS_KEY) ?? {};
  const list = Object.values(records).sort((a, b) => a.day - b.day);

  const distribution = Array.from({ length: ATTEMPTS }, () => 0);
  for (const entry of list) {
    if (entry.won) distribution[Math.min(entry.attempts, ATTEMPTS) - 1] += 1;
  }

  let maxStreak = 0;
  let running = 0;
  for (const entry of list) {
    running = entry.won ? running + 1 : 0;
    maxStreak = Math.max(maxStreak, running);
  }

  // La serie attuale conta solo se arriva a oggi o a ieri.
  let streak = 0;
  let cursor = today;
  if (!records[cursor]?.won) cursor -= 1;
  while (records[cursor]?.won) {
    streak += 1;
    cursor -= 1;
  }

  return { played: list.length, won: list.filter((e) => e.won).length, streak, maxStreak, distribution };
}
