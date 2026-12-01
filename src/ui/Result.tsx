import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ATTEMPTS, STEPS } from '../engine/puzzle';
import type { Game } from '../engine/game';
import { ARROW } from '../engine/moves';
import type { Stats } from '../storage';

type Props = {
  game: Game;
  stats: Stats;
  shareText: string;
  /** Modalità prova: nessun dato registrato, quindi niente statistiche. */
  test?: boolean;
  /** Solo in modalità prova: genera subito un altro ritmo. */
  onNewGame?: () => void;
  onClose: () => void;
};

export function Result({ game, stats, shareText, test = false, onNewGame, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const won = game.status === 'won';

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const percent = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const best = Math.max(1, ...stats.distribution);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="esito"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="sheet__close" onClick={onClose} ref={closeRef} aria-label="Chiudi">
          ✕
        </button>

        <p className={`sheet__kicker${won ? ' is-win' : ''}`}>
          {won ? 'Ritmo trovato' : 'Ritmo non trovato'}
        </p>
        <h2 id="esito" className="sheet__title">
          {won
            ? `Chiuso in ${game.attempts.length} ${game.attempts.length === 1 ? 'tentativo' : 'tentativi'}`
            : 'Oggi il numero è rimasto suo'}
        </h2>

        <div className="rhythm" aria-label="Il ritmo di oggi">
          {game.puzzle.rhythm.map((move, index) => (
            <span
              key={index}
              className="rhythm__arrow"
              style={{ '--i': index } as CSSProperties}
              title={move}
            >
              {ARROW[move]}
            </span>
          ))}
        </div>

        <p className="sheet__target">
          <span className="sheet__target-label">Il numero</span>
          {game.puzzle.target.join(' ')}
        </p>

        <p className="sheet__note">
          Da {game.puzzle.start}, ogni cifra sale di uno, resta o scende di uno. Sei passi, sette cifre.
          {test ? ' Modalità prova: la partita non è stata registrata.' : ''}
        </p>

        {test ? (
          <div className="sheet__actions">
            <button type="button" className="primary" onClick={onNewGame}>
              nuova partita di prova
            </button>
          </div>
        ) : (
          <>
            <div className="sheet__actions">
              <button type="button" className="primary" onClick={share}>
                {copied ? 'copiato ✓' : 'condividi il risultato'}
              </button>
            </div>
            <p className="sheet__share" aria-hidden="true">
              {shareText}
            </p>
          </>
        )}

        {!test && (
          <dl className="stats">
          <div>
            <dt>partite</dt>
            <dd>{stats.played}</dd>
          </div>
          <div>
            <dt>vittorie</dt>
            <dd>{percent}%</dd>
          </div>
          <div>
            <dt>serie</dt>
            <dd>{stats.streak}</dd>
          </div>
          <div>
            <dt>record</dt>
            <dd>{stats.maxStreak}</dd>
          </div>
          </dl>
        )}

        {!test && (
          <div className="dist" aria-label="Distribuzione dei tentativi">
          {Array.from({ length: ATTEMPTS }, (_, i) => {
            const value = stats.distribution[i] ?? 0;
            return (
              <div key={i} className="dist__row">
                <span className="dist__label">{i + 1}</span>
                <span
                  className="dist__bar"
                  style={{ '--w': `${(value / best) * 100}%` } as CSSProperties}
                  data-empty={value === 0}
                />
                <span className="dist__value">{value}</span>
              </div>
            );
          })}
          </div>
        )}

        <p className="sheet__tomorrow">
          {test
            ? 'Un altro ritmo, quando vuoi: il tasto ↻ oppure quello qui sopra.'
            : won
              ? 'Domani il ritmo cambia. Tu no.'
              : 'Domani il ritmo cambia, e tu sai una cosa in più.'}
        </p>
        <p className="sheet__meta">sei passi · {STEPS + 1} cifre</p>
      </div>
    </div>
  );
}
