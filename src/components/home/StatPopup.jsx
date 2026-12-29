'use client';

import { useRef } from 'react';
import ComingSoon from '../ui/ComingSoon';
import { STAT } from '../../content/home';
import './StatPopup.css';
import CloseButton from '../ui/CloseButton';

// The "60% of us…" line with its "See Why +" button, and the card they open.
// It's the browser's own <dialog>, which keeps the keyboard inside it, closes on
// Escape and puts you back where you were.
export default function StatPopup() {
  const ref = useRef(null);
  const body = useRef(null);
  const open = () => {
    ref.current.showModal();
    // focus the card, not the ×, so the × isn't ringed until you Tab to it
    body.current.focus({ preventScroll: true });
  };
  const close = () => ref.current.close();

  return (
    <>
      <p className="heading">
        <button type="button" className="stat__line" aria-haspopup="dialog" onClick={open}>
          {STAT.line}
          <sup>1</sup>
        </button>
      </p>
      <button type="button" className="chip stat__more" aria-haspopup="dialog" onClick={open}>
        See Why +
      </button>

      {/* a click on the dialog itself (not on anything in it) is a click outside */}
      <dialog
        ref={ref}
        className="popup"
        aria-labelledby="stat-popup-title"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div ref={body} className="popup__body" tabIndex={-1}>
          <CloseButton className="popup__close" aria-label="Close" onClick={close} />
          <p className="eyebrow">{STAT.popup.eyebrow}</p>
          <h2 className="popup__title" id="stat-popup-title">
            {STAT.popup.title}
          </h2>
          {STAT.popup.paragraphs.map((text) => (
            <p className="popup__text" key={text}>
              {text}
            </p>
          ))}
          <ComingSoon className="chip popup__chip">See the Research</ComingSoon>
        </div>
      </dialog>
    </>
  );
}
