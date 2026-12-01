/**
 * I comandi.
 *
 * Le tre cifre possibili stanno in colonna a destra del tabellone: in alto
 * quella più alta, al centro la stessa, in basso quella più bassa. La
 * disposizione *è* la spiegazione, non serve leggerla.
 *
 * Il vincolo del gioco è l'interfaccia: non si può digitare un salto, non
 * esiste nessuno stato d'errore.
 */

type PadProps = {
  options: number[];
  onPick: (digit: number) => void;
  disabled: boolean;
};

const TOP = '+1';
const MIDDLE = '=';
const BOTTOM = '−1';

export function MovePad({ options, onPick, disabled }: PadProps) {
  // options arriva in ordine giù, uguale, su: qui si rovescia per la colonna.
  const [down, same, up] = options;
  const keys = [
    { digit: up, hint: TOP, label: 'uno in più' },
    { digit: same, hint: MIDDLE, label: 'resta uguale' },
    { digit: down, hint: BOTTOM, label: 'uno in meno' },
  ];

  return (
    <div className="pad" role="group" aria-label="Cifre possibili">
      {keys.map(({ digit, hint, label }) => (
        <button
          key={hint}
          type="button"
          className="key"
          onClick={() => onPick(digit)}
          disabled={disabled}
          aria-label={`Cifra ${digit}, ${label}`}
        >
          <span className="key__hint" aria-hidden="true">
            {hint}
          </span>
          <span className="key__digit" aria-hidden="true">
            {digit}
          </span>
        </button>
      ))}
    </div>
  );
}

type ActionProps = {
  onUndo: () => void;
  onSubmit: () => void;
  ready: boolean;
};

export function Actions({ onUndo, onSubmit, ready }: ActionProps) {
  return (
    <div className="keypad__actions">
      <button type="button" className="ghost" onClick={onUndo}>
        cancella
      </button>
      <button type="button" className="primary" onClick={onSubmit} disabled={!ready}>
        invia
      </button>
    </div>
  );
}
