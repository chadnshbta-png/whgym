/* eslint-disable @next/next/no-img-element */

export default function Hud() {
  return (
    <header className="hud" id="hud">
      <a href="#top" className="hud__logo" data-cursor="Home" aria-label="Warehouse Gym — home">
        <img src="/logo/logo (3).png" alt="Warehouse Gym" className="hud__badge" />
        <span className="hud__word">
          Warehouse<em>Gym</em>
        </span>
      </a>

      <div className="hud__chapter" id="chapter" aria-hidden="true">
        <span className="hud__chapter-idx" id="chapterIdx">
          00
        </span>
        <span className="hud__chapter-name" id="chapterName">
          Prologue
        </span>
      </div>

      <button className="hud__menu" id="menuToggle" aria-label="Open menu" aria-expanded="false">
        <span className="hud__menu-label" data-open="Menu" data-close="Close">
          Menu
        </span>
        <span className="hud__menu-glyph">
          <i />
          <i />
          <i />
        </span>
      </button>
    </header>
  );
}
