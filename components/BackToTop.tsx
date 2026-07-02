"use client";

export default function BackToTop() {
  return (
    <button
      className="footer__totop"
      data-magnetic
      data-cursor="Up"
      onClick={() => window.scrollTo({ top: 0 })}
    >
      Back to top ↑
    </button>
  );
}
