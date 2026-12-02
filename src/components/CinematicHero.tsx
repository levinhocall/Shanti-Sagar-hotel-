import { ArrowDown, ForkKnife, MapPin } from '@phosphor-icons/react';
import { FoodImage } from './FoodImage';
import '../styles/cover.css';

const imageAlt = 'Illustrative vegetarian thali with rice, naan and curries in brass bowls';

export function CinematicHero() {
  return <section className="dining-cover" id="home" aria-labelledby="hero-heading">
    <div className="cover-shot">
      <figure className="cover-plate" data-immersive="hero" aria-label="A cinematic vegetarian thali in brass tableware">
        <div className="cover-camera">
          <div className="cover-camera-arrival">
            <FoodImage className="cover-photograph" src="/images/v5/thali-cover-1280.webp"
              source={{ media: '(max-width: 700px)', srcSet: '/images/v5/thali-mobile-480.webp 480w, /images/v5/thali-mobile-800.webp 800w', sizes: '100vw' }}
              srcSet="/images/v5/thali-cover-800.webp 800w, /images/v5/thali-cover-1280.webp 1280w, /images/v5/thali-cover-1536.webp 1536w"
              sizes="76vw" width={1536} height={1024} alt={imageAlt} loading="lazy" />
          </div>
        </div>
        <div className="cover-vignette" aria-hidden="true" />
      </figure>
      <div className="cover-layout">
        <div className="cover-copy hero-copy">
          <div className="cover-kicker"><span aria-hidden="true"/>Pure vegetarian kitchen</div>
          <h2 id="hero-heading">The art of<br /> <em>Indian dining.</em></h2>
          <p className="cover-intro">South Indian favourites and North Indian comfort, brought together at a vegetarian table in Ulhasnagar.</p>
          <div className="cover-actions">
            <a className="cover-primary" href="#menu"><ForkKnife size={17} aria-hidden />Explore the dishes</a>
            <a className="cover-secondary" href="#location"><MapPin size={17} aria-hidden />Visit Restaurant</a>
          </div>
        </div>
        <div className="cover-colophon">
          <a className="cover-scroll" href="#food-stories"><span><ArrowDown size={15} weight="light" aria-hidden /></span>Scroll to discover</a>
          <div className="cover-caption">
            <span className="cover-dish-name">Vegetarian thali <small>Concept imagery</small></span>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
