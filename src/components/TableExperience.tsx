import { FoodImage } from './FoodImage';
import '../styles/dining-table.css';

export function TableExperience() {
  return (
    <section id="experience" className="dining-scene" tabIndex={-1} aria-labelledby="table-heading">
      <div className="shell">
        <header className="dining-scene-heading">
          <div><p className="eyebrow">The dining room</p><h2 id="table-heading">A seat at the <em>table.</em></h2></div>
          <p>Warm light falls across the copper bowls. Rice, dal and paneer sit within reach of the next place setting.</p>
        </header>
        <figure className="dining-scene-figure">
          <div data-immersive="dining" className="dining-photo-stage">
            <FoodImage className="dining-still" src="/images/v5/dining-table-960.webp"
              srcSet="/images/v5/dining-table-600.webp 600w, /images/v5/dining-table-960.webp 960w, /images/v5/dining-table-1440.webp 1440w"
              sizes="(max-width: 700px) 100vw, (max-width: 1400px) 92vw, 1280px"
              width={1440} height={960} loading="lazy" decoding="async"
              alt="Concept table setting with dal, rice and paneer in hammered copper bowls" />
          </div>
          <figcaption><span>Concept dining environment</span><a href="#location">Visit the restaurant</a></figcaption>
        </figure>
      </div>
    </section>
  );
}
