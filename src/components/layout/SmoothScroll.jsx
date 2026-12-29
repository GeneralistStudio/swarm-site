'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// Smooth scrolling, set up as on atmos.earth: the same library (Lenis) with the
// same settings. Mouse wheels and trackpads glide, in-page links glide, and
// touch screens scroll natively. Off for people who ask for reduced motion.

// ---- DESIGN KNOB ----------------------------------------------------------
const LERP = 0.2; // how fast the page catches up (atmos: 0.2 · lower = floatier)
// ---------------------------------------------------------------------------

// scrolling over these moves them, not the page
const OWN_SCROLL = 'dialog, .info__panel';

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: LERP,
      anchors: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.matches?.(OWN_SCROLL),
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
