import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Cube, ForkKnife, MapPin } from '@phosphor-icons/react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRenderQuality } from '../hooks/use-render-quality';
import { FoodImage } from './FoodImage';
import '../styles/cover.css';

type ReliefComponent = typeof import('./ThaliRelief').default;
const imageAlt = 'Illustrative vegetarian thali with rice, naan and curries in brass bowls';

export function CinematicHero() {
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const quality = useRenderQuality();
  const [photo,setPhoto] = useState<HTMLImageElement>();
  const [depth,setDepth] = useState(false);
  const [ThaliRelief,setRelief] = useState<ReliefComponent>();
  const [source,setSource] = useState('');
  const [ready,setReady] = useState(false);
  const [failed,setFailed] = useState(false);
  const [inView,setInView] = useState(true);
  const rich = quality === 'high' || quality === 'balanced';
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start','end start'] });
  const x = useMotionValue(0), y = useMotionValue(0);
  const pointerX = useSpring(x,{ stiffness: 95, damping: 24 });
  const plateX = useTransform(pointerX, [-1,1],[-5,5]);
  const plateY = useTransform(scrollYProgress,[0,1],[0,28]);
  const cameraScale = useTransform(scrollYProgress,[0,1],[1,1.055]);
  const onReady = useCallback(() => setReady(true),[]);
  const onFailure = useCallback(() => { setDepth(false); setReady(false); setFailed(true); },[]);

  useEffect(() => {
    if (!hero.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!depth || !rich || reduced || ThaliRelief) return;
    let current = true;
    void import('./ThaliRelief').then(module => {
      if (current) setRelief(() => module.default);
    }).catch(() => { if (current) onFailure(); });
    return () => { current = false; };
  }, [depth, rich, reduced, ThaliRelief, onFailure]);

  const toggleDepth = () => {
    if (depth) { setDepth(false); setReady(false); return; }
    const img = stage.current?.querySelector('img');
    if (!img?.complete || !img.naturalWidth) return;
    setPhoto(img); setFailed(false); setDepth(true);
  };

  return <section ref={hero} className="dining-cover" id="home" aria-labelledby="hero-heading"
    data-visible={inView} data-quality={quality}
    onPointerMove={event => {
      if (reduced || !rich || event.pointerType !== 'mouse') return;
      const rect=event.currentTarget.getBoundingClientRect();
      x.set(2*(event.clientX-rect.left)/rect.width-1);
      y.set(2*(event.clientY-rect.top)/rect.height-1);
    }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>
    <figure className="cover-plate" ref={stage}>
      <motion.div className="cover-camera" style={reduced || !rich ? undefined : { x:plateX, y:plateY,scale:cameraScale }}>
        <div className="cover-camera-arrival">
          <FoodImage className="cover-photograph" src="/images/v5/thali-cover-1280.webp"
            source={{ media:'(max-width: 700px)',srcSet:'/images/v5/thali-mobile-480.webp 480w, /images/v5/thali-mobile-800.webp 800w',sizes:'100vw' }}
            srcSet="/images/v5/thali-cover-800.webp 800w, /images/v5/thali-cover-1280.webp 1280w, /images/v5/thali-cover-1536.webp 1536w" sizes="76vw"
            onLoad={event => setSource(event.currentTarget.currentSrc)} width={1536} height={1024} alt={imageAlt} fetchPriority="high" />
          {depth && rich && !reduced && photo && ThaliRelief &&
            <ThaliRelief key={source} photo={photo} quality={quality} horizontal={x} vertical={y} scroll={scrollYProgress} onReady={onReady} onFailure={onFailure} />}
        </div>
      </motion.div>
      <div className="cover-vignette" aria-hidden="true" />
      {rich && !reduced && <div className="cover-steam" aria-hidden="true"><i/><i/><i/></div>}
    </figure>
    <div className="cover-layout">
      <div className="cover-copy hero-copy">
        <div className="cover-kicker"><span aria-hidden="true"/>Pure vegetarian kitchen</div>
        <h1 id="hero-heading">The art of<br /> <em>Indian dining.</em></h1>
        <p className="cover-intro">South Indian favourites and North Indian comfort, brought together at a vegetarian table in Ulhasnagar.</p>
        <div className="cover-actions">
          <a className="cover-primary" href="#menu"><ForkKnife size={17} aria-hidden />Explore Menu</a>
          <a className="cover-secondary" href="#location" data-mascot-reaction="approval"><MapPin size={17} aria-hidden />Visit Restaurant</a>
        </div>
      </div>
      <div className="cover-colophon">
        <a className="cover-scroll" href="#food-stories"><span><ArrowDown size={15} weight="light" aria-hidden /></span>Scroll to discover</a>
        <div className="cover-caption">
          <span className="cover-dish-name">Vegetarian thali <small>Concept imagery</small></span>
          {rich && !reduced && <button className="cover-depth" type="button" aria-label={depth ? 'Return to thali photograph' : 'Explore thali photographic depth'}
            title={depth ? 'Return to photograph' : 'View photographic relief in 3D'} aria-pressed={depth} onClick={toggleDepth}><Cube size={19} weight="light" aria-hidden /></button>}
          <span className="sr-only" aria-live="polite">{failed ? 'Depth view unavailable. Photograph shown. You can retry.' : depth && rich && !reduced ? ready ? 'Photographic relief active.' : 'Loading photographic relief.' : ''}</span>
        </div>
      </div>
    </div>
  </section>;
}
