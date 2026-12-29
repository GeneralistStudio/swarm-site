// Site map — the labels and order of the links in the hamburger menu.
// `soon: true` shows the word greyed out, with a "coming soon" tooltip.
export const MENU_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Company', path: '/company' },
  { label: 'Shop', soon: true },
];

// The small links at the bottom of the open menu.
export const LEGAL_LINKS = [
  { label: 'Terms', path: '/terms' },
  { label: 'Privacy', path: '/privacy' },
];

// The three columns of links in the footer. A link with an empty `href` shows as
// plain text until you give it an address.
export const FOOTER_COLUMNS = [
  { title: 'SOCIALS', links: [{ label: 'Instagram', href: '' }, { label: 'TikTok', href: '' }] },
  { title: 'CONTACT', links: [{ label: 'Email', href: '' }, { label: 'Press Kit', href: '' }] },
  { title: 'LEGAL', links: [{ label: 'Terms', href: '/terms' }, { label: 'Privacy', href: '/privacy' }] },
];

export const CREDIT = { label: 'BEAM', href: '' }; // "SITE BY …"
