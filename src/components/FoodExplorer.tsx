import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GridFour, MagnifyingGlassPlus, CirclesThree } from '@phosphor-icons/react';
import { SushiConveyorMenu } from '@/components/ui/sushi-conveyor-menu';
import type { DishTier } from '@/components/ui/sushi-conveyor-menu';
import { MENU_ITEMS } from '../data/restaurantData';
import type { Panel } from '../hooks/use-explorer';
import { FoodImage } from './FoodImage';
import { MenuHost } from './mascot/MenuHost';
import { useMascotController } from './mascot/use-mascot-controller';
import '../styles/food-explorer.css';

const plateTiers: DishTier[] = [1, 2, 3, 4, 5];
const categories = ['All', ...new Set(MENU_ITEMS.map(dish => dish.category))];
type Props = { open: (panel: Panel, trigger: HTMLElement) => void; showHost: boolean };

export function FoodExplorer({ open, showHost }: Props) {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [category, setCategory] = useState('All');
  const [view, setView] = useState<'grid' | 'conveyor'>('grid');
  const [highlight, setHighlight] = useState('masala-dosa');
  const dishes = MENU_ITEMS.filter(dish => category === 'All' || dish.category === category);
  const featured = dishes.find(dish => dish.id === highlight) ?? dishes[0];
  const cue = useMascotController(root, view, category, showHost && view === 'grid' && !reduced);

  return (
    <section ref={root} id="menu" className="section menu-section menu-v5" tabIndex={-1} aria-labelledby="menu-heading">
      <div className="shell">
        <header className="menu-intro">
          <div><p className="eyebrow">The food explorer</p><h2 id="menu-heading">The dish <em>collection.</em></h2></div>
          <p id="sample-menu-note">Explore sample dishes inspired by the restaurant’s listed cuisines. Select a plate for a closer look at the illustrative imagery.</p>
        </header>
        <div className="menu-tools">
          <div className="menu-categories" aria-label="Filter dishes" role="group">
            {categories.map(item => <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="menu-view" role="group" aria-label="Menu view">
            <button type="button" aria-label="Grid view" title="Dish index" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><GridFour size={18} aria-hidden /></button>
            <button type="button" aria-label="Conveyor view" title="Rolling table" aria-pressed={view === 'conveyor'} onClick={() => setView('conveyor')}><CirclesThree size={19} aria-hidden /></button>
          </div>
        </div>
        {view === 'conveyor' ? (
          <SushiConveyorMenu key={category} aria-describedby="sample-menu-note" heading="The rolling table"
            caption="Drag the table or select a plate."
            items={dishes.map(dish => ({
              id: dish.id, name: dish.name, image: dish.visual.card, price: '',
              tier: plateTiers[MENU_ITEMS.indexOf(dish)],
            }))}
            onSelectDish={(dish, trigger) => open({ kind: 'dish', id: dish.id }, trigger)} />
        ) : <div className="menu-spread">
          <div className="menu-feature">
            <figure className="menu-print">
              <motion.div key={featured.id} className="menu-print-photo" initial={reduced ? false : { opacity: .72 }}
                animate={{ opacity: 1 }} transition={{ duration: .25 }}>
                <FoodImage src={featured.visual.large} srcSet={`${featured.visual.card} 480w, ${featured.visual.large} 900w`}
                  sizes="(max-width: 680px) 1px, 48vw" loading="lazy" decoding="async" alt={featured.visual.alt} />
              </motion.div>
              <figcaption><span>{featured.name}</span><small>Illustrative photograph</small></figcaption>
            </figure>
            {showHost && <MenuHost cue={cue} />}
          </div>
          <div className="dish-grid menu-index" aria-label="Sample dishes">
            <AnimatePresence initial={false} mode="popLayout">
              {dishes.map(dish => <motion.button type="button" key={dish.id}
                className="dish menu-entry" data-puppet-target="dish" data-dish-id={dish.id} data-dish-category={dish.category}
                data-featured={featured.id === dish.id} data-host-highlight={cue.phase === 'PRESENTING' && cue.id === dish.id}
                aria-haspopup="dialog" aria-describedby="sample-menu-note"
                onPointerEnter={event => { if (event.pointerType === 'mouse') setHighlight(dish.id); }}
                onFocus={() => setHighlight(dish.id)}
                onClick={event => open({ kind: 'dish', id: dish.id }, event.currentTarget)}
                layout={reduced ? false : 'position'} initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
                <motion.span className="dish-image menu-thumb" layoutId={reduced ? undefined : `dish-image-${dish.id}`}>
                  <FoodImage src={dish.visual.card} loading="lazy" decoding="async" alt="" />
                </motion.span>
                <span className="entry-type"><small>{dish.category}</small><span>{dish.name}</span></span>
                <MagnifyingGlassPlus className="entry-inspect" size={21} aria-hidden />
              </motion.button>)}
            </AnimatePresence>
          </div>
        </div>}
      </div>
    </section>
  );
}
