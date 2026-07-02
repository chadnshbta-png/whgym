/* eslint-disable @next/next/no-img-element */

const AMOUNTS = ["100", "250", "500", "1000"];

export default function Voucher() {
  return (
    <section className="voucher" id="voucher" aria-label="Gift vouchers">
      <div className="voucher__glow" />
      <div className="voucher__inner">
        <div className="voucher__copy">
          <p className="eyebrow eyebrow--gold reveal" data-reveal>
            Gift Vouchers
          </p>
          <h2 className="voucher__title split" data-split="words" data-reveal>
            Give the gift of strength.
          </h2>
          <p className="voucher__lead reveal" data-reveal>
            Some gifts fade by morning. This one becomes who they are — confidence, discipline and
            belonging, in one card.
          </p>
          <div className="voucher__pick reveal" data-reveal>
            <span className="voucher__pick-label">Choose an amount</span>
            <div className="voucher__amounts" data-voucher-amounts>
              {AMOUNTS.map((a, i) => (
                <button type="button" data-amt={a} className={i === 0 ? "is-on" : undefined} key={a}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <a
            href="https://whgym.com/gift-vouchers"
            className="btn btn--solid reveal"
            data-reveal
            data-magnetic
          >
            <span className="btn__label">Buy a voucher</span>
            <span className="btn__label btn__label--hover">Buy a voucher</span>
          </a>
        </div>

        <div className="voucher__stage" data-voucher-stage>
          <div className="voucher__card" data-voucher-card>
            <span className="vcard__shine" />
            <span className="vcard__grain" />
            <div className="vcard__row vcard__row--top">
              <img src="/logo/logo (3).png" alt="" className="vcard__badge" />
              <span className="vcard__brand">
                Warehouse<em>Gym</em>
              </span>
            </div>
            <div className="vcard__row vcard__row--mid">
              <span className="vcard__kind">Gift Voucher</span>
              <span className="vcard__amount">
                <i>AED</i>
                <b data-voucher-amt>100</b>
              </span>
            </div>
            <div className="vcard__row vcard__row--bot">
              <span className="vcard__tag">It&apos;s who you become</span>
              <span className="vcard__chip" />
            </div>
          </div>
          <span className="voucher__reflection" />
        </div>
      </div>
    </section>
  );
}
