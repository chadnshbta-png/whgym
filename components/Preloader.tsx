/* eslint-disable @next/next/no-img-element */

const LETTERS = ["W", "A", "R", "E", "H", "O", "U", "S", "E"];

export default function Preloader() {
  return (
    <div className="preloader" id="preloader" aria-hidden="true">
      <div className="preloader__inner">
        <div className="preloader__logo">
          {/* decorative, CSS-sized logo — kept as a plain <img> for pixel fidelity */}
          <img src="/logo/logo (3).png" alt="" className="preloader__badge" />
          <div className="preloader__word" aria-hidden="true">
            {LETTERS.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        </div>
        <div className="preloader__meta">
          <span className="preloader__tag">Loading the floor</span>
          <span className="preloader__count" id="preloadCount">
            0
          </span>
        </div>
        <div className="preloader__bar">
          <span className="preloader__fill" id="preloadFill" />
        </div>
      </div>
    </div>
  );
}
