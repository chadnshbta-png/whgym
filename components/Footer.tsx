import BackToTop from "./BackToTop";

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer__top container">
        <div className="footer__brand">
          <p className="footer__statement split" data-split="words" data-reveal>
            Passion is at the heart of everything we do.
          </p>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <h4>Explore</h4>
            <a href="#story">Our Story</a>
            <a href="#training">Personal Training</a>
            <a href="#classes">Classes</a>
            <a href="#locations">Locations</a>
          </div>
          <div className="footer__col">
            <h4>Discover</h4>
            <a href="https://whgym.com/products">Shop</a>
            <a href="https://whgym.com/gift-vouchers">Gift Vouchers</a>
            <a href="https://whgym.com/join">Membership</a>
            <a href="mailto:info@whgym.com">Contact</a>
          </div>
          <div className="footer__col">
            <h4>Reach us</h4>
            <a href="mailto:info@whgym.com">info@whgym.com</a>
            <a href="tel:+97143232323">+971 4 323 2323</a>
            <span>Dubai · Abu Dhabi, UAE</span>
          </div>
        </div>
      </div>

      <div className="footer__wordmark" aria-hidden="true">
        <span className="split" data-split="chars" data-reveal>
          WAREHOUSE
        </span>
      </div>

      <div className="footer__bottom container">
        <span>
          © <span id="year" /> Warehouse Gym. All rights reserved.
        </span>
        <span className="footer__made">One Membership · Multiple Experiences</span>
        <BackToTop />
      </div>
    </footer>
  );
}
