'use client';

import { useEffect, useState } from 'react';
import TimeOfDayBackground from '../scene/TimeOfDayBackground';
import SkyNoise from '../scene/SkyNoise';
import GrassLayers from '../scene/GrassLayers';
import NoiseOverlay from '../scene/NoiseOverlay';
import SwarmCanvas from '../scene/SwarmCanvas';
import { useSwarmConfig } from '../../hooks/useSwarmConfig';

// Everything that moves in the footer: sky, grass, swarm, film grain. It's
// drawn straight into the <footer> (no wrapper), so the footer's text can sit
// between the grass and the bugs.
export default function FooterScene({ hostRef, hour, location, year, infoOpen, active }) {
  const config = useSwarmConfig(location, year, hour);
  const { width, height } = useElementSize(hostRef);

  return (
    <>
      <TimeOfDayBackground hour={hour} />
      <SkyNoise hour={hour} active={active} />
      {height > 0 && <GrassLayers hour={hour} width={width} height={height} />}
      <SwarmCanvas
        config={config}
        location={location}
        infoOpen={infoOpen}
        hour={hour}
        active={active}
      />
      <NoiseOverlay />
    </>
  );
}

function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
