'use client';

import dynamic from 'next/dynamic';

// The 3D globe (three.js) is by far the biggest piece of code on the site, so
// it's only downloaded when something that shows it is on screen.
export const Globe3D = dynamic(() => import('./Globe3D'), { ssr: false });
