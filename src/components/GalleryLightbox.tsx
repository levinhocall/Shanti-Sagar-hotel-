import { useState } from 'react';
import { ArrowsOut } from '@phosphor-icons/react';
import { GALLERY_ITEMS } from '../data/restaurantData';
import type { Panel } from '../hooks/use-explorer';
import { FoodImage } from './FoodImage';

const filters = ['All work', 'Photography', 'Concept artwork'] as const;

export function GalleryLightbox({ open }: { open: (panel: Panel, trigger: HTMLElement, items: typeof GALLERY_ITEMS) => void }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All work');
  const shown = GALLERY_ITEMS.filter(item => filter === 'All work' || (filter === 'Concept artwork' ? item.conceptOnly : !item.conceptOnly));
  return (
    <section id="gallery" className="hospitality-gallery" tabIndex={-1} aria-labelledby="gallery-heading">
      <div className="shell">
        <header className="gallery-mast">
          <div><p className="hospitality-kicker">Photo gallery</p><h2 className="hospitality-heading" id="gallery-heading">Through the <em>lens.</em></h2></div>
          <p>A collection of food photographs and concept studies. Select a frame to explore.</p>
        </header>
        <div className="gallery-edition-filters" role="group" aria-label="Filter gallery">
          {filters.map(label => <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
        </div>
        <div className="gallery-plates">
          {shown.map((item, index) => {
            const small = item.large ? item.src : item.src.replace('.webp', '-480.webp');
            const large = item.large ?? item.src.replace('.webp', '-900.webp');
            return (
              <button className="gallery-plate" key={item.id} aria-label={`Open gallery: ${item.title}${item.conceptOnly ? " · Concept art" : ""}`}
                onClick={event => open({ kind: 'gallery', id: item.id }, event.currentTarget, shown)}>
                <span className="gallery-frame">
                  <FoodImage src={small} srcSet={`${small} ${item.large ? 600 : 480}w, ${large} ${item.large ? 960 : 900}w`}
                    sizes={index === 0 ? '(max-width: 700px) 92vw, 48vw' : '(max-width: 700px) 44vw, 24vw'}
                    loading="lazy" decoding="async" alt="" />
                  <span className="gallery-expand"><ArrowsOut size={18} aria-hidden /></span>
                </span>
                <span className="gallery-caption">{item.title}{item.conceptOnly && ' '}{item.conceptOnly && <small>Concept art</small>}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
