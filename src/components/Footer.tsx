import { BookOpen, NavigationArrow, Phone, ShoppingBag } from '@phosphor-icons/react';
import { DIRECTIONS, RESTAURANT_INFO } from '../data/restaurantData';
import { BrandLotus } from './BrandLotus';

export function Footer() {
  return (
    <footer className="hospitality-footer">
      <div className="shell">
        <div className="footer-nameplate">
          <a className="footer-signature" href="#arrival" aria-label="Shanti Sagar Pure Veg, back to top">
            <BrandLotus /><span>Shanti Sagar <small>Pure Veg</small></span>
          </a>
          <nav aria-label="Footer navigation">
            <a href="#delivery-menu">Delivery menu</a>
            <a href="#gallery">Gallery</a>
            <a href="#location">Visit &amp; contact</a>
          </nav>
        </div>
        <div className="footer-colophon">
          <p>Pure Taste. Timeless Hospitality. Independent website concept. Food imagery is illustrative; delivery prices and business details are sourced from public listings.</p>
          <a href="/licenses/food-photography.html">Photography credits</a>
        </div>
      </div>
      <nav className="mobile-dining-actions" aria-label="Restaurant quick actions">
        <a href="#delivery-menu"><BookOpen size={19} aria-hidden />Menu</a>
        <a href={`tel:${RESTAURANT_INFO.phone}`}><Phone size={19} aria-hidden />Call</a>
        <a href={DIRECTIONS} target="_blank" rel="noreferrer"><NavigationArrow size={19} aria-hidden />Directions</a>
        <a href={RESTAURANT_INFO.orderUrl} target="_blank" rel="noreferrer"><ShoppingBag size={19} aria-hidden />Order</a>
      </nav>
    </footer>
  );
}
