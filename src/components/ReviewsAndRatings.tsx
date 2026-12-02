import { ChatCircleText, MapPinLine } from '@phosphor-icons/react';
import { MAP_SEARCH, RESTAURANT_INFO } from '../data/restaurantData';

export function ReviewsAndRatings() {
  return (
    <section id="reviews" className="hospitality-reviews" tabIndex={-1} aria-labelledby="review-heading">
      <div className="shell reviews-inner">
        <h2 className="hospitality-heading" id="review-heading">Guest notes</h2>
        <div className="guest-destinations">
          <a href={RESTAURANT_INFO.zomato + '/reviews'} target="_blank" rel="noreferrer"><ChatCircleText size={20} aria-hidden />Reviews on Zomato</a>
          <a href={MAP_SEARCH} target="_blank" rel="noreferrer"><MapPinLine size={20} aria-hidden />Find the listing on Google Maps</a>
        </div>
      </div>
    </section>
  );
}
