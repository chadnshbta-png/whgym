import Image from "next/image";
import type { CSSProperties } from "react";

const COACHES = [
  {
    no: "01",
    accent: "#fdd630",
    img: "/images/73.webp",
    role: "Coaching · Strength",
    name: "The Strength Coach",
    spec: "Barbells · Platforms · Powerlifting",
    line: "Build the base everything else stands on. Heavy, precise, relentless.",
  },
  {
    no: "02",
    accent: "#5ec8ff",
    img: "/images/50.webp",
    role: "Coaching · Conditioning",
    name: "The Conditioning Coach",
    spec: "Rowing · Intervals · Engine",
    line: "Find another gear. We build engines that refuse to quit.",
  },
  {
    no: "03",
    accent: "#ff5a4d",
    img: "/images/42.webp",
    role: "Coaching · Hyrox",
    name: "The Hyrox Coach",
    spec: "Functional · Competition · Grit",
    line: "Train for the arena. Sled, row, run, repeat — until it's instinct.",
  },
  {
    no: "04",
    accent: "#3fe0a0",
    img: "/images/104.webp",
    role: "Coaching · Recovery",
    name: "The Recovery Coach",
    spec: "Mobility · Ice · Longevity",
    line: "Come back stronger. Move well, recover with intent, last for decades.",
  },
];

export default function Coaches() {
  return (
    <section className="coaches" id="training" data-coaches data-coach-vh="134" aria-label="Coaching">
      <div className="coaches__stage" data-coach-stage>
        <div className="coaches__bg" data-coach-bg />
        <div className="coaches__glow" data-coach-glow />
        <div className="coaches__vign" />
        <div className="coaches__grain" />

        <header className="coaches__head">
          <span className="eyebrow eyebrow--gold">The Coaches</span>
          <span className="coaches__counter">
            <b data-coach-idx>01</b>
            <i>/</i>
            <span data-coach-tot>04</span>
          </span>
        </header>

        <div className="coaches__space">
          {COACHES.map((c, i) => (
            <article className="float" data-coach={i} key={i} style={{ ["--accent"]: c.accent } as CSSProperties}>
              <span className="float__ghost" data-coach-ghost aria-hidden="true">
                {c.no}
              </span>

              <div className="float__type" data-coach-type>
                <span className="float__role">
                  <i />
                  {c.role}
                </span>
                <h3 className="float__name">{c.name}</h3>
                <p className="float__spec">{c.spec}</p>
                <p className="float__line">{c.line}</p>
              </div>

              <div className="float__portrait" data-coach-portrait>
                <div className="float__frame" data-coach-frame>
                  <Image
                    src={c.img}
                    alt={c.name}
                    fill
                    sizes="(max-width: 1080px) 70vw, 34vw"
                    style={{ objectFit: "cover" }}
                  />
                  <span className="float__grade" />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="coaches__foot">
          <div className="coaches__progress">
            <i data-coach-bar />
          </div>
          <a
            href="https://whgym.com/personal-training"
            className="btn btn--solid coaches__cta"
            data-magnetic
          >
            <span className="btn__label">Start coaching</span>
            <span className="btn__label btn__label--hover">Start coaching</span>
          </a>
        </div>
      </div>
    </section>
  );
}
