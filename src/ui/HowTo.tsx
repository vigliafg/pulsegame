import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { step, type Move } from '../engine/moves';

const MOVES: { move: Move; hint: string }[] = [
  { move: 'down', hint: '−1' },
  { move: 'same', hint: '=' },
  { move: 'up', hint: '+1' },
];

/**
 * "Come si gioca": tre pannelli, nessuna parola difficile.
 *
 * Si apre da sola la prima volta, poi resta raggiungibile dal punto di
 * domanda in alto. Chi non sa leggere vede comunque i numeri e le frecce.
 */
export function HowTo({ start, onClose }: { start: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // Una riga d'esempio lunga come quella vera, con tre cifre accese in fondo.
  const rhythm: Move[] = ['up', 'up', 'same', 'down', 'up', 'same'];
  const example = [start];
  for (const move of rhythm) {
    example.push(step(example[example.length - 1], move));
  }

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="sheet sheet--howto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="come-si-gioca"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="sheet__close" onClick={onClose} ref={closeRef} aria-label="Chiudi">
          ✕
        </button>

        <p className="sheet__kicker">Come si gioca</p>
        <h2 id="come-si-gioca" className="sheet__title">
          Trova le sei cifre che seguono
        </h2>

        <ol className="steps">
          <li className="step">
            <span className="step__num" aria-hidden="true">
              1
            </span>
            <div>
              <p className="step__title">Parti da una cifra, già scritta</p>
              <div className="step__demo">
                <span className="demo-cell is-pinned">{start}</span>
                <span className="demo-cell is-empty" />
                <span className="demo-cell is-empty" />
              </div>
            </div>
          </li>

          <li className="step">
            <span className="step__num" aria-hidden="true">
              2
            </span>
            <div>
              <p className="step__title">Ogni cifra dopo può fare solo tre cose</p>
              <div className="step__demo">
                {MOVES.map(({ move, hint }) => (
                  <span key={move} className="demo-move">
                    <span className="demo-move__hint">{hint}</span>
                    <span className="demo-cell">{step(start, move)}</span>
                  </span>
                ))}
              </div>
              <p className="step__note">Dal 9, «+1» porta allo 0: le cifre sono un giro chiuso.</p>
            </div>
          </li>

          <li className="step">
            <span className="step__num" aria-hidden="true">
              3
            </span>
            <div>
              <p className="step__title">Dopo l'invio scopri quante ne hai prese</p>
              <div className="step__demo">
                {example.map((digit, index) => (
                  <span
                    key={index}
                    className={`demo-cell${index === 0 ? ' is-pinned' : ''}${
                      index >= 4 ? ' is-hit' : ''
                    }`}
                    style={{ '--i': index } as CSSProperties}
                  >
                    {digit}
                  </span>
                ))}
                <span className="demo-hits">3 su 6</span>
              </div>
              <div className="legend">
                <span className="legend__item">
                  <i className="legend__chip is-hit">5</i> al posto giusto
                </span>
                <span className="legend__item">
                  <i className="legend__chip is-near">5</i> c'è, altrove
                </span>
                <span className="legend__item">
                  <i className="legend__chip is-far">5</i> c'è, lontano
                </span>
                <span className="legend__item">
                  <i className="legend__chip is-miss">5</i> assente
                </span>
              </div>
            </div>
          </li>
        </ol>

        <div className="sheet__actions">
          <button type="button" className="primary" onClick={onClose}>
            si gioca
          </button>
        </div>
      </div>
    </div>
  );
}
