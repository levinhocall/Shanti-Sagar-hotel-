import { MapPin, Phone, NavigationArrow } from '@phosphor-icons/react';
import { DIRECTIONS, MAP_SEARCH, RESTAURANT_INFO } from '../data/restaurantData';

export function LocationAndContact() {
  return (
    <section id="location" className="hospitality-visit" tabIndex={-1} aria-labelledby="visit-heading" itemScope itemType="https://schema.org/Restaurant">
      <div className="shell visit-spread">
        <div className="visit-letter">
          <p className="hospitality-kicker">Visit &amp; contact</p>
          <h2 id="visit-heading" className="hospitality-heading">Meet us in <em>Ulhasnagar.</em></h2>
          <meta itemProp="name" content={RESTAURANT_INFO.name} />
          <meta itemProp="servesCuisine" content="Vegetarian Indian" />
          <meta itemProp="url" content="https://shanti-sagar-hotel.meetatiwari47.workers.dev/" />
          <meta itemProp="hasMap" content={DIRECTIONS} />
          <address itemProp="address" itemScope itemType="https://schema.org/PostalAddress">
            <span itemProp="streetAddress">Maharishi Complex, Camp Road</span>, <span itemProp="addressLocality">Ulhasnagar</span>, <span itemProp="addressRegion">Maharashtra</span> <span itemProp="postalCode">421005</span>
            <meta itemProp="addressCountry" content="IN" />
          </address>
          <div className="hospitality-actions">
            <a className="visit-directions" href={DIRECTIONS} data-puppet-target="visit" target="_blank" rel="noreferrer"><NavigationArrow size={18} aria-hidden /> Get directions</a>
            <a className="visit-call" itemProp="telephone" href={`tel:${RESTAURANT_INFO.phone}`}><Phone size={17} aria-hidden /> Call {RESTAURANT_INFO.phoneLabel}</a>
          </div>
          <div className="hospitality-listings">
            <a href={RESTAURANT_INFO.district} target="_blank" rel="noreferrer">Check today’s hours on District</a>
            <a href={RESTAURANT_INFO.orderUrl} target="_blank" rel="noreferrer">Order on Zomato</a>
          </div>
          <p>Call ahead to confirm hours or ask about a table.</p>
          <a className="hospitality-phone-source" href={RESTAURANT_INFO.phoneSource} target="_blank" rel="noreferrer">Public phone listing</a>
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
