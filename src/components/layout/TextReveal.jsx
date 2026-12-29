'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import './TextReveal.css';

// Plays each piece of content's load-in the first time it's seen. Look and timing
// are in TextReveal.css.

// ---- DESIGN KNOBS ---------------------------------------------------------
const STAGGER_MS = 70; // gap between pieces that arrive together
const MAX_DELAY_MS = 420;
// ---------------------------------------------------------------------------

// must match the list in TextReveal.css
const TEXT =
  'main h1, main h2, main h3, main p, main .chip, .feature__read, .feature-nav li, .page li, ' +
  '.footer__wordmark, .footer__legal > span, .footer__columns p, .footer__columns li, ' +
  'main .media, .footer__info, .site-nav__card, .signup';
// these are always on screen, so they play straight away
const FIXED = '.site-nav__card, .signup';

export default function TextReveal() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.dataset.revealReady = '';
    const show = (elements) =>
      elements.forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${Math.min(i * STAGGER_MS, MAX_DELAY_MS)}ms`);
        el.dataset.shown = '';
      });

    const all = [...document.querySelectorAll(TEXT)].filter((el) => !el.closest('dialog') && !('shown' in el.dataset));
    show(all.filter((el) => el.matches(FIXED)));

    const seen = new IntersectionObserver(
      (entries) => {
        const arrived = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        arrived.forEach((el) => seen.unobserve(el));
        show(arrived);
      },
      { rootMargin: '0px 0px -6% 0px' }
    );
    all.filter((el) => !el.closest('.footer') && !el.matches(FIXED)).forEach((el) => seen.observe(el));

    // the footer sits behind the page, so "in view" isn't enough: wait until
    // the page has slid up off each piece
    let waiting = all.filter((el) => el.closest('.footer'));
    const uncover = () => {
      if (!waiting.length) return;
      const edge = document.querySelector('body > main')?.getBoundingClientRect().bottom ?? 0;
      const open = waiting.filter((el) => {
        const box = el.getBoundingClientRect();
        return box.top + box.height / 2 > edge && box.top < window.innerHeight;
      });
      if (!open.length) return;
      waiting = waiting.filter((el) => !open.includes(el));
      show(open);
    };
    window.addEventListener('scroll', uncover, { passive: true });
    window.addEventListener('resize', uncover);
    uncover();

    return () => {
      seen.disconnect();
      window.removeEventListener('scroll', uncover);
      window.removeEventListener('resize', uncover);
    };
  }, [pathname]);

  return null;
}
