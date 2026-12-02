/**
 * I comandi.
 *
 * Le tre cifre possibili stanno in colonna a destra del tabellone: in alto
 * quella più alta, al centro la stessa, in basso quella più bassa. La
 * disposizione *è* la spiegazione, non serve leggerla.
 *
 * Il quarto tasto cancella l'ultima cifra: così il piede non serve più e
 * l'altezza risparmiata torna al tabellone.
 *
 * Il vincolo del gioco è l'interfaccia: non si può digitare un salto, non
 * esiste nessuno stato d'errore.
 */

type PadProps = {
  options: number[];
  onPick: (digit: number) => void;
  onUndo: () => void;
  disabled: boolean;
  canUndo: boolean;
};

const TOP = '+1';
const MIDDLE = '=';
const BOTTOM = '−1';

export function MovePad({ options, onPick, onUndo, disabled, canUndo }: PadProps) {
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
      <button
        type="button"
        className="key key--undo"
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Cancella l'ultima cifra"
        title="Cancella l'ultima cifra (Backspace)"
      >
        <span className="key__icon" aria-hidden="true">
          ⌫
        </span>
      </button>
    </div>
  );
}
