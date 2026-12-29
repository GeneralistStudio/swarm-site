import localFont from 'next/font/local';
import SiteNav from '../components/layout/SiteNav';
import SignupBox from '../components/layout/SignupBox';
import SmoothScroll from '../components/layout/SmoothScroll';
import TextReveal from '../components/layout/TextReveal';
import Footer from '../components/footer/Footer';
import './globals.css';

const alte = localFont({
  src: [
    { path: '../fonts/alte-regular.woff2', weight: '400' },
    { path: '../fonts/alte-bold.woff2', weight: '700' },
  ],
  variable: '--font-alte-face',
});

// only used for the big footer wordmark, so it isn't preloaded ahead of the
// text people read first
const vibrations = localFont({
  src: '../fonts/vibrations.woff2',
  weight: '100 900',
  variable: '--font-display-face',
  preload: false,
});

export const metadata = {
  title: { default: 'Swarm — bug repellent for a new era', template: '%s — Swarm' },
  description: 'Repellent that protects you, and actually feels good.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${alte.variable} ${vibrations.variable}`}>
      <body>
        <SmoothScroll />
        <TextReveal />
        <SiteNav />
        <SignupBox />
        {children}
        <Footer />
      </body>
    </html>
  );
}
