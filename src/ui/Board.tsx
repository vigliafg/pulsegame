import type { CSSProperties } from 'react';
import { ATTEMPTS, DIGITS, STEPS, markRow, type CellMark } from '../engine/puzzle';
import type { Game } from '../engine/game';

function Cell({
  value,
  index,
  pinned,
  next,
  mark,
}: {
  value?: number;
  index: number;
  pinned: boolean;
  next: boolean;
  mark?: CellMark;
}) {
  return (
    <span
      className={[
        'cell',
        value === undefined ? 'is-empty' : 'is-filled',
        pinned ? 'is-pinned' : '',
        next ? 'is-next' : '',
        mark ? `is-${mark.kind}` : '',
      ].join(' ')}
      style={{ '--i': index } as CSSProperties}
    >
      {value === undefined ? '' : value}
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
        const marks: CellMark[] = attempt
          ? markRow(game.puzzle.target, attempt.digits)
          : [];

        const positions = (kind: 'hit' | 'near') =>
          marks
            .map((mark, cell) => (mark.kind === kind ? cell : -1))
            .filter((cell) => cell > 0);

        const where = positions('hit');
        const elsewhere = positions('near');

        return (
          <div
            key={index}
            className={`row${isCurrent ? ' is-current' : ''}${attempt ? ' is-done' : ''}`}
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
                  mark={cell === 0 ? undefined : marks[cell]}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
