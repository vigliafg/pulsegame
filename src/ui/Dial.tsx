import type { CSSProperties } from 'react';

/**
 * Il quadrante delle cifre.
 *
 * Serve a una cosa sola, ma importante: mostrare che le cifre sono un anello.
 * Quando si tocca "uno in più" dal 9, la lancetta scivola sullo 0 e nessuno
 * deve spiegare il modulo.
 */
export function Dial({ digit }: { digit: number }) {
  return (
    <div className="dial" role="img" aria-label={`Cifra attuale: ${digit}`}>
      <div className="dial__ring" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`dial__tick${i === digit ? ' is-on' : ''}`}
            style={{ '--i': i } as CSSProperties}
          >
            {i}
          </span>
        ))}
      </div>
      <div
        className="dial__needle"
        aria-hidden="true"
        style={{ transform: `rotate(${digit * 36}deg)` }}
      />
      <span className="dial__value" key={digit} aria-hidden="true">
        {digit}
      </span>
    </div>
  );
}
