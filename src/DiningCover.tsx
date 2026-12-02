import { RestaurantArrival } from './arrival/RestaurantArrival';
import { Navigation } from './components/Navigation';
import { CinematicHero } from './components/CinematicHero';
import { DIRECTIONS, MENU_ITEMS, RESTAURANT_INFO as restaurant } from './data/restaurantData';

export function DiningCover() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <main id="main" tabIndex={-1}>
      <RestaurantArrival />
      <Navigation />
      <CinematicHero />
      <noscript>
        <style>{'.arrival-film__loading,.cover-desktop-links,.cover-menu-toggle,.cover-scroll{display:none!important}.static-visit{padding-block:2rem}.static-visit a{text-decoration:underline}.static-visit ul{padding:1rem 0;list-style:inside}.static-visit address{margin:1rem 0}'}</style>
        <section id="delivery-menu" className="shell static-visit">
          <span id="menu" />
          <h2>Sample vegetarian menu</h2>
          <ul>{MENU_ITEMS.map(dish => <li key={dish.id}>{dish.name}</li>)}</ul>
          <a href={restaurant.orderUrl}>See current dishes and order on Zomato</a>
        </section>
        <section id="location" className="shell static-visit">
          <h2>Visit {restaurant.name}</h2>
          <address>{restaurant.address}</address>
          <p><a href={'tel:' + restaurant.phone}>Call {restaurant.phoneLabel}</a></p>
          <p><a href={DIRECTIONS}>Get directions</a></p>
          <p>Independent website concept. Food images are illustrative.</p>
          <a href="/licenses/food-photography.html">Photography credits</a>
        </section>
      </noscript>
    </main>
  </>;
}
