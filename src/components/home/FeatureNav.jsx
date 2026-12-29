'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '../../content/asset';

// The list that stays put beside the features and marks the one you're reading.
// It only asks the browser to say when a feature crosses the line 40% down the
// screen, so nothing runs while you scroll.
export default function FeatureNav({ items }) {
  const [active, setActive] = useState(items[0].id);
  const navRef = useRef(null);

  // on narrow screens the list is a sideways strip: keep the current item in it
  useEffect(() => {
    const nav = navRef.current;
    const link = nav.querySelector('[aria-current]');
    if (!link || nav.scrollWidth <= nav.clientWidth) return;
    const inset = parseFloat(getComputedStyle(nav).paddingLeft);
    nav.scrollTo({ left: link.offsetLeft - inset, behavior: 'smooth' });
  }, [active]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-40% 0px -59% 0px' },
    );
    for (const { id } of items) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="feature-nav" aria-label="Features" ref={navRef}>
      <ol>
        {items.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === active ? 'true' : undefined}>
              <img src={asset('/icons/list-dot.svg')} width="9" height="9" alt="" />
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
