const LINKS = [
  { href: "#story", i: "01", label: "Our Story" },
  { href: "#training", i: "02", label: "Personal Training" },
  { href: "#classes", i: "03", label: "Classes" },
  { href: "#locations", i: "04", label: "Locations" },
  { href: "#join", i: "05", label: "Join Today" },
];

export default function Menu() {
  return (
    <div className="menu" id="menu" aria-hidden="true">
      <div className="menu__bg" />
      <nav className="menu__nav" aria-label="Mobile">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} className="menu__link" data-i={l.i}>
            <span>{l.label}</span>
          </a>
        ))}
      </nav>
      <div className="menu__foot">
        <a href="mailto:info@whgym.com">info@whgym.com</a>
        <span>Dubai · Abu Dhabi</span>
      </div>
    </div>
  );
}
