import { useState } from 'react';
import { MapPin, Phone, NavigationArrow } from '@phosphor-icons/react';
import { DIRECTIONS, MAP_QUERY, RESTAURANT_INFO } from '../data/restaurantData';

export function LocationAndContact() {
  const [showMap, setShowMap] = useState(false);
  return (
    <section id="location" className="hospitality-visit" tabIndex={-1} aria-labelledby="visit-heading">
      <div className="shell visit-spread">
        <div className="visit-letter">
          <p className="hospitality-kicker">Visit &amp; contact</p>
          <h2 id="visit-heading" className="hospitality-heading">Meet us in <em>Ulhasnagar.</em></h2>
          <address>{RESTAURANT_INFO.address}</address>
          <div className="hospitality-actions" data-mascot-reaction="approval">
            <a className="visit-directions" href={DIRECTIONS} data-puppet-target="visit" target="_blank" rel="noreferrer"><NavigationArrow size={18} aria-hidden /> Get directions</a>
            <a className="visit-call" href={`tel:${RESTAURANT_INFO.phone}`}><Phone size={17} aria-hidden /> Call {RESTAURANT_INFO.phoneLabel}</a>
          </div>
          <div className="hospitality-listings" data-mascot-reaction="approval">
            <a href={RESTAURANT_INFO.district} target="_blank" rel="noreferrer">Check hours on District</a>
            <a href={RESTAURANT_INFO.orderUrl} target="_blank" rel="noreferrer">Order on Zomato</a>
          </div>
          <a className="hospitality-phone-source" href={RESTAURANT_INFO.phoneSource} target="_blank" rel="noreferrer">Public landline listing</a>
        </div>
        <div className="visit-map-paper">
          {showMap ? <iframe title="Google Maps search for Shanti Sagar Pure Veg in Ulhasnagar"
            src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`} referrerPolicy="no-referrer" allowFullScreen /> :
            <div className="visit-address-card">
              <div className="visit-stamp" aria-hidden="true"><MapPin size={31} weight="thin" /></div>
              <p className="visit-card-name">{RESTAURANT_INFO.name}</p>
              <p>Camp Road · Ulhasnagar</p>
              <button type="button" onClick={() => setShowMap(true)}>Load Google Maps</button>
            </div>}
        </div>
      </div>
    </section>
  );
}
