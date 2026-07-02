const PANELS = [
  {
    img: "/images/73.webp",
    grade:
      "radial-gradient(90% 80% at 30% 45%, rgba(253,214,48,.14), transparent 60%), linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,.86))",
    year: "2013",
    ghost: "2013",
    chapter: "The Warehouse Story",
    line: "It started in a warehouse.",
    sub: "A converted unit in Dubai's industrial heart — named for exactly what it was.",
  },
  {
    img: "/images/42.webp",
    grade:
      "radial-gradient(90% 80% at 70% 45%, rgba(204,0,0,.2), transparent 60%), linear-gradient(180deg, rgba(0,0,0,.3), rgba(6,0,0,.88))",
    year: "The floor",
    ghost: "Floor",
    chapter: "Chapter 02",
    line: "Street art. Music. Light.",
    sub: "Recognised for its energy, its design and its freedom to move.",
  },
  {
    img: "/images/112.webp",
    grade:
      "radial-gradient(90% 80% at 45% 40%, rgba(120,140,255,.18), transparent 60%), linear-gradient(180deg, rgba(0,0,0,.3), rgba(3,5,20,.88))",
    year: "No limits",
    ghost: "All in",
    chapter: "Chapter 03",
    line: "We believe in it all.",
    sub: "Strength to functional, CrossFit to Hyrox — with diversity comes true fitness.",
  },
  {
    img: "/images/50.webp",
    grade:
      "radial-gradient(90% 80% at 55% 45%, rgba(253,214,48,.16), transparent 60%), linear-gradient(180deg, rgba(0,0,0,.3), rgba(12,9,0,.88))",
    year: "Today",
    ghost: "Today",
    chapter: "Chapter 04",
    line: "Fifteen homes. One community.",
    sub: "Across Dubai and Abu Dhabi — passion at the heart of everything we do.",
  },
];

export default function Story() {
  return (
    <section className="reel" id="story" data-reel data-panel-vh="112" aria-label="The Warehouse story">
      <div className="reel__stage">
        <div className="reel__atmos" />
        <div className="reel__grain" />

        <div className="reel__track" data-reel-track>
          {PANELS.map((p, i) => (
            <article className="reel__panel" data-panel={i} data-year={p.year} key={i}>
              <div className="reel__media">
                <span
                  className="reel__img"
                  data-reel-img
                  style={{ backgroundImage: `url('${p.img}')` }}
                />
                <span className="reel__grade" style={{ background: p.grade }} />
              </div>
              <span className="reel__ghost" data-reel-ghost>
                {p.ghost}
              </span>
              <div className="reel__caption">
                <span className="reel__chapter">
                  <i />
                  {p.chapter}
                </span>
                <h3 className="reel__line split" data-split="words">
                  {p.line}
                </h3>
                <p className="reel__sub">{p.sub}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="reel__rail">
          <div className="reel__rail-head">
            <span className="reel__rail-title">The Warehouse Story</span>
            <span className="reel__rail-hint">Scroll to travel →</span>
          </div>
          <div className="reel__markers" data-reel-markers />
          <div className="reel__progress">
            <i data-reel-bar />
          </div>
        </div>
      </div>
    </section>
  );
}
