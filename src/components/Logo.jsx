import Peg from './Peg';

const LOGO_COLORS = ['#ef3b4f', '#ffd23f', '#3ddc97', '#4cc9f0'];

/** Animated row of pegs used on the menu instead of the old stock image. */
export default function Logo() {
  return (
    <div className="logo" aria-hidden>
      <div className="logo__row">
        {LOGO_COLORS.map((c, i) => (
          <Peg key={i} color={c} size="xl" className="logo__peg" style={{ '--c': c, animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
      <div className="logo__pins">
        <span className="pin pin--bull" />
        <span className="pin pin--bull" />
        <span className="pin pin--hit" />
        <span className="pin" />
      </div>
    </div>
  );
}
