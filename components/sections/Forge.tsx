const WORDS = [
  { dir: "tl", text: "Power" },
  { dir: "tr", text: "Strength" },
  { dir: "l", text: "Discipline" },
  { dir: "r", text: "Endurance" },
  { dir: "bl", text: "Performance" },
  { dir: "br", text: "Community" },
];

export default function Forge() {
  return (
    <section className="forge" id="forge" data-forge aria-label="Forged on the floor">
      <div className="forge__stage">
        <div className="forge__glow" data-forge-glow />
        <canvas className="forge__canvas" id="forgeCanvas" />
        <svg className="forge__fallback" viewBox="0 0 220 260" aria-hidden="true">
          <path
            d="M110 34c-30 0-52 22-52 50 0 15 7 27 18 35-25 9-42 33-42 62 0 8 6 15 14 15h124c8 0 14-7 14-15 0-29-17-53-42-62 11-8 18-20 18-35 0-28-22-50-52-50z"
            fill="none"
            stroke="rgba(253,214,48,0.28)"
            strokeWidth={2}
          />
          <circle cx={110} cy={84} r={30} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
        </svg>

        <div className="forge__words" data-forge-words aria-hidden="true">
          {WORDS.map((w) => (
            <span className="fword" data-dir={w.dir} key={w.dir}>
              {w.text}
            </span>
          ))}
        </div>

        <div className="forge__cap">
          <span className="forge__eyebrow">
            <i />
            The Warehouse Ethos
          </span>
          <p className="forge__line" data-forge-line>
            Forged on the floor.
          </p>
        </div>
        <div className="forge__scrollhint" data-forge-hint>
          <span>Keep scrolling</span>
        </div>
      </div>
    </section>
  );
}
