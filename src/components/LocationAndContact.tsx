import { MapPin, Phone, NavigationArrow } from '@phosphor-icons/react';
import { DIRECTIONS, MAP_SEARCH, RESTAURANT_INFO } from '../data/restaurantData';

export function LocationAndContact() {
  return (
    <section id="location" className="hospitality-visit" tabIndex={-1} aria-labelledby="visit-heading">
      <div className="shell visit-spread">
        <div className="visit-letter">
          <p className="hospitality-kicker">Visit &amp; contact</p>
          <h2 id="visit-heading" className="hospitality-heading">Meet us in <em>Ulhasnagar.</em></h2>
          <address>{RESTAURANT_INFO.address}</address>
          <div className="hospitality-actions">
            <a className="visit-directions" href={DIRECTIONS} data-puppet-target="visit" target="_blank" rel="noreferrer"><NavigationArrow size={18} aria-hidden /> Get directions</a>
            <a className="visit-call" href={`tel:${RESTAURANT_INFO.phone}`}><Phone size={17} aria-hidden /> Call {RESTAURANT_INFO.phoneLabel}</a>
          </div>
          <div className="hospitality-listings">
            <a href={RESTAURANT_INFO.district} target="_blank" rel="noreferrer">Check hours on District</a>
            <a href={RESTAURANT_INFO.orderUrl} target="_blank" rel="noreferrer">Order on Zomato</a>
          </div>
          <a className="hospitality-phone-source" href={RESTAURANT_INFO.phoneSource} target="_blank" rel="noreferrer">Public landline listing</a>
        </div>
        <div className="visit-map-paper">
          <div className="visit-address-card">
            <div className="visit-stamp" aria-hidden="true"><MapPin size={31} weight="thin" /></div>
            <p className="visit-card-name">{RESTAURANT_INFO.name}</p>
            <p>Camp Road · Ulhasnagar</p>
            <a href={MAP_SEARCH} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </div>
        </div>
      </div>
    </section>
  );
}
