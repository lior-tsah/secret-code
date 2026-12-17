import { Results } from '../game';

/** The 2×2 hint pins next to each row: red = bull, yellow = hit. */
export default function Pins({ result, t }) {
  const label = result
    ? `${result.filter((r) => r === Results.Bull).length} ${t.bull}, ${
        result.filter((r) => r === Results.Hit).length
      } ${t.hit}`
    : undefined;
  return (
    <div className="pins" aria-label={label}>
      {(result || [0, 0, 0, 0]).map((r, i) => (
        <span
          key={i}
          className={`pin ${r === Results.Bull ? 'pin--bull' : r === Results.Hit ? 'pin--hit' : ''}`}
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
    </div>
  );
}
