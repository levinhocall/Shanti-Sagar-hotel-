import { Plus } from '@phosphor-icons/react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export function DiningFacilities() {
  return (
    <section className="dining-notes" aria-labelledby="dining-heading">
      <div className="shell dining-notes-inner">
        <h2 id="dining-heading" className="hospitality-heading">Before you dine</h2>
        <div className="dining-questions">
          <details>
            <summary>What cuisines are listed?<Plus aria-hidden size={20} /></summary>
            <p>The public menu includes South Indian, North Indian, Indo-Chinese and biryani selections. <a href={RESTAURANT_INFO.zomato + '/menu'} target="_blank" rel="noreferrer">View the listed menu</a>.</p>
          </details>
          <details>
            <summary>Can I enquire about seating or dietary needs?<Plus aria-hidden size={20} /></summary>
            <p>For group seating, accessibility, ingredients or allergy questions, <a href={`tel:${RESTAURANT_INFO.phone}`}>call the restaurant</a> before your visit.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
