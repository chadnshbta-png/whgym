import type { CSSProperties } from "react";

const LAYERS = [
  {
    img: "/images/73.webp",
    grade:
      "radial-gradient(120% 90% at 50% 60%, rgba(253,214,48,.12), transparent 55%), linear-gradient(180deg, rgba(0,0,0,.55), rgba(15,10,0,.82))",
  },
  {
    video: {
      poster: "/images/50.webp",
      src: "/videos/Use_the_attached_image_as_Fram (2).mp4",
    },
    grade:
      "radial-gradient(120% 90% at 50% 55%, rgba(70,150,255,.16), transparent 55%), linear-gradient(180deg, rgba(0,0,0,.5), rgba(2,6,16,.82))",
  },
  {
    img: "/images/104.webp",
    grade:
      "radial-gradient(120% 90% at 50% 55%, rgba(0,204,120,.14), transparent 55%), linear-gradient(180deg, rgba(0,0,0,.5), rgba(0,12,8,.84))",
  },
  {
    img: "/images/45.webp",
    grade:
      "radial-gradient(120% 90% at 50% 55%, rgba(255,140,60,.16), transparent 55%), linear-gradient(180deg, rgba(0,0,0,.5), rgba(16,6,0,.84))",
  },
];

const KLASSES = [
  {
    eyebrow: "Our Classes — Strength",
    title: "Strength",
    line: "Barbells, racks and platforms. Build real, transferable power on a floor made for it.",
    href: "https://whgym.com/classes/strength",
  },
  {
    eyebrow: "Our Classes — Cardio",
    title: "Cardio",
    line: "Engines are built here. Rowers, bikes, runs and conditioning that never quits.",
    href: "https://whgym.com/classes/cardio",
  },
  {
    eyebrow: "Our Classes — Mobility",
    title: "Mobility",
    line: "Move better, recover faster. Yoga, pilates and stretch to keep you in the game.",
    href: "https://whgym.com/classes/mobility",
  },
  {
    eyebrow: "Our Classes — Kids",
    title: "Kids",
    line: "The next generation of the Warehouse community — moving, playing, growing strong.",
    href: "https://whgym.com/classes/kids",
  },
];

export default function Classes() {
  return (
    <section className="cine cine--classes" id="classes" data-cine data-scene-vh="96" aria-label="Our classes">
      <div className="cine__stage" data-cine-tilt>
        <div className="cine__bg" data-cine-bg>
          {LAYERS.map((l, i) => (
            <div
              className={"cine__layer" + (l.video ? " cine__layer--video" : "")}
              data-scene={i}
              key={i}
              style={
                {
                  ...(l.img ? { backgroundImage: `url('${l.img}')` } : {}),
                  ["--grade"]: l.grade,
                } as CSSProperties
              }
            >
              {l.video && (
                <video data-cine-video muted playsInline loop preload="none" poster={l.video.poster}>
                  <source src={l.video.src} type="video/mp4" />
                </video>
              )}
            </div>
          ))}
        </div>
        <div className="cine__vignette" />
        <div className="cine__grain" />

        <div className="cine__content cine__content--classes" data-cine-parallax>
          {KLASSES.map((k, i) => (
            <article className="cine-scene klass" data-scene={i} key={i}>
              <p className="klass__eyebrow">{k.eyebrow}</p>
              <h2 className="klass__title split" data-split="chars">
                {k.title}
              </h2>
              <p className="klass__line">{k.line}</p>
              <a href={k.href} className="link-underline" data-magnetic data-cursor="Enter">
                Explore →
              </a>
            </article>
          ))}
        </div>

        <div className="cine__hud">
          <div className="cine__count">
            <span className="cine__idx" data-cine-idx>
              01
            </span>
            <span className="cine__sep">/</span>
            <span className="cine__tot" data-cine-tot>
              04
            </span>
          </div>
          <div className="cine__bar">
            <i data-cine-bar />
          </div>
        </div>
        <div className="cine__dots" data-cine-dots />
      </div>
    </section>
  );
}
