import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { MagnifyingGlassPlus } from '@phosphor-icons/react';
import { MENU_ITEMS, RESTAURANT_INFO } from '../data/restaurantData';
import type { Panel } from '../hooks/use-explorer';
import { FoodImage } from './FoodImage';
import '../styles/food-explorer.css';

const categories = ['All', ...new Set(MENU_ITEMS.map(dish => dish.category))];
type Props = { open: (panel: Panel, trigger: HTMLElement) => void };

export function FoodExplorer({ open }: Props) {
  const [category, setCategory] = useState('All');
  const [selection, setSelection] = useState('masala-dosa');
  const dishes = MENU_ITEMS.filter(dish => category === 'All' || dish.category === category);
  const featured = dishes.find(dish => dish.id === selection) ?? dishes[0];

  function filter(next: string) {
    setCategory(next);
    if (next !== 'All' && featured.category !== next) {
      const first = MENU_ITEMS.find(dish => dish.category === next);
      if (first) setSelection(first.id);
    }
  }

  function navigateDishes(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = (index + 1) % dishes.length; break;
      case 'ArrowLeft':
      case 'ArrowUp': next = (index + dishes.length - 1) % dishes.length; break;
      case 'Home': next = 0; break;
      case 'End': next = dishes.length - 1; break;
      default: return;
    }
    event.preventDefault();
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus();
  }

  return (
    <section id="menu" className="section menu-section menu-v5" data-selected-dish={featured.id}
      tabIndex={-1} aria-labelledby="menu-heading">
      <div className="shell">
        <header className="menu-intro">
          <div><p className="eyebrow">Signature dishes</p><h2 id="menu-heading">The dish <em>collection.</em></h2></div>
          <p id="sample-menu-note">Sample plates inspired by the restaurant’s listed cuisines. Select a dish to explore the setting and its photographic study.</p>
        </header>
        <div className="menu-categories" aria-label="Filter dishes" role="group">
          {categories.map(item => <button key={item} type="button" aria-pressed={item === category} onClick={() => filter(item)}>{item}</button>)}
        </div>
        <div className="menu-spread">
          <figure className="menu-print">
            <div className="menu-print-photo" data-immersive="menu" data-dish={featured.id}>
              <FoodImage className="menu-still" key={featured.id} src={featured.visual.large}
                srcSet={`${featured.visual.card} 480w, ${featured.visual.large} 900w`}
                sizes="(max-width: 700px) 95vw, 52vw" loading="lazy" decoding="async" alt={featured.visual.alt} />
            </div>
            <figcaption className="menu-film-caption">
              <div className="selected-dish">
                <h3>{featured.name}</h3>
                <p>{featured.subtitle}</p>
              </div>
              <div className="menu-study-actions">
                <button type="button" aria-haspopup="dialog" className="dish-details-link"
                  onClick={event => open({ kind: 'dish', id: featured.id }, event.currentTarget)}>
                  <MagnifyingGlassPlus size={19} aria-hidden /> View dish details
                </button>
                <a href={RESTAURANT_INFO.orderUrl} target="_blank" rel="noreferrer">Current menu on Zomato</a>
              </div>
            </figcaption>
          </figure>
          <div className="dish-grid menu-index" role="group" aria-label="Select a dish">
            {dishes.map((dish, index) => <button type="button" key={dish.id}
              className="dish menu-entry" data-puppet-target="dish" data-dish-id={dish.id} data-dish-category={dish.category}
              aria-pressed={featured.id === dish.id}
              onPointerEnter={event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') setSelection(dish.id); }}
              onFocus={() => setSelection(dish.id)} onClick={() => setSelection(dish.id)}
              onKeyDown={event => navigateDishes(event, index)}>
              <span className="dish-image menu-thumb">
                <FoodImage src={dish.visual.card} loading="lazy" decoding="async" alt="" />
              </span>
              <span className="entry-type"><small>{dish.category}</small><span>{dish.name}</span></span>
              <span className="dish-selection-mark" aria-hidden="true" />
            </button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
