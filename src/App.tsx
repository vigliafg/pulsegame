import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ATTEMPTS,
  DIGITS,
  dayNumber,
  puzzleFor,
  puzzleForDay,
  randomSeed,
  todayInRome,
} from './engine/puzzle';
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
import { MovePad } from './ui/Controls';
import { HowTo } from './ui/HowTo';
import { Result } from './ui/Result';
import { clearGame, loadGame, readStats, recordResult, saveGame, type Stats } from './storage';

const SEEN_KEY = 'pulse:seen';

function hasSeenRules(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true;
  }
}

function markRulesSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // nulla da fare: si riaprirà la prossima volta.
  }
}

export default function App() {
  const iso = useMemo(() => todayInRome(), []);

  /**
   * Modalità prova: attiva in sviluppo o aggiungendo `?prova` all'indirizzo.
   *
   * In questa modalità il puzzle non è quello del giorno ma uno a caso, il
   * tasto ↻ ne genera subito un altro, e niente viene salvato: né partita né
   * statistiche. Serve a provare le regole, non a giocare la giornata.
   */
  const testMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return import.meta.env.DEV || params.has('prova') || params.has('test');
  }, []);

  const [game, setGame] = useState<Game>(() => {
    if (testMode) return newGame(puzzleForDay(randomSeed()));
    // `?nuova` ricomincia la giornata, per non restare bloccati su una
    // partita finita.
    if (window.location.search.includes('nuova')) clearGame(iso);
    return loadGame(iso) ?? newGame(puzzleFor(iso));
  });
  const [stats, setStats] = useState<Stats>(() => readStats(dayNumber(iso)));
  const [showResult, setShowResult] = useState(false);
  const [showRules, setShowRules] = useState(() => !hasSeenRules());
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

  useEffect(() => {
    if (!testMode) saveGame(iso, game);
  }, [iso, game, testMode]);

  useEffect(() => {
    if (!testMode && game.status !== 'playing') {
      recordResult(game);
      setStats(readStats(game.puzzle.day));
    }
    if (previousStatus.current === 'playing' && game.status !== 'playing') {
      setShowResult(true);
    }
    previousStatus.current = game.status;
  }, [game, testMode]);

  /** Nuova partita di prova: un ritmo diverso dal precedente, e si riparte. */
  const newTestGame = useCallback(() => {
    setGame((current) => {
      let seed = randomSeed();
      while (seed === current.puzzle.day) seed = randomSeed();
      return newGame(puzzleForDay(seed));
    });
    setShowResult(false);
    previousStatus.current = 'playing';
  }, []);

  /**
   * Il commento vive nel popup e, dopo un invio, resta in vista per un paio
   * di secondi: il tempo di leggerlo, non di coprire i tasti.
   */
  const [showComment, setShowComment] = useState(false);
  const attemptsSeen = useRef(game.attempts.length);
  useEffect(() => {
    if (game.attempts.length <= attemptsSeen.current) {
      attemptsSeen.current = game.attempts.length;
      return;
    }
    attemptsSeen.current = game.attempts.length;
    setShowComment(true);
    const timer = window.setTimeout(() => setShowComment(false), 1800);
    return () => window.clearTimeout(timer);
  }, [game.attempts.length]);

  const handlePick = useCallback((digit: number) => {
    setShowComment(false);
    setGame((current) => pick(current, digit));
  }, []);

  const handleUndo = useCallback(() => {
    setShowComment(false);
    setGame((current) => undo(current));
  }, []);

  const handleSubmit = useCallback(() => {
    setGame((current) => submit(current));
  }, []);

  const closeRules = useCallback(() => {
    markRulesSeen();
    setShowRules(false);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (showResult || showRules) return;
      if (testMode && (event.key === 'n' || event.key === 'N')) {
        event.preventDefault();
        newTestGame();
        return;
      }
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
      if (/^[0-9]$/.test(event.key)) handlePick(Number(event.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePick, handleSubmit, handleUndo, newTestGame, showResult, showRules, testMode]);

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
    return `Pulse ${dateLabel} · ${used}/${ATTEMPTS}${marks ? ` · ${marks}` : ''}`;
  }, [dateLabel, game]);

  const finished = game.status !== 'playing';
  const ready = canSubmit(game);
  /* Il popup si apre quando la riga è completa, resta un attimo dopo
     l'invio e, a partita finita, lascia il posto al risultato. */
  const popup = ready || showComment || finished;

  return (
    <div className="app">
      <header className="top">
        <div className="top__brand">
          <h1>Pulse</h1>
          <p className="top__date">
            {dateLabel}
            {stats.streak > 0 && (
              <span className="top__streak">
                {' · '}
                <span aria-hidden="true">✦</span> serie {stats.streak}
              </span>
            )}
          </p>
        </div>
        <div className="top__right">
          {testMode && <span className="badge">prova</span>}
          {testMode && (
            <button
              type="button"
              className="help newgame"
              onClick={newTestGame}
              aria-label="Nuova partita di prova"
              title="Nuova partita di prova (n)"
            >
              ↻
            </button>
          )}
          <button
            type="button"
            className="help"
            onClick={() => setShowRules(true)}
            aria-label="Come si gioca"
          >
            ?
          </button>
          <Dial digit={game.draft[game.draft.length - 1]} />
        </div>
      </header>

      <p className="ruleline">
        Parti da <b>{game.puzzle.start}</b> · ogni cifra sale, resta o scende · sette passi
      </p>

      <main className="stage">
        <div className="playfield">
          <Board game={game} />
          <MovePad
            options={options(game)}
            onPick={handlePick}
            onUndo={handleUndo}
            disabled={finished || game.draft.length >= DIGITS}
            canUndo={!finished && game.draft.length > 1}
          />
        </div>
      </main>

      {popup && (
        <aside className="popup" role="status" aria-live="polite">
          <p className="popup__comment">
            <span className="popup__bar" aria-hidden="true" />
            <span className="popup__text" key={`${game.attempts.length}-${comment}`}>
              {comment}
            </span>
          </p>

          {ready && (
            <button type="button" className="primary" onClick={handleSubmit}>
              invia
            </button>
          )}

          {finished && (
            <button type="button" className="primary" onClick={() => setShowResult(true)}>
              rivedi il risultato
            </button>
          )}
        </aside>
      )}

      {showRules && <HowTo start={game.puzzle.start} onClose={closeRules} />}

      {showResult && finished && (
        <Result
          game={game}
          stats={stats}
          shareText={shareText}
          test={testMode}
          onNewGame={newTestGame}
          onClose={() => setShowResult(false)}
        />
      )}
    </div>
  );
}
