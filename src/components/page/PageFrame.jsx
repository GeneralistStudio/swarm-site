import './Page.css';

// Wraps every page except Home: a centred column, ending on the sign-off line.
// Look & spacing: Page.css. (The menu, email box and footer come from
// src/app/layout.jsx.)
export default function PageFrame({ children }) {
  return (
    <main className="page">
      <div className="page__inner">
        {children}
        <p className="page__signoff">
          Enjoy the outdoors.
          <br />
          Be free from fear.
        </p>
      </div>
    </main>
  );
}
