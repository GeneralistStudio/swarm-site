'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MENU_LINKS, LEGAL_LINKS } from '../../content/site';
import ComingSoon from '../ui/ComingSoon';
import './SiteNav.css';
import { asset } from '../../content/asset';

// The menu, fixed at the top centre: the wordmark and a hamburger, with the
// links expanding out of the bottom of the card. Looks: SiteNav.css.
export default function SiteNav() {
  const path = usePathname().replace(/(.)\/$/, '$1'); // '/company/' (Pages) is '/company'
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Escape closes it
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const link = ({ label, path: to, soon }, i) => (
    <li key={label} style={{ '--i': i }}>
      {soon ? (
        <ComingSoon>{label}</ComingSoon>
      ) : (
        <Link href={to} aria-current={to === path ? 'page' : undefined} onClick={close}>
          {label}
        </Link>
      )}
    </li>
  );

  return (
    <header className="site-nav" data-open={open}>
      {/* the page behind blurs while the menu is open; clicking it closes */}
      <div className="site-nav__scrim" onClick={close} />

      <div className="site-nav__card frost">
        <div className="site-nav__bar">
          <Link className="site-nav__logo" href="/" onClick={close} aria-label="Swarm — home">
            <img src={asset('/icons/wordmark.svg')} width="108.414" height="18.861" alt="" />
            <sup>®</sup>
          </Link>

          <button
            type="button"
            className="site-nav__toggle"
            aria-expanded={open}
            aria-controls="site-nav-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {/* true lines, not pictures, so they're redrawn crisply at their final weight */}
            <svg viewBox="0 0 12 12" width="12" height="12" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <line key={i} x1="1.5" y1="6" x2="10.5" y2="6" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
          </button>
        </div>

        <div className="site-nav__drawer" id="site-nav-drawer">
          <div className="site-nav__clip">
            <nav className="site-nav__content" aria-label="Main">
              <ul className="site-nav__links">{MENU_LINKS.map(link)}</ul>
              <ul className="site-nav__legal" style={{ '--i': MENU_LINKS.length }}>
                {LEGAL_LINKS.map(link)}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
