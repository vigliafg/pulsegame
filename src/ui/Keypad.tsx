/**
 * Il tastierino non ha dieci tasti: ne ha tre.
 *
 * Il vincolo del gioco è l'interfaccia. Non si può sbagliare un invio, non si
 * può digitare un salto, non c'è nessun errore da correggere.
 */

type Props = {
  options: number[];
  onPick: (digit: number) => void;
  onUndo: () => void;
  onSubmit: () => void;
  ready: boolean;
  disabled: boolean;
};

const HINTS = ['−1', '=', '+1'];

export function Keypad({ options, onPick, onUndo, onSubmit, ready, disabled }: Props) {
  return (
    <div className="keypad">
      <div className="keypad__digits">
        {options.map((digit, index) => (
          <button
            key={`${index}-${digit}`}
            type="button"
            className="key"
            onClick={() => onPick(digit)}
            disabled={disabled}
            aria-label={`Cifra ${digit}, ${HINTS[index] === '=' ? 'resta uguale' : HINTS[index] === '−1' ? 'uno in meno' : 'uno in più'}`}
          >
            <span className="key__hint" aria-hidden="true">
              {HINTS[index]}
            </span>
            <span className="key__digit" aria-hidden="true">
              {digit}
            </span>
          </button>
        ))}
      </div>
      <div className="keypad__actions">
        <button type="button" className="ghost" onClick={onUndo} disabled={disabled}>
          cancella
        </button>
        <button type="button" className="primary" onClick={onSubmit} disabled={!ready}>
          invia
        </button>
      </div>
    </div>
  );
}
