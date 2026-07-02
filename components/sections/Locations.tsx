export default function Locations() {
  return (
    <section className="explorer" id="locations" data-explorer aria-label="Our locations">
      <div className="explorer__bg" data-exp-bg />
      <div className="explorer__scrim" />
      <div className="explorer__vign" />
      <div className="explorer__grain" />

      <span className="explorer__ghost" data-exp-ghost aria-hidden="true">
        Al Quoz
      </span>

      <div className="explorer__stage">
        <header className="explorer__head">
          <span className="eyebrow eyebrow--gold">Our Locations</span>
          <div className="explorer__head-end">
            <span className="explorer__place">United Arab Emirates</span>
            <span className="explorer__counter">
              <b data-exp-idx>01</b>
              <i>/</i>
              <span data-exp-tot>15</span>
            </span>
          </div>
        </header>

        <div className="explorer__body">
          <div className="explorer__info" data-exp-parallax>
            <span className="explorer__region" data-exp-region>
              Dubai
            </span>
            <h2 className="explorer__name" data-exp-name>
              Al Quoz
            </h2>
            <p className="explorer__blurb" data-exp-blurb />
            <div className="explorer__meta">
              <span className="explorer__coords">
                <i />
                <span data-exp-coords />
              </span>
              <div className="explorer__contact">
                <a className="explorer__link" data-exp-mail href="#">
                  <span data-exp-mail-t />
                </a>
                <a className="explorer__link" data-exp-tel href="#">
                  <span data-exp-tel-t />
                </a>
              </div>
            </div>
            <div className="explorer__controls">
              <button className="explorer__arrow" data-exp-prev aria-label="Previous location">
                ←
              </button>
              <div className="explorer__track">
                <i data-exp-bar />
              </div>
              <button className="explorer__arrow" data-exp-next aria-label="Next location">
                →
              </button>
            </div>
            <span className="explorer__hint">
              Explore the atlas · <em>drag</em> or use <em>← →</em>
            </span>
          </div>

          <div className="explorer__atlas" data-exp-atlas>
            <div className="explorer__atlas-head">
              <span>The Atlas</span>
              <span data-exp-emirate>Dubai</span>
            </div>
            <div className="explorer__plot" data-exp-plot>
              <span className="explorer__sweep" data-exp-sweep />
              <svg className="explorer__lines" data-exp-lines preserveAspectRatio="none" />
              {/* nodes injected by the engine */}
            </div>
            <div className="explorer__atlas-foot">
              <span data-exp-region-count>10 in Dubai</span>
              <span>15 homes · 1 community</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
