export default function Join() {
  return (
    <section className="join" id="join">
      <video
        className="join__video"
        autoPlay
        muted
        playsInline
        loop
        poster="/images/73.webp"
      >
        <source src="/videos/Use_the_first_attached_image_a.mp4" type="video/mp4" />
      </video>
      <div className="join__overlay" />
      <div className="join__inner">
        <p className="eyebrow eyebrow--gold reveal" data-reveal>
          It&apos;s who you become
        </p>
        <h2 className="join__title split" data-split="chars" data-reveal>
          Join
          <br />
          today
        </h2>
        <p className="join__sub reveal" data-reveal>
          One membership. Multiple experiences. Your floor is waiting.
        </p>
        <a
          href="https://whgym.com/join"
          className="btn btn--big reveal"
          data-reveal
          data-magnetic
          data-cursor="Join"
        >
          <span className="btn__label">Get started</span>
          <span className="btn__label btn__label--hover">Get started</span>
        </a>
      </div>
    </section>
  );
}
