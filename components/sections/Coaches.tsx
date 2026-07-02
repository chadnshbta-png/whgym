import type { CSSProperties } from "react";

const SCENES = [
  {
    accent: "#fdd630",
    img: "/images/73.webp",
    grade:
      "radial-gradient(70% 90% at 62% 42%, rgba(253,214,48,.22), transparent 55%), linear-gradient(120deg, rgba(0,0,0,.86) 8%, rgba(0,0,0,.25) 46%, rgba(0,0,0,.72) 100%)",
  },
  {
    accent: "#5ec8ff",
    img: "/images/50.webp",
    grade:
      "radial-gradient(70% 90% at 60% 42%, rgba(94,200,255,.22), transparent 55%), linear-gradient(120deg, rgba(0,0,0,.86) 8%, rgba(0,4,12,.25) 46%, rgba(0,4,14,.74) 100%)",
  },
  {
    accent: "#ff5a4d",
    img: "/images/42.webp",
    grade:
      "radial-gradient(70% 90% at 62% 42%, rgba(255,90,77,.22), transparent 55%), linear-gradient(120deg, rgba(0,0,0,.86) 8%, rgba(14,0,0,.28) 46%, rgba(16,0,0,.74) 100%)",
  },
  {
    accent: "#3fe0a0",
    img: "/images/104.webp",
    grade:
      "radial-gradient(70% 90% at 60% 42%, rgba(63,224,160,.2), transparent 55%), linear-gradient(120deg, rgba(0,0,0,.86) 8%, rgba(0,12,8,.28) 46%, rgba(0,14,9,.74) 100%)",
  },
];

const COACHES = [
  {
    ghost: "01",
    role: "Coaching · Strength",
    name: "The Strength Coach",
    spec: "Barbells · Platforms · Powerlifting",
    line: "Build the base everything else stands on. Heavy, precise, relentless.",
  },
  {
    ghost: "02",
    role: "Coaching · Conditioning",
    name: "The Conditioning Coach",
    spec: "Rowing · Intervals · Engine",
    line: "Find another gear. We build engines that refuse to quit.",
  },
  {
    ghost: "03",
    role: "Coaching · Hyrox",
    name: "The Hyrox Coach",
    spec: "Functional · Competition · Grit",
    line: "Train for the arena. Sled, row, run, repeat — until it's instinct.",
  },
  {
    ghost: "04",
    role: "Coaching · Recovery",
    name: "The Recovery Coach",
    spec: "Mobility · Ice · Longevity",
    line: "Come back stronger. Move well, recover with intent, last for decades.",
  },
];

export default function Coaches() {
  return (
    <section className="coaches" id="training" data-coaches data-coach-vh="102" aria-label="Coaching">
      <div className="coaches__stage" data-coach-stage>
        <div className="coaches__reel" data-coach-bg>
          {SCENES.map((s, i) => (
            <div
              className="coach-scene"
              data-coach={i}
              key={i}
              style={{ ["--accent"]: s.accent } as CSSProperties}
            >
              <span
                className="coach-scene__img"
                data-coach-img
                style={{ backgroundImage: `url('${s.img}')` }}
              />
              <span className="coach-scene__grade" style={{ background: s.grade }} />
            </div>
          ))}
        </div>
        <div className="coaches__grain" />
        <div className="coaches__bar coaches__bar--top" />
        <div className="coaches__bar coaches__bar--bottom" />
        <div className="coaches__cut" data-coach-cut />

        <div className="coaches__content" data-coach-content>
          {COACHES.map((c, i) => (
            <article className="coach2" data-coach={i} key={i}>
              <span className="coach2__ghost">{c.ghost}</span>
              <div className="coach2__body">
                <span className="coach2__role">
                  <i />
                  {c.role}
                </span>
                <h3 className="coach2__name split" data-split="chars">
                  {c.name}
                </h3>
                <p className="coach2__spec">{c.spec}</p>
                <p className="coach2__line">{c.line}</p>
              </div>
            </article>
          ))}
        </div>

        <nav className="coaches__nav" data-coach-nav aria-hidden="true" />

        <div className="coaches__foot">
          <span className="coaches__reelno">
            <b data-coach-idx>01</b>
            <i>/</i>
            <span data-coach-tot>04</span>
          </span>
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
