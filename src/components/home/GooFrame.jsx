'use client';

import { useEffect, useRef } from 'react';
import './GooFrame.css';

// The frame holding the push-around lotion. Its code (goo.js) is fetched only
// as you get near.
export default function GooFrame({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let cleanup = null;
    let cancelled = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import('./goo').then(({ createGoo }) => {
          if (!cancelled) cleanup = createGoo(canvas);
        });
      },
      { rootMargin: '600px' }
    );
    near.observe(canvas);
    return () => {
      cancelled = true;
      near.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <div className={`media goo ${className}`}>
      <canvas ref={canvasRef} className="goo__canvas" role="img" aria-label="Lotion you can push around with your pointer" />
    </div>
  );
}
