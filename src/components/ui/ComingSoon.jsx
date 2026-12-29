'use client';

import { useEffect, useRef } from 'react';
import './ComingSoon.css';

// ---- DESIGN KNOBS ---------------------------------------------------------
const OFFSET_X = 22; // the tooltip sits this far right of the mouse…
const OFFSET_Y = 24; // …and this far below it (clear of the "not allowed" cursor)
const TAP_MS = 1600; // on a touch screen, how long a tap shows it
// ---------------------------------------------------------------------------

// Something that isn't ready yet: it looks like the link it will be, can't be
// followed, and says "coming soon" in a tooltip that follows the mouse.
// (The tooltip is a "popover", so it's drawn above everything and can't be
// clipped by the menu or the popup it's used in.)
export default function ComingSoon({ children, className = '' }) {
  const button = useRef(null);
  const tip = useRef(null);
  const timer = useRef(0);
  const touch = useRef(false);

  function hide() {
    clearTimeout(timer.current);
    if (tip.current?.matches(':popover-open')) tip.current.hidePopover();
  }

  // just below and right of a point, nudged to stay on screen
  function show(x, y, above = false) {
    const el = tip.current;
    if (!el.matches(':popover-open')) el.showPopover();
    const { offsetWidth: w, offsetHeight: h } = el;
    const left = Math.max(8, Math.min(x + OFFSET_X, window.innerWidth - w - 8));
    const flip = above || y + OFFSET_Y + h > window.innerHeight - 8;
    el.style.translate = `${left}px ${flip ? y - h - OFFSET_Y : y + OFFSET_Y}px`;
  }

  // for the keyboard, which has no pointer: under the thing itself
  function showUnder() {
    const box = button.current.getBoundingClientRect();
    show(box.left + box.width / 2 - OFFSET_X, box.bottom - OFFSET_Y + 4);
  }

  const follow = (e) => e.pointerType !== 'touch' && show(e.clientX, e.clientY);

  useEffect(() => {
    // if it's inside a popup, take the tooltip down when the popup closes
    const dialog = button.current.closest('dialog');
    dialog?.addEventListener('close', hide);
    return () => {
      dialog?.removeEventListener('close', hide);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <button
      ref={button}
      type="button"
      className={`soon ${className}`}
      aria-disabled="true"
      onPointerEnter={follow}
      onPointerMove={follow}
      onPointerLeave={(e) => e.pointerType !== 'touch' && hide()}
      onPointerDown={(e) => {
        touch.current = e.pointerType === 'touch';
      }}
      onClick={(e) => {
        if (e.detail === 0) return showUnder(); // Enter / space
        if (!touch.current) return undefined;
        // a tap: show it above the finger for a moment
        clearTimeout(timer.current);
        show(e.clientX, e.clientY, true);
        timer.current = setTimeout(hide, TAP_MS);
        return undefined;
      }}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && showUnder()}
      onBlur={hide}
    >
      {children}
      <span className="sr-only">, coming soon</span>
      <span ref={tip} className="soon__tip" popover="manual" aria-hidden="true">
        Coming soon
      </span>
    </button>
  );
}
