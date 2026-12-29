import Media from '../components/home/Media';
import GooFrame from '../components/home/GooFrame';
import FeatureNav from '../components/home/FeatureNav';
import StatPopup from '../components/home/StatPopup';
import ComingSoon from '../components/ui/ComingSoon';
import { HERO, PROBLEM, FEATURES } from '../content/home';
import './home.css';

// "a [bracketed] word" → that word underlined
const underline = (text) =>
  text.split(/\[([^\]]+)\]/).map((part, i) => (i % 2 ? <u className="no-link" key={part}>{part}</u> : part));

export default function HomePage() {
  return (
    <main className="home">
      <section className="hero wrap">
        <h1>
          Swarm<sup>®</sup> is bug repellent for a new era.
        </h1>
        <a className="chip" href="#problem">
          Explore
        </a>
        <Media className="hero__media" image={HERO.image} eager />
      </section>

      <section className="problem wrap" id="problem">
        <p className="eyebrow">The problem</p>
        <div className="problem__head">
          <h2 className="heading">We need new ways to protect ourselves.</h2>
          <ComingSoon className="chip">See the Research</ComingSoon>
        </div>
        <ul className="problem__cards">
          {PROBLEM.map((card) => (
            <li key={card.title}>
              <Media image={card.image} />
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="stat wrap">
        <StatPopup />
      </section>

      <section className="features wrap">
        <p className="eyebrow">Swarm repellent</p>
        <h2 className="heading">
          Repellent that protects you, and <span className="no-link">actually feels good.</span>
        </h2>

        <div className="features__body">
          <FeatureNav items={FEATURES.map(({ id, nav }) => ({ id, label: nav }))} />

          <div>
            {FEATURES.map((feature) => (
              <article className="feature" id={feature.id} key={feature.id}>
                <div className="feature__head">
                  <h3>{underline(feature.title)}</h3>
                  <ComingSoon className="feature__read">Read More</ComingSoon>
                </div>
                {feature.goo ? (
                  <GooFrame className="feature__media" />
                ) : (
                  <Media className="feature__media" image={feature.image} />
                )}
                <p>{feature.caption}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
