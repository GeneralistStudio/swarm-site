'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { CITIES } from '../../data/cities';
import { TIMELINE } from '../../data/diseaseHotspots';
import { useTimeOfDay, interpolateKeyframes } from '../../hooks/useTimeOfDay';
import { FOOTER_COLUMNS, CREDIT } from '../../content/site';
import './Footer.css';
import { asset } from '../../content/asset';

// The interactive part is downloaded only when you get near the footer, and the
// Data panel (with its 3D globe) only when you first open it.
const FooterScene = dynamic(() => import('./FooterScene'), { ssr: false });
const InfoPanel = dynamic(() => import('../info/InfoPanel'), { ssr: false });
const PerfMeter = dynamic(() => import('../dev/PerfMeter'), { ssr: false });

// ---- DESIGN KNOBS ---------------------------------------------------------
// true: the footer's sky follows the real time of day (dark at night).
// false: it always shows the daytime look from the design.
const FOLLOW_CLOCK = true;
const DESIGN_HOUR = 13; // the hour used when FOLLOW_CLOCK is false
// when the text flips between dark and light (local hour, 24h clock)
const DAY_STARTS = 7;
const NIGHT_STARTS = 18.5;
// how early the scene starts loading, before the footer scrolls into view
const LOAD_AHEAD = '600px';
// ---------------------------------------------------------------------------

const INK_KEYFRAMES = [
  { hour: 0, colors: ['#ffffff'] },
  { hour: 6.5, colors: ['#ffffff'] },
  { hour: 8, colors: ['#000000'] },
  { hour: 18, colors: ['#000000'] },
  { hour: 20, colors: ['#ffffff'] },
  { hour: 24, colors: ['#ffffff'] },
];

const localOffset = () => -new Date().getTimezoneOffset() / 60;

// the city whose clock is closest to the visitor's, as the starting place
function nearestCity() {
  const offset = localOffset();
  const gap = (city) => Math.abs(city.timezoneOffset - offset);
  return CITIES.reduce((best, city) => (gap(city) < gap(best) ? city : best));
}

export default function Footer() {
  const ref = useRef(null);
  const markerRef = useRef(null);
  const infoButtonRef = useRef(null);

  const [start, setStart] = useState(null); // filled in once we're in the browser
  const [near, setNear] = useState(false); // close enough to load the scene
  const [active, setActive] = useState(false); // on screen: animate
  const [panelLoaded, setPanelLoaded] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [perf, setPerf] = useState(false);

  // the place: whatever you picked, otherwise the city nearest your clock
  const [picked, setPicked] = useState(null);
  const [myLocation, setMyLocation] = useState(null);
  const cities = useMemo(() => (myLocation ? [...CITIES, myLocation] : CITIES), [myLocation]);
  const location = picked ?? start?.city ?? null;

  const [year, setYear] = useState(TIMELINE.today);
  const [hourOverride, setHourOverride] = useState(null); // null = follow the clock
  // your own clock until you pick a place
  const { hour: clockHour } = useTimeOfDay(picked?.timezoneOffset ?? start?.offset ?? 0);
  const liveHour = FOLLOW_CLOCK && start ? clockHour : DESIGN_HOUR;
  const hour = hourOverride ?? liveHour;

  const [ink] = interpolateKeyframes(hour, INK_KEYFRAMES);
  const daylight = hour >= DAY_STARTS && hour < NIGHT_STARTS ? 'day' : 'night';

  useEffect(() => {
    // the visitor's clock and address only exist in the browser, and the page is
    // built ahead of time, so these are read once it has loaded
    // oxlint-disable-next-line react/set-state-in-effect
    setStart({ offset: localOffset(), city: nearestCity() });
    setPerf(new URLSearchParams(window.location.search).has('perf'));

    // watch the stand-in: the pinned footer itself is always "on screen", even
    // while the page covers it
    const marker = markerRef.current;
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        loader.disconnect();
      },
      { rootMargin: LOAD_AHEAD },
    );
    const watcher = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (!entry.isIntersecting) setInfoOpen(false);
    });
    loader.observe(marker);
    watcher.observe(marker);

    // …and once the page has loaded and the browser has nothing to do, load it
    // anyway, so it's already there by the time you scroll down
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1500));
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    let job;
    const loadWhenIdle = () => {
      job = idle(() => setNear(true));
    };
    if (document.readyState === 'complete') loadWhenIdle();
    else window.addEventListener('load', loadWhenIdle, { once: true });

    return () => {
      window.removeEventListener('load', loadWhenIdle);
      cancelIdle(job);
      loader.disconnect();
      watcher.disconnect();
    };
  }, []);

  function openInfo() {
    setPanelLoaded(true);
    setInfoOpen(true);
  }

  return (
    <>
      <div className="footer-marker" ref={markerRef} aria-hidden="true" />
      <footer className="footer" ref={ref} data-daylight={daylight} data-active={active} style={{ '--ink': ink }}>
        {near && start && (
          <FooterScene
            hostRef={ref}
            hour={hour}
            location={location}
            year={year}
            infoOpen={infoOpen}
            active={active}
          />
        )}

        <div className="footer__content wrap">
          <p className="footer__wordmark">swarm</p>

          <div className="footer__legal">
            <span>©2026 SWARM OUTDOORS INC., ALL RIGHTS RESERVED.</span>
            <span>
              SITE BY{' '}
              {CREDIT.href ? <a href={CREDIT.href}>{CREDIT.label}</a> : <u className="no-link" data-swarm-ignore>
                  {CREDIT.label}
                </u>}
            </span>
          </div>

          <div className="footer__row">
            <button
              ref={infoButtonRef}
              type="button"
              className="footer__info frost"
              aria-label="Open data panel"
              aria-expanded={infoOpen}
              onClick={openInfo}
            >
              <img src={asset('/icons/info-circle.svg')} width="24" height="24" alt="" />
              <span aria-hidden="true">i</span>
            </button>

            <div className="footer__columns">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.title}>
                  <p>{column.title}</p>
                  <ul>
                    {column.links.map(({ label, href }) => (
                      <li key={label}>
                        {!href ? (
                          <span className="no-link" data-swarm-ignore>
                            {label}
                          </span>
                        ) : href.startsWith('/') ? (
                          <Link href={href}>{label}</Link>
                        ) : (
                          <a href={href}>{label}</a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* outside the footer, so it can sit above the email box */}
      {panelLoaded && (
        <InfoPanel
          cities={cities}
          open={infoOpen}
          onClose={() => {
            setInfoOpen(false);
            infoButtonRef.current?.focus({ preventScroll: true });
          }}
          location={location}
          onSelectLocation={setPicked}
          onShareLocation={(place) => {
            setMyLocation(place);
            setPicked(place);
          }}
          year={year}
          onYearChange={setYear}
          hour={hour}
          liveHour={liveHour}
          hourIsLive={hourOverride === null}
          onHourChange={setHourOverride}
          onHourReset={() => setHourOverride(null)}
        />
      )}

      {perf && <PerfMeter />}
    </>
  );
}
