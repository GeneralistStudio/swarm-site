// The one "×" used by the Data panel and the popup: same icon, size and hover
// box. (The menu's × is made from its hamburger lines and matched to this one
// in SiteNav.css.) The button look is .icon-button in globals.css.
export default function CloseButton({ className = '', ...props }) {
  return (
    <button type="button" className={`icon-button ${className}`} {...props}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
