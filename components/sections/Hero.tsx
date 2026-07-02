const BEATS = [
  { no: "01", caption: "Enter the floor" },
  { no: "02", caption: "Where Dubai trains" },
  { no: "03", caption: "Passion, engineered" },
];

export default function Hero() {
  return (
    <section className="hero" id="hero" aria-label="Warehouse Gym cinematic tour">
      <div className="hero__stage">
        <canvas className="hero__canvas" id="sequence" />
        <div className="hero__scrim" />
        <div className="hero__grain" />

        {/* overlay beats — minimal cinematic title cards that drift with the camera */}
        <div className="hero__overlays">
          <div className="beat beat--intro" data-beat="0">
            <p className="beat__kicker">
              <span>Dubai · Abu Dhabi</span>
            </p>
            <h1 className="beat__title split" data-split="words">
              One membership,
              <br />
              <em>multiple experiences.</em>
            </h1>
            <p className="beat__sub">
              A home for strength, community and culture — built by the people who live it.
            </p>
          </div>

          {BEATS.map((b, i) => (
            <div className="beat beat--card" data-beat={i + 1} key={b.no}>
              <span className="beat__no">{b.no}</span>
              <p className="beat__caption split" data-split="words">
                {b.caption}
              </p>
            </div>
          ))}
        </div>

        <div className="hero__scrollcue" id="scrollcue">
          <span>Scroll</span>
          <div className="hero__scrollcue-line">
            <i />
          </div>
        </div>

        <div className="hero__progress" aria-hidden="true">
          <span className="hero__progress-num" id="frameNum">
            001
          </span>
          <div className="hero__progress-track">
            <i id="frameBar" />
          </div>
          <span className="hero__progress-total">480</span>
        </div>
      </div>
    </section>
  );
}
