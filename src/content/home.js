// All the words on the home page. Text is as it appears in the Figma file
// ("Swarm Home Page - Stage 1"), placeholders included.
// Every picture box takes an `image` (a path in public/, e.g. '/home/hero.jpg');
// leave it empty and an outlined placeholder is drawn instead.

export const HERO = { image: '' };

// The big line under "The Problem", and the card that "See Why +" opens.
export const STAT = {
  line: '60% of us don’t wear bug repellent.',
  popup: {
    eyebrow: 'STATISTIC',
    title: '60% of us don’t use bug repellent.',
    paragraphs: [
      'And no wonder—it’s sticky, smells bad, and looks industrial. More than x number of people report not wearing bug repellent (despite needing it) because of how it feels.',
      'Current brands cater to backpackers, heavy hikers, and others who do extreme sports. With growing risks, nearly 40% of us should be daily wearing repellent, and more than 75% should be intermittently.',
    ],
  },
};

export const PROBLEM = [
  {
    title: 'Higher Temperatures',
    body: 'As global warming continues to xyz, our seasons will be hotter.',
    image: '',
  },
  {
    title: 'Insect’s Expanding Reach',
    body: 'Warmer temperatures mean insects are reaching places that previously had no problems.',
    image: '',
  },
  {
    title: 'More Insect-borne Illnesses',
    body: 'More insects means more insect-borne diseases, again in unexpected places.',
    image: '',
  },
];

// `nav` is the label in the sticky list beside them. In `title`, a word wrapped
// in [brackets] is underlined.
// (The "Read More" links say "coming soon" until there's a page for them.)
export const FEATURES = [
  {
    id: 'deet-free',
    nav: 'Deet-Free',
    title: 'Our active ingredient [Picardin] is just as effective, and far less harsh than Deet.',
    caption: 'As global warming continues to xyz, our seasons will be hotter.',
    image: '',
  },
  {
    id: 'protection',
    nav: '14 Hours of Protection*',
    title: 'Same protection, no harsh chemicals. With our proprietary formula, get up to 14 hours of protection.',
    caption: 'As global warming continues to xyz, our seasons will be hotter.',
    image: '',
  },
  {
    id: 'scent',
    nav: 'Fresh Citrus Scent',
    title: 'Unobtrusive, calming scent. Our specially formulated scent is subtle and refreshing.',
    caption: 'Traditional repellents are unscented, smelling like harsh chemicals and etc.',
    image: '',
  },
  {
    id: 'lotion',
    goo: true, // push-around lotion instead of a picture
    nav: 'Moisturizing Lotion',
    title: 'Swarm is also an active moisturizing lotion—wear it with or in place of existing skincare products.',
    caption: 'Traditional repellents are unscented, smelling like harsh chemicals and etc.',
    image: '',
  },
];
