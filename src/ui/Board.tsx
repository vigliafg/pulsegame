import type { CSSProperties } from 'react';
import { ATTEMPTS, DIGITS, STEPS, markRow } from '../engine/puzzle';
import type { Game } from '../engine/game';

/** Paroline che compaiono sulla cifra azzeccata. Corte apposta: stanno in una casella. */
const QUIPS = ['ok', 'sì', 'bene', 'tuo', 'già', 'ecco'];

function Cell({
  value,
  index,
  pinned,
  next,
  mark,
  quip,
  quipBelow,
  quipLane,
}: {
  value?: number;
  index: number;
  pinned: boolean;
  next: boolean;
  mark?: 'hit' | 'near' | 'miss';
  quip?: string;
  quipBelow?: boolean;
  quipLane: number;
}) {
  return (
    <span
      className={[
        'cell',
        value === undefined ? 'is-empty' : 'is-filled',
        pinned ? 'is-pinned' : '',
        next ? 'is-next' : '',
        mark && mark !== 'miss' ? `is-${mark}` : '',
        mark === 'miss' ? 'is-miss' : '',
      ].join(' ')}
      style={{ '--i': index } as CSSProperties}
    >
      {value === undefined ? '' : value}
      {quip && (
        <em
          className={`quip${quipBelow ? ' is-below' : ''}${quipLane ? ' is-lane1' : ''}`}
          style={{ '--d': index } as CSSProperties}
          aria-hidden="true"
        >
          {quip}
        </em>
      )}
    </span>
  );
}

function Hits({ value }: { value: number }) {
  return (
    <span
      className={`hits${value >= STEPS - 1 ? ' is-hot' : ''}`}
      aria-label={`${value} cifre giuste su ${STEPS}`}
    >
      <b key={value}>{value}</b>
      <small>su {STEPS}</small>
    </span>
  );
}

export function Board({ game, celebrate = null }: { game: Game; celebrate?: number | null }) {
  const playing = game.status === 'playing';

  return (
    <div className="board">
      {Array.from({ length: ATTEMPTS }, (_, index) => {
        const attempt = game.attempts[index];
        const isCurrent = playing && index === game.attempts.length;
        const digits = attempt?.digits ?? (isCurrent ? game.draft : []);
        const marks = attempt ? markRow(game.puzzle.target, attempt.digits) : [];
        const party = celebrate === index;
        const listOf = (kind: 'hit' | 'near') =>
          marks
            .map((mark, cell) => (mark === kind ? cell : -1))
            .filter((cell) => cell > 0)
            .map((cell) => `${cell}ª`);
        const where = listOf('hit');
        const elsewhere = listOf('near');

        return (
          <div
            key={index}
            className={`row${isCurrent ? ' is-current' : ''}${attempt ? ' is-done' : ''}${
              party ? ' is-party' : ''
            }`}
            style={{ '--row': index } as CSSProperties}
            aria-label={`Tentativo ${index + 1}${
              attempt
                ? `, ${attempt.hits} cifre su ${STEPS}${
                    where.length ? `: giuste la ${where.join(', la ')}` : ''
                  }${elsewhere.length ? `; presenti altrove la ${elsewhere.join(', la ')}` : ''}`
                : ''
            }`}
          >
            <div className="row__digits">
              {Array.from({ length: DIGITS }, (_, cell) => (
                <Cell
                  key={`${cell}-${digits[cell] ?? 'e'}`}
                  value={digits[cell]}
                  index={cell}
                  pinned={cell === 0 && digits.length > 0}
                  next={isCurrent && cell === digits.length}
                  mark={marks[cell]}
                  quip={
                    party && marks[cell] === 'hit' && attempt
                      ? QUIPS[(cell + attempt.hits) % QUIPS.length]
                      : undefined
                  }
                  quipBelow={index === 0}
                  quipLane={cell % 2}
                />
              ))}
            </div>
            {attempt ? <Hits value={attempt.hits} /> : <span className="row__slot" />}
          </div>
        );
      })}
    </div>
  );
}
