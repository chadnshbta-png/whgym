import Image from "next/image";

/**
 * The Warehouse shop, reimagined as a scroll-driven gallery of limited
 * "Floor Collection" editions — one luxury object presented at a time.
 */
const EDITIONS = [
  {
    no: "01",
    of: "50",
    img: "/images/143.webp",
    name: "Cathedral",
    detail: "DIFC · Archival pigment · 70 × 100 cm",
    price: "1,200",
  },
  {
    no: "02",
    of: "50",
    img: "/images/164.webp",
    name: "The Rig",
    detail: "Dubai Science Park · Archival pigment · 70 × 100 cm",
    price: "1,400",
  },
  {
    no: "03",
    of: "75",
    img: "/images/168.webp",
    name: "Sanctuary",
    detail: "Jumeirah Park · Archival pigment · 60 × 90 cm",
    price: "980",
  },
  {
    no: "04",
    of: "50",
    img: "/images/99.webp",
    name: "Endurance",
    detail: "Al Quoz · Silver-halide print · 70 × 100 cm",
    price: "1,100",
  },
];

export default function Shop() {
  return (
    <section
      className="gallery"
      id="shop"
      data-gallery
      data-gallery-vh="128"
      aria-label="The Warehouse shop — The Floor Collection"
    >
      <div className="gallery__stage">
        <div className="gallery__grain" />
        <span className="gallery__ghost" data-gallery-ghost aria-hidden="true">
          01
        </span>

        <header className="gallery__head">
          <span className="eyebrow eyebrow--gold">The Floor Collection</span>
          <span className="gallery__counter">
            <b data-gallery-idx>01</b>
            <i>/</i>
            <span data-gallery-tot>04</span>
          </span>
        </header>

        <div className="gallery__viewport">
          {EDITIONS.map((e, i) => (
            <article className="gallery__item" data-item key={i}>
              <div className="gallery__object" data-object>
                <div className="gallery__frame">
                  <Image
                    src={e.img}
                    alt={e.name}
                    fill
                    sizes="(max-width: 900px) 70vw, 32vw"
                    style={{ objectFit: "cover" }}
                  />
                  <span className="gallery__sheen" data-sheen />
                </div>
              </div>

              <div className="gallery__meta" data-meta>
                <span className="gallery__edition">
                  Edition {e.no} · of {e.of}
                </span>
                <h3 className="gallery__name">{e.name}</h3>
                <p className="gallery__detail">{e.detail}</p>
                <div className="gallery__buy">
                  <span className="gallery__price">AED {e.price}</span>
                  <a
                    href="https://whgym.com/products"
                    className="link-underline"
                    data-magnetic
                    data-cursor="View"
                  >
                    Acquire →
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="gallery__foot">
          <span className="gallery__note">Signed · Limited · Printed on the floor</span>
          <div className="gallery__progress">
            <i data-gallery-bar />
          </div>
        </div>
      </div>
    </section>
  );
}
