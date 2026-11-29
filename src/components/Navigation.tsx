import { useEffect, useRef, useState } from 'react';
import { MapPin } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { BrandLotus } from './BrandLotus';

const links = [
  ['The menu', 'menu'], ['The experience', 'experience'], ['Our story', 'story'], ['Gallery', 'gallery'],
] as const;
const fullNavigation = [
  ['Menu', 'menu'], ['The art of the plate', 'food-stories'], ['The experience', 'experience'],
  ['Our story', 'story'], ['Gallery', 'gallery'], ['Reviews', 'reviews'], ['Visit restaurant', 'location'],
] as const;

export function Navigation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (visible) setCurrent(visible.target.id);
    }, { rootMargin: '-16% 0px -66% 0px' });
    ['home', ...fullNavigation.map(([, id]) => id)].forEach(id => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktop = matchMedia('(min-width: 1000px)');
    const closeOnDesktop = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return <header className="cover-masthead">
    <div className="cover-navigation">
      <a className="cover-brand" href="#home" aria-label="Shanti Sagar Pure Veg, home">
        <BrandLotus /><span>Shanti Sagar<small>Pure Veg</small></span>
      </a>
      <nav className="cover-desktop-links" aria-label="Main navigation" data-mascot-reaction="curious">
        {links.map(([label,id]) => <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>{label}</a>)}
      </nav>
      <div className="cover-nav-actions">
        <a className="cover-nav-visit" href="#location" data-mascot-reaction="approval"><MapPin size={16} aria-hidden /><span>Visit us</span></a>
        <button className="cover-menu-toggle" aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-menu"
          onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
          <span className="menu-glyph" aria-hidden><i /><i /></span>
        </button>
      </div>
    </div>
    <dialog id="mobile-menu" className="menu-dialog cover-menu" ref={dialog} aria-label="Navigation menu" onClose={() => setOpen(false)}>
      <div className="menu-dialog-head">
        <span className="cover-brand"><BrandLotus /><span>Shanti Sagar<small>Pure Veg</small></span></span>
        <button autoFocus className="icon-button" aria-label="Close navigation" onClick={() => dialog.current?.close()}><span className="menu-glyph close-glyph" aria-hidden><i /><i /></span></button>
      </div>
      {open && <nav aria-label="Mobile navigation">
        {fullNavigation.map(([label,id], index) => <motion.a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}
          initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : .22, delay: reduced ? 0 : index * .025 }}
          onClick={() => { dialog.current?.close(); document.getElementById(id)?.focus({ preventScroll: true }); }}>
          {label}
        </motion.a>)}
      </nav>}
    </dialog>
  </header>;
}
