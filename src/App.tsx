import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ATTEMPTS, DIGITS, dayNumber, puzzleFor, todayInRome } from './engine/puzzle';
import {
  canSubmit,
  lastAttempt,
  newGame,
  options,
  pick,
  submit,
  undo,
  type Game,
} from './engine/game';
import { OPENING, commentFor, readyComment } from './engine/comments';
import { Board } from './ui/Board';
import { Dial } from './ui/Dial';
import { Keypad } from './ui/Keypad';
import { Result } from './ui/Result';
import { clearGame, loadGame, readStats, recordResult, saveGame, type Stats } from './storage';

const STORAGE_HINT =
  'Nessun server, nessun account: il puzzle di oggi è già nella pagina e la partita resta sul tuo dispositivo.';

export default function App() {
  const iso = useMemo(() => todayInRome(), []);
  const [game, setGame] = useState<Game>(() => {
    // `?nuova` ricomincia la giornata: serve per provare, e per non restare
    // bloccati su una partita finita.
    if (window.location.search.includes('nuova')) clearGame(iso);
    return loadGame(iso) ?? newGame(puzzleFor(iso));
  });
  const [stats, setStats] = useState<Stats>(() => readStats(dayNumber(iso)));
  const [showResult, setShowResult] = useState(false);
  const previousStatus = useRef(game.status);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('it-IT', {
        day: 'numeric',
        month: 'long',
        timeZone: 'Europe/Rome',
      }).format(new Date()),
    [],
  );

  // Salvataggio a ogni mossa: chiudere il browser a metà riga non perde nulla.
  useEffect(() => {
    saveGame(iso, game);
  }, [iso, game]);

  // Un risultato si registra una volta sola, anche se la pagina viene riaperta.
  useEffect(() => {
    if (game.status !== 'playing') {
      recordResult(game);
      setStats(readStats(game.puzzle.day));
    }
    if (previousStatus.current === 'playing' && game.status !== 'playing') {
      setShowResult(true);
    }
    previousStatus.current = game.status;
  }, [game]);

  const handlePick = useCallback((digit: number) => {
    setGame((current) => pick(current, digit));
  }, []);

  const handleUndo = useCallback(() => {
    setGame((current) => undo(current));
  }, []);

  const handleSubmit = useCallback(() => {
    setGame((current) => submit(current));
  }, []);

  // Tastiera fisica: le cifre, backspace, invio. Chi non può usare il touch
  // gioca lo stesso, e non esiste nessun tasto che produca un errore.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (showResult) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        handleUndo();
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        handleSubmit();
        return;
      }
      if (/^[0-9]$/.test(event.key)) {
        handlePick(Number(event.key));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePick, handleSubmit, handleUndo, showResult]);

  const attempt = lastAttempt(game);
  const comment = useMemo(() => {
    if (game.status === 'playing' && game.draft.length === DIGITS) {
      return readyComment(game.attempts.length);
    }
    if (!attempt) return OPENING;
    return commentFor({
      hits: attempt.hits,
      attempt: game.attempts.length,
      attemptsLeft: ATTEMPTS - game.attempts.length,
      status: game.status,
    });
  }, [attempt, game.attempts.length, game.draft.length, game.status]);

  const shareText = useMemo(() => {
    const marks = game.attempts.map((entry) => entry.hits).join('·');
    const used = game.status === 'won' ? game.attempts.length : 'X';
    return `Ritmo ${dateLabel} · ${used}/${ATTEMPTS}${marks ? ` · ${marks}` : ''}`;
  }, [dateLabel, game]);

  const finished = game.status !== 'playing';
  const pickable = options(game);

  return (
    <div className="app">
      <header className="top">
        <div className="top__brand">
          <h1>Ritmo</h1>
          <p className="top__date">{dateLabel}</p>
          {stats.streak > 0 && (
            <p className="top__streak">
              <span aria-hidden="true">✦</span> serie {stats.streak}
            </p>
          )}
        </div>
        <Dial digit={game.draft[game.draft.length - 1]} />
      </header>

      <main className="stage">
        <Board game={game} />
      </main>

      <footer className="foot">
        <p className="comment" aria-live="polite">
          <span className="comment__bar" aria-hidden="true" />
          <span className="comment__text" key={`${game.attempts.length}-${comment}`}>
            {comment}
          </span>
        </p>

        {finished ? (
          <div className="foot__done">
            <button type="button" className="primary" onClick={() => setShowResult(true)}>
              rivedi il risultato
            </button>
          </div>
        ) : (
          <Keypad
            options={pickable}
            onPick={handlePick}
            onUndo={handleUndo}
            onSubmit={handleSubmit}
            ready={canSubmit(game)}
            disabled={game.draft.length >= DIGITS}
          />
        )}

        {!finished && (
          <p className="foot__privacy" title={STORAGE_HINT}>
            {game.attempts.length} / {ATTEMPTS} tentativi
          </p>
        )}
      </footer>

      {showResult && finished && (
        <Result game={game} stats={stats} shareText={shareText} onClose={() => setShowResult(false)} />
      )}
    </div>
  );
}
