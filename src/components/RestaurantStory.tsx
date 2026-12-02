import { motion, useReducedMotion } from 'motion/react';
import { FoodImage } from './FoodImage';
import '../styles/hospitality.css';

export function RestaurantStory() {
  const reduced = useReducedMotion();
  return (
    <section id="story" className="hospitality-story" tabIndex={-1} aria-labelledby="story-heading">
      <div className="shell story-spread">
        <figure className="story-detail">
          <FoodImage
            src="/images/editorial/vegetarian-thali-900.webp"
            srcSet="/images/editorial/vegetarian-thali-480.webp 480w, /images/editorial/vegetarian-thali-900.webp 900w"
            sizes="(max-width: 700px) 85vw, 40vw"
            alt="A silver thali set with rice and small bowls on a red tablecloth"
            loading="lazy" decoding="async" width={900} height={900}
          />
          <figcaption>Vegetarian thali <span>Photo by PrashuKalyan</span></figcaption>
        </figure>
        <div className="story-writing">
          <p className="hospitality-kicker">At the Indian table</p>
          <motion.h2 id="story-heading" className="story-tagline hospitality-heading"
            initial={reduced ? false : 'waiting'} whileInView="visible"
            viewport={{ once: true, amount: .4 }}>
            <span className="story-line"><motion.span variants={{ waiting: { opacity: .7 }, visible: { opacity: 1 } }}>Good food brings</motion.span></span>{' '}
            <span className="story-line"><motion.span variants={{ waiting: { opacity: .7 }, visible: { opacity: 1, transition: { delay: .1 } } }}>everyone to</motion.span></span>{' '}
            <em>the table.</em>
          </motion.h2>
          <p>In a thali, every little bowl has a part to play. Break off a piece of bread, try a spoonful of dal, then return to the rice. The pleasure is in finding your own combinations.</p>
        </div>
      </div>
    </section>
  );
}
