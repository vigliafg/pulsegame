import type { CSSProperties } from 'react';
import { ATTEMPTS, DIGITS, STEPS, correctPositions } from '../engine/puzzle';
import type { Game } from '../engine/game';

function Cell({
  value,
  index,
  pinned,
  next,
  hit,
}: {
  value?: number;
  index: number;
  pinned: boolean;
  next: boolean;
  hit: boolean;
}) {
  return (
    <span
      className={[
        'cell',
        value === undefined ? 'is-empty' : 'is-filled',
        pinned ? 'is-pinned' : '',
        next ? 'is-next' : '',
        hit ? 'is-hit' : '',
      ].join(' ')}
      style={{ '--i': index } as CSSProperties}
    >
      {value === undefined ? '' : value}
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

export function Board({ game }: { game: Game }) {
  const playing = game.status === 'playing';

  return (
    <div className="board">
      {Array.from({ length: ATTEMPTS }, (_, index) => {
        const attempt = game.attempts[index];
        const isCurrent = playing && index === game.attempts.length;
        const digits = attempt?.digits ?? (isCurrent ? game.draft : []);
        const marks = attempt
          ? correctPositions(game.puzzle.target, attempt.digits)
          : [];
        const where = marks
          .map((mark, cell) => (mark ? cell : -1))
          .filter((cell) => cell > 0)
          .map((cell) => `${cell}ª`);

        return (
          <div
            key={index}
            className={`row${isCurrent ? ' is-current' : ''}${attempt ? ' is-done' : ''}`}
            style={{ '--row': index } as CSSProperties}
            aria-label={`Tentativo ${index + 1}${
              attempt
                ? `, ${attempt.hits} cifre su ${STEPS}${
                    where.length ? `: giuste la ${where.join(', la ')}` : ''
                  }`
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
                  hit={marks[cell] === true}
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
