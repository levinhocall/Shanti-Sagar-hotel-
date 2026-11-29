import { BrandLotus } from './BrandLotus';

export function Footer() {
  return (
    <footer className="hospitality-footer">
      <div className="shell">
        <div className="footer-nameplate">
          <a className="footer-signature" href="#home" aria-label="Shanti Sagar Pure Veg, back to top">
            <BrandLotus /><span>Shanti Sagar <small>Pure Veg</small></span>
          </a>
          <nav aria-label="Footer navigation">
            <a href="#menu">Sample menu</a>
            <a href="#gallery">Gallery</a>
            <a href="#location">Visit &amp; contact</a>
          </nav>
        </div>
        <div className="footer-colophon">
          <p>Independent website concept. Sample dishes, stock photographs and AI concept art are illustrative. Business details come from public listings.</p>
          <a href="/licenses/food-photography.html">Photography credits</a>
        </div>
      </div>
    </footer>
  );
}
