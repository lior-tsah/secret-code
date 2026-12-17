/** A single colored ball. `color` is a hex string or null for an empty hole. */
export default function Peg({ color, size = 'md', ruledOut, className = '', ...rest }) {
  return (
    <span
      className={`peg peg--${size} ${color ? 'peg--filled' : 'peg--empty'} ${className}`}
      style={color ? { '--c': color } : undefined}
      {...rest}
    >
      {ruledOut && <span className="peg__x" aria-hidden>✕</span>}
    </span>
  );
}
