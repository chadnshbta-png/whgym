import Image from "next/image";

export default function Shop() {
  return (
    <section className="mag" id="shop" aria-label="The Warehouse shop">
      <div className="mag__grid">
        <div className="mag__meta mag__meta--tl">
          <span>Issue 01</span>
          <span>The Floor Collection</span>
        </div>
        <div className="mag__meta mag__meta--tr">
          <span>Warehouse Gym</span>
          <span>Merch · UAE</span>
        </div>

        <span className="mag__index reveal" data-reveal>
          N°01
        </span>

        <figure className="mag__media reveal" data-reveal>
          <div className="mag__media-inner" data-parallax="0.16">
            {/* real content image → optimised via next/image (fill matches the
                original object-fit:cover styling on .mag__media-inner img) */}
            <Image
              src="/images/99.webp"
              alt="Warehouse Gym merchandise"
              fill
              sizes="(max-width: 680px) 100vw, 45vw"
              style={{ objectFit: "cover" }}
            />
          </div>
          <figcaption>Worn on the floor, every day.</figcaption>
        </figure>

        <div className="mag__lead">
          <p className="eyebrow eyebrow--gold reveal" data-reveal>
            The Shop
          </p>
          <h2 className="mag__title split" data-split="lines" data-reveal>
            Worn like
            <br />
            you earned it.
          </h2>
        </div>

        <div className="mag__col">
          <p className="mag__drop reveal" data-reveal>
            <span>M</span>erch born on the floor, from the people who live it. Strength, grit and pride
            — the same things that built this place, stitched into everything we make.
          </p>
          <a href="https://whgym.com/products" className="link-underline" data-magnetic>
            Enter the shop →
          </a>
        </div>

        <div className="mag__tags reveal" data-reveal>
          <span>Strength</span>
          <span>Grit</span>
          <span>Pride</span>
        </div>
      </div>
    </section>
  );
}
